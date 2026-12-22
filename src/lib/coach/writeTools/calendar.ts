import type { IntervalsClient } from "../../intervals/client";
import type { CoachDropbox } from "../dropbox";
import { writeAuditEntry, type AuditEntry } from "../auditLog";

type Deps = {
  client: IntervalsClient;
  dbx: CoachDropbox | null;
  athleteId: string;
  defaultWorkoutTimeLocal?: string; // HH:mm:ss, default "08:00:00"
  now?: () => Date;
};

function audit(tool: string, args: Record<string, unknown>, result: "ok" | "error", err?: string): AuditEntry {
  return {
    ts: new Date().toISOString(),
    tool,
    args,
    result,
    error: err,
  };
}

function isoLocal(date: string, time: string): string {
  return `${date}T${time}`;
}

/** Workout types propose_replace_week replaces by default. */
const RUN_TYPES = ["Run", "TrailRun", "VirtualRun"];

export function makeCalendarWriteTools({
  client,
  dbx,
  athleteId,
  defaultWorkoutTimeLocal = "08:00:00",
  now = () => new Date(),
}: Deps) {
  return {
    async propose_create_workout(args: {
      date: string;
      name: string;
      type?: string;
      description: string;
      time_local?: string;
      tags?: string[];
      color?: string;
    }) {
      try {
        const created = await client.createEvent({
          athleteId,
          startDateLocal: isoLocal(args.date, args.time_local ?? defaultWorkoutTimeLocal),
          name: args.name,
          description: args.description,
          type: args.type ?? "Run",
          color: args.color,
        });
        if (args.tags && args.tags.length > 0) {
          await client.updateEvent({ athleteId, eventId: created.id, tags: args.tags });
        }
        await writeAuditEntry(dbx, audit("propose_create_workout", args as unknown as Record<string, unknown>, "ok"), now());
        return { created: { id: created.id, date: args.date, name: args.name } };
      } catch (err: unknown) {
        const msg = (err as Error).message ?? String(err);
        await writeAuditEntry(dbx, audit("propose_create_workout", args as unknown as Record<string, unknown>, "error", msg), now());
        throw err;
      }
    },

    async propose_update_workout(args: {
      event_id: number;
      fields_to_change: { name?: string; description?: string; type?: string; tags?: string[]; color?: string };
    }) {
      try {
        const updated = await client.updateEvent({
          athleteId,
          eventId: args.event_id,
          ...args.fields_to_change,
        });
        await writeAuditEntry(dbx, audit("propose_update_workout", args as unknown as Record<string, unknown>, "ok"), now());
        return { updated: { id: updated.id } };
      } catch (err: unknown) {
        const msg = (err as Error).message ?? String(err);
        await writeAuditEntry(dbx, audit("propose_update_workout", args as unknown as Record<string, unknown>, "error", msg), now());
        throw err;
      }
    },

    async propose_delete_workout(args: { event_id: number }) {
      try {
        await client.deleteEvent({ athleteId, eventId: args.event_id });
        await writeAuditEntry(dbx, audit("propose_delete_workout", args as unknown as Record<string, unknown>, "ok"), now());
        return { deleted_event_id: args.event_id };
      } catch (err: unknown) {
        const msg = (err as Error).message ?? String(err);
        await writeAuditEntry(dbx, audit("propose_delete_workout", args as unknown as Record<string, unknown>, "error", msg), now());
        throw err;
      }
    },

    async propose_update_activity(args: {
      activity_id: string;
      fields_to_change: { name?: string; description?: string; type?: string; color?: string };
    }) {
      try {
        const updated = await client.updateActivity({
          activityId: args.activity_id,
          ...args.fields_to_change,
        });
        await writeAuditEntry(dbx, audit("propose_update_activity", args as unknown as Record<string, unknown>, "ok"), now());
        return { updated: { id: updated.id } };
      } catch (err: unknown) {
        const msg = (err as Error).message ?? String(err);
        await writeAuditEntry(dbx, audit("propose_update_activity", args as unknown as Record<string, unknown>, "error", msg), now());
        throw err;
      }
    },

    /**
     * Match a completed activity to its planned workout. Unmatched plans keep
     * counting toward load/fitness on top of the real activity.
     */
    async propose_match_activity(args: { activity_id: string; event_id?: number }) {
      try {
        const activity = await client.getActivity({ activityId: args.activity_id });
        const day = activity.start_date_local.slice(0, 10);
        let eventId = args.event_id;
        let event: { id: number; name?: string | null } | undefined;
        if (eventId === undefined) {
          const events = await client.getEvents({ athleteId, oldest: day, newest: day });
          const candidates = events.filter(
            (e) =>
              (e.category ?? "WORKOUT") === "WORKOUT" &&
              !e.paired_activity_id &&
              (!e.type || !activity.type || e.type === activity.type || (e.type === "Run" && /Run$/.test(activity.type)))
          );
          if (candidates.length === 0) throw new Error(`No unmatched planned workout on ${day} to match ${activity.name ?? args.activity_id} to`);
          if (candidates.length > 1) {
            return {
              matched: false,
              reason: "multiple_candidates",
              candidates: candidates.map((e) => ({ event_id: e.id, name: e.name, type: e.type })),
            };
          }
          event = candidates[0];
          eventId = event.id;
        }
        await client.updateActivity({ activityId: args.activity_id, pairedEventId: eventId });
        await writeAuditEntry(dbx, audit("propose_match_activity", { ...args, event_id: eventId }, "ok"), now());
        return { matched: true, activity_id: args.activity_id, activity: activity.name, date: day, event_id: eventId, event: event?.name ?? null };
      } catch (err: unknown) {
        const msg = (err as Error).message ?? String(err);
        await writeAuditEntry(dbx, audit("propose_match_activity", args as unknown as Record<string, unknown>, "error", msg), now());
        throw err;
      }
    },

    /**
     * Rewrite a week's runs. By default ONLY run workouts (Run / TrailRun / VirtualRun) are deleted:
     * climbs, strength, supplements and every other planned workout stay put, as do notes and races.
     * Other types are removed only when listed in `replace_types`, or everything with `replace_all`
     * (both only when the athlete explicitly asks for it).
     */
    async propose_replace_week(args: {
      week_start_date: string;
      workouts: { date: string; name: string; type?: string; description: string; time_local?: string; color?: string; tags?: string[] }[];
      replace_types?: string[];
      replace_all?: boolean;
    }) {
      const weekEnd = new Date(args.week_start_date);
      weekEnd.setUTCDate(weekEnd.getUTCDate() + 6);
      const weekEndStr = weekEnd.toISOString().slice(0, 10);
      try {
        const existing = await client.getEvents({
          athleteId,
          oldest: args.week_start_date,
          newest: weekEndStr,
        });
        // Only planned run workouts are replaced (unless told otherwise) — everything else stays
        const types = new Set((args.replace_types?.length ? args.replace_types : RUN_TYPES).map((t) => t.toLowerCase()));
        const workouts = existing.filter(
          (e) => (e.category ?? "WORKOUT") === "WORKOUT" && (args.replace_all || types.has((e.type ?? "Run").toLowerCase()))
        );
        for (const e of workouts) {
          await client.deleteEvent({ athleteId, eventId: e.id });
        }
        let created = 0;
        for (const w of args.workouts) {
          const evt = await client.createEvent({
            athleteId,
            startDateLocal: isoLocal(w.date, w.time_local ?? defaultWorkoutTimeLocal),
            name: w.name,
            description: w.description,
            type: w.type ?? "Run",
            color: w.color,
          });
          if (w.tags && w.tags.length > 0) {
            await client.updateEvent({ athleteId, eventId: evt.id, tags: w.tags });
          }
          created++;
        }
        await writeAuditEntry(
          dbx,
          audit(
            "propose_replace_week",
            {
              week_start_date: args.week_start_date,
              workouts_count: args.workouts.length,
              replaced: args.replace_all ? "all" : [...types],
              deleted: workouts.map((e) => e.name),
            } as Record<string, unknown>,
            "ok"
          ),
          now()
        );
        return {
          deleted: workouts.length,
          deleted_names: workouts.map((e) => e.name),
          kept_other_events: existing.length - workouts.length,
          kept_names: existing.filter((e) => !workouts.includes(e)).map((e) => e.name),
          created,
        };
      } catch (err: unknown) {
        const msg = (err as Error).message ?? String(err);
        await writeAuditEntry(
          dbx,
          audit("propose_replace_week", { week_start_date: args.week_start_date } as Record<string, unknown>, "error", msg),
          now()
        );
        throw err;
      }
    },
  };
}

export type CalendarWriteTools = ReturnType<typeof makeCalendarWriteTools>;
