import type { IntervalsClient } from "../../intervals/client";
import { generatePlan } from "../../planEngine/generate";
import type { GeneratedPlan, HigdonLevel, PlanParams, PlanStyle, RaceType } from "../../planEngine/types";
import { HIGDON_PROGRAMS, HIGDON_WEEKS } from "../../planEngine/methodologies/higdon";
import { syncPlanToIntervals } from "../../intervals/syncPlan";
import { addDays } from "../../planEngine/utils";

export const COACH_PLAN_METHODS = ["higdon", "pfitz_race", "pfitz_base", "swap_base", "swap_50mi"] as const;
export type CoachPlanMethod = (typeof COACH_PLAN_METHODS)[number];

export type PlanRequest = {
  methodology: CoachPlanMethod;
  race_type: RaceType;
  /** Race day (race plans). Base plans: the day the plan should end; or pass start_date. */
  race_date?: string;
  start_date?: string;
  level?: HigdonLevel;
  goal_time?: string;
  weeks?: number;
  unit?: "mi" | "km";
  peak_weekly_distance?: number;
  max_hr?: number;
  include_strength?: boolean;
};

const FIXED_WEEKS: Partial<Record<CoachPlanMethod, number>> = { pfitz_base: 10, swap_base: 12, swap_50mi: 12 };

/** Monday of the week containing `date`. */
function mondayOf(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  const dow = (d.getUTCDay() + 6) % 7; // Mon=0
  return addDays(date, -dow);
}

function hrRanges(maxHr: number) {
  const r = (a: number, b: number) => `${Math.round(maxHr * a)}-${Math.round(maxHr * b)}`;
  return { easy: r(0.7, 0.76), aerobic: r(0.7, 0.81), endurance: r(0.74, 0.84), tempo: r(0.8, 0.91), fast: r(0.94, 0.98) };
}

export function buildPlanParams(req: PlanRequest, fallbackMaxHr: number | null): PlanParams {
  const style = req.methodology as PlanStyle;
  const isBase = style === "pfitz_base" || style === "swap_base";

  if (style === "higdon" && req.race_type !== "half_marathon" && req.race_type !== "marathon") {
    throw new Error("Higdon plans are half_marathon or marathon only");
  }
  if (style === "swap_50mi" && req.race_type !== "ultra_50mi") throw new Error("swap_50mi needs race_type ultra_50mi");
  if (style === "swap_base" && req.race_type !== "ultra_50k" && req.race_type !== "ultra_50mi") {
    throw new Error("swap_base is for ultra (50k / 50mi) base building");
  }

  const weeks =
    style === "higdon"
      ? HIGDON_WEEKS[req.race_type as "half_marathon" | "marathon"]
      : FIXED_WEEKS[req.methodology] ?? req.weeks ?? 16;

  let startDate: string;
  let raceDate: string;
  if (isBase && req.start_date) {
    startDate = req.start_date;
    raceDate = addDays(startDate, weeks * 7 - 1);
  } else {
    if (!req.race_date) throw new Error(isBase ? "Pass start_date (or race_date as the plan end)" : "race_date is required");
    raceDate = req.race_date;
    startDate = addDays(mondayOf(raceDate), -(weeks - 1) * 7);
  }

  const maxHr = req.max_hr ?? fallbackMaxHr ?? 185;
  return {
    goal: isBase ? "base_building" : "race_training",
    raceType: req.race_type,
    raceDate,
    startDate,
    weeks,
    distanceUnit: req.unit ?? "mi",
    peakWeeklyDistance: req.peak_weekly_distance ?? 50,
    aggressiveness: "moderate",
    style,
    longRunDay: 6,
    restDays: [0],
    preferTrailsOnWeekend: style.startsWith("swap"),
    includeStrength: req.include_strength ?? false,
    strengthDaysPerWeek: 1,
    maxHR: maxHr,
    higdonLevel: req.level,
    goalTime: req.goal_time,
    intensity: { mode: "hr", ...hrRanges(maxHr) },
  };
}

function summarize(plan: GeneratedPlan, includeDescriptions: boolean) {
  const p = plan.params;
  return {
    plan_id: plan.id,
    methodology: p.style,
    level: p.higdonLevel ?? null,
    race_type: p.raceType,
    start: plan.weeks[0]?.weekStartDate ?? p.startDate,
    race_date: p.raceDate,
    weeks: plan.weeks.length,
    unit: p.distanceUnit,
    total_distance: Math.round(plan.weeks.reduce((s, w) => s + w.targetDistance, 0)),
    peak_week: Math.max(...plan.weeks.map((w) => w.targetDistance)),
    schedule: plan.weeks.map((w) => ({
      week: w.weekIndex,
      phase: w.phase,
      start: w.weekStartDate,
      distance: w.targetDistance,
      workouts: w.days.map((d) =>
        includeDescriptions
          ? { date: d.date, name: d.name, type: d.workoutType, description: d.description }
          : { date: d.date, name: d.name, type: d.workoutType }
      ),
    })),
  };
}

export function listPlanOptions() {
  return {
    methodologies: {
      higdon: {
        race_types: ["half_marathon", "marathon"],
        weeks: HIGDON_WEEKS,
        levels: Object.fromEntries(
          Object.entries(HIGDON_PROGRAMS).map(([dist, progs]) => [
            dist,
            progs.map((p) => ({ level: p.level, label: p.label, days: p.daysPerWeek, peak_long_run: p.peakLongRun, summary: p.summary })),
          ])
        ),
        inputs: "race_date, level, optional goal_time (h:mm:ss) for pace targets",
      },
      pfitz_race: { race_types: ["5k", "10k", "half_marathon", "marathon", "ultra_50k", "ultra_50mi"], inputs: "race_date, weeks (8-24), peak_weekly_distance, max_hr" },
      pfitz_base: { race_types: ["any (target event)"], weeks: 10, inputs: "start_date, max_hr" },
      swap_base: { race_types: ["ultra_50k", "ultra_50mi"], weeks: 12, inputs: "start_date, max_hr" },
      swap_50mi: { race_types: ["ultra_50mi"], weeks: 12, inputs: "race_date, max_hr" },
    },
  };
}

export function makePlanTools({
  client,
  athleteId,
  now = () => new Date(),
}: {
  client: IntervalsClient;
  athleteId: string;
  now?: () => Date;
}) {
  async function athleteMaxHr(): Promise<number | null> {
    try {
      const a = await client.getAthlete({ athleteId });
      const run = a.sportSettings.find((s) => s.types.includes("Run"));
      return run?.max_hr ?? null;
    } catch {
      return null;
    }
  }

  return {
    listPlanOptions,

    async generateTrainingPlan(req: PlanRequest & { include_descriptions?: boolean }) {
      const params = buildPlanParams(req, req.max_hr ? null : await athleteMaxHr());
      return summarize(generatePlan(params), req.include_descriptions ?? false);
    },

    async proposeSyncPlan(req: PlanRequest & { mode?: "upsert" | "replace"; start_time_local?: string; include_past?: boolean }) {
      const params = buildPlanParams(req, req.max_hr ? null : await athleteMaxHr());
      const full = generatePlan(params);
      // Starting mid-plan: don't write workouts dated before today (unless asked)
      const today = now().toISOString().slice(0, 10);
      const plan: GeneratedPlan = req.include_past
        ? full
        : { ...full, weeks: full.weeks.map((w) => ({ ...w, days: w.days.filter((d) => d.date >= today) })).filter((w) => w.days.length) };
      const skippedPast = full.weeks.reduce((n, w) => n + w.days.length, 0) - plan.weeks.reduce((n, w) => n + w.days.length, 0);
      if (!plan.weeks.length) throw new Error("Every workout in this plan is before today — check race_date");
      const result = await syncPlanToIntervals({
        client,
        athleteId,
        plan,
        mode: req.mode ?? "upsert",
        startTimeLocal: req.start_time_local,
      });
      return {
        plan_id: plan.id,
        range: { oldest: result.oldest, newest: result.newest },
        created: result.createdCount,
        skipped_existing: result.skippedCount,
        replaced: result.deletedCount,
        skipped_past: skippedPast,
      };
    },
  };
}
