import type { IntervalsClient } from "./client";
import type { GeneratedPlan } from "@/lib/planEngine";

/** intervals.icu event type per workout kind (everything else is a run). */
export function eventTypeFor(workoutType: string): string {
  if (workoutType === "cross_train") return "Workout";
  if (workoutType === "strength") return "WeightTraining";
  return "Run";
}

export function planDateRange(plan: GeneratedPlan): { oldest: string; newest: string } | null {
  const dates = plan.weeks.flatMap((w) => w.days.map((d) => d.date)).sort();
  return dates.length ? { oldest: dates[0], newest: dates[dates.length - 1] } : null;
}

export type SyncResult = {
  oldest: string;
  newest: string;
  createdCount: number;
  skippedCount: number;
  deletedCount: number;
  created: Array<{ date: string; name: string; id: number }>;
  skipped: Array<{ date: string; name: string; reason: string }>;
};

/**
 * Push a generated plan to the intervals.icu calendar.
 * Each workout gets a stable external id (iplan:<planId>:<date>[:n]) so re-syncing
 * the same plan skips existing workouts ("upsert") or recreates them ("replace").
 * Only events this plan created are ever replaced — nothing else on the calendar is touched.
 */
export async function syncPlanToIntervals(args: {
  client: IntervalsClient;
  athleteId: string;
  plan: GeneratedPlan;
  mode: "upsert" | "replace";
  startTimeLocal?: string;
}): Promise<SyncResult> {
  const { client, athleteId, plan, mode } = args;
  const startTimeLocal = args.startTimeLocal ?? "08:00:00";
  const range = planDateRange(plan);
  if (!range) throw new Error("empty_plan");
  const workouts = plan.weeks.flatMap((w) => w.days);

  const existing = await client.getEvents({ athleteId, oldest: range.oldest, newest: range.newest });
  const existingByExternal = new Map<string, number>();
  for (const e of existing) if (e.external_id) existingByExternal.set(e.external_id, e.id);

  const created: SyncResult["created"] = [];
  const skipped: SyncResult["skipped"] = [];
  let deletedCount = 0;
  const perDate = new Map<string, number>();

  for (const w of workouts) {
    // First workout on a date keeps the original id (back-compat); extras get a suffix
    const n = perDate.get(w.date) ?? 0;
    perDate.set(w.date, n + 1);
    const externalId = n === 0 ? `iplan:${plan.id}:${w.date}` : `iplan:${plan.id}:${w.date}:${n + 1}`;

    if (mode === "replace") {
      const existingId = existingByExternal.get(externalId);
      if (existingId) {
        await client.deleteEvent({ athleteId, eventId: existingId });
        deletedCount++;
        existingByExternal.delete(externalId);
      }
    }
    if (existingByExternal.has(externalId)) {
      skipped.push({ date: w.date, name: w.name, reason: "already_exists" });
      continue;
    }

    const evt = await client.createEvent({
      athleteId,
      startDateLocal: `${w.date}T${startTimeLocal}`,
      name: w.name,
      description: w.description.endsWith("\n") ? w.description : `${w.description}\n`,
      type: eventTypeFor(w.workoutType),
      category: "WORKOUT",
      showOnCtlLine: true,
      externalId,
    });
    created.push({ date: w.date, name: w.name, id: evt.id });
    existingByExternal.set(externalId, evt.id);
  }

  return {
    ...range,
    createdCount: created.length,
    skippedCount: skipped.length,
    deletedCount,
    created,
    skipped,
  };
}
