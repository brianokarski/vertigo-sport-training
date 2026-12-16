// Compact training summary for the Vertigo Garmin watch face (/api/watch).
// Pure functions here; the route does the fetching. Keep the payload tiny:
// the watch receives it in a background task with very little memory.
import type { IntervalsActivity, IntervalsEvent, IntervalsWellness } from "@/lib/intervals/client";

export type WatchSummary = {
  d: string; // athlete-local date the summary is for (YYYY-MM-DD)
  wk: string; // "3.0/29"  run miles done this week (Mon-Sun) / planned run miles
  ty: string; // "6mi END" today's planned workout, "REST" if nothing
  td: 0 | 1; // 1 = a run was recorded today
  tm: string; // "6mi GA"  tomorrow's planned workout, "REST" if nothing
  rhr: number | null; // resting HR (latest)
  hrv: number | null; // last night's HRV
  hs: "BAL" | "LOW" | "HIGH" | "--"; // our HRV status: 7-day avg vs personal baseline
  atl: number | null; // Intervals.icu fatigue (ATL), rounded
};

const METERS_PER_MILE = 1609.344;
const RUN_TYPES = new Set(["Run", "TrailRun", "VirtualRun", "TreadmillRun"]);

export const isRun = (type: string | null | undefined) => !!type && RUN_TYPES.has(type);

/** YYYY-MM-DD for `date` in `timeZone`. */
export function localDate(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

/** Add days to a YYYY-MM-DD string. */
export function addDays(ymd: string, days: number): string {
  const d = new Date(`${ymd}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Monday of the week containing `ymd`. */
export function mondayOf(ymd: string): string {
  const dow = new Date(`${ymd}T12:00:00Z`).getUTCDay(); // 0 = Sunday
  return addDays(ymd, -((dow + 6) % 7));
}

/** Planned distance in miles: event distance, else "(6mi)" / "(10km)" in the name. */
export function plannedMiles(e: IntervalsEvent): number {
  if (e.distance && e.distance > 0) return e.distance / METERS_PER_MILE;
  const m = (e.name ?? "").match(/(\d+(?:\.\d+)?)\s*(mi|km)\b/i);
  if (!m) return 0;
  const v = parseFloat(m[1]);
  return m[2].toLowerCase() === "km" ? v / 1.609344 : v;
}

// Workout name -> short tag. First match wins.
const TAGS: [RegExp, string][] = [
  [/recovery/i, "REC"],
  [/\b(easy|ez)\b/i, "EZ"],
  [/\bGA\b|general aerobic/i, "GA"],
  [/endurance/i, "END"],
  [/\blong\b/i, "LONG"],
  [/medium[- ]long|\bMLR\b/i, "MLR"],
  [/marathon pace|\bMP\b/i, "MP"],
  [/half marathon pace|\bHMP\b/i, "HMP"],
  [/lactate|threshold|\bLT\b/i, "LT"],
  [/tempo/i, "TEMPO"],
  [/vo2|\bV02\b/i, "VO2"],
  [/interval/i, "INT"],
  [/hill/i, "HILLS"],
  [/fartlek/i, "FART"],
  [/race/i, "RACE"],
  [/stride/i, "STR"],
];

const firstWord = (name: string) => (name.replace(/\(.*?\)/g, "").trim().split(/\s+/)[0] ?? "").toUpperCase();

function tagFor(name: string): string {
  for (const [re, tag] of TAGS) if (re.test(name)) return tag;
  return firstWord(name).slice(0, 5);
}

/** "6mi GA". Runs win; otherwise the first real workout ("CLIMB", "LIFT"); else "REST".
 * Lowercase "mi" on purpose: an ALL CAPS placeholder on the watch face uppercases it. */
export function workoutLabel(events: IntervalsEvent[]): string {
  const workouts = events.filter((e) => (e.category ?? "WORKOUT") === "WORKOUT");
  const run = workouts.find((e) => isRun(e.type));
  if (run) {
    const mi = plannedMiles(run);
    const dist = mi > 0 ? `${Number.isInteger(Math.round(mi * 2) / 2) ? Math.round(mi) : (Math.round(mi * 2) / 2).toFixed(1)}mi` : "";
    return [dist, tagFor(run.name ?? "")].filter(Boolean).join(" ").slice(0, 10) || "RUN";
  }
  // Ignore tiny habit entries (e.g. a 5 min lamp session).
  const other = workouts.find((e) => !/sperti|vit d|lamp/i.test(e.name ?? ""));
  if (!other) return "REST";
  if (other.type === "WeightTraining") return "LIFT";
  return firstWord(other.name ?? "").slice(0, 10) || "XT";
}

export const tomorrowLabel = workoutLabel;

/** True if a run was recorded on `day` (YYYY-MM-DD). */
export function ranOn(activities: IntervalsActivity[], day: string): boolean {
  return activities.some((a) => isRun(a.type) && a.start_date_local.slice(0, 10) === day);
}

/** "3.0/29" */
export function weeklyLabel(activities: IntervalsActivity[], weekEvents: IntervalsEvent[]): string {
  const done = activities.filter((a) => isRun(a.type)).reduce((s, a) => s + (a.distance ?? 0), 0) / METERS_PER_MILE;
  const planned = weekEvents
    .filter((e) => (e.category ?? "WORKOUT") === "WORKOUT" && isRun(e.type))
    .reduce((s, e) => s + plannedMiles(e), 0);
  return `${done.toFixed(1)}/${Math.round(planned)}`;
}

/**
 * Our HRV status, Garmin-style: the 7-day average of nightly HRV compared with a personal
 * baseline (mean ± 1 SD of the previous ~8 weeks). Needs 14+ nights of history.
 */
export function hrvStatus(wellness: IntervalsWellness[]): WatchSummary["hs"] {
  const nights = wellness.filter((w) => typeof w.hrv === "number" && w.hrv > 0).map((w) => ({ id: w.id, hrv: w.hrv as number }));
  if (nights.length < 14) return "--";
  const lastId = nights[nights.length - 1].id;
  const weekStart = addDays(lastId, -6);
  const week = nights.filter((n) => n.id >= weekStart).map((n) => n.hrv);
  const base = nights.filter((n) => n.id < weekStart).map((n) => n.hrv);
  if (week.length < 3 || base.length < 10) return "--";
  const mean = base.reduce((s, v) => s + v, 0) / base.length;
  const sd = Math.sqrt(base.reduce((s, v) => s + (v - mean) ** 2, 0) / base.length);
  const avg7 = week.reduce((s, v) => s + v, 0) / week.length;
  const band = Math.max(sd, mean * 0.05); // don't let a very steady baseline flag tiny moves
  if (avg7 < mean - band) return "LOW";
  if (avg7 > mean + band) return "HIGH";
  return "BAL";
}

export function buildWatchSummary(args: {
  today: string;
  weekActivities: IntervalsActivity[];
  weekEvents: IntervalsEvent[];
  wellness: IntervalsWellness[]; // oldest -> newest, ending today
}): WatchSummary {
  const tomorrow = addDays(args.today, 1);
  const tomorrowEvents = args.weekEvents.filter((e) => e.start_date_local.slice(0, 10) === tomorrow);
  const todayEvents = args.weekEvents.filter((e) => e.start_date_local.slice(0, 10) === args.today);
  const weekEnd = addDays(mondayOf(args.today), 6);
  const thisWeek = args.weekEvents.filter((e) => e.start_date_local.slice(0, 10) <= weekEnd);
  const latest = (k: "restingHR" | "hrv" | "atl") => {
    for (let i = args.wellness.length - 1; i >= 0; i--) {
      const v = args.wellness[i][k];
      if (typeof v === "number" && v > 0) return v;
    }
    return null;
  };
  const today = args.wellness.find((w) => w.id === args.today);
  return {
    d: args.today,
    wk: weeklyLabel(args.weekActivities, thisWeek),
    ty: workoutLabel(todayEvents),
    td: ranOn(args.weekActivities, args.today) ? 1 : 0,
    tm: workoutLabel(tomorrowEvents),
    rhr: latest("restingHR"),
    hrv: typeof today?.hrv === "number" ? Math.round(today.hrv) : null,
    hs: hrvStatus(args.wellness),
    atl: (() => {
      const v = typeof today?.atl === "number" ? today.atl : latest("atl");
      return v == null ? null : Math.round(v);
    })(),
  };
}
