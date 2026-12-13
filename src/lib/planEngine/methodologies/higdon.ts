/**
 * Hal Higdon Methodology
 *
 * Half marathon (12 weeks) and marathon (18 weeks) programs from halhigdon.com:
 * Novice 1/2, Intermediate 1/2, Advanced (half) / Advanced 1/2 (full).
 *
 * Key characteristics (see /knowledge/methodologies/HIGDON.md):
 * - The long run is the backbone; everything else supports it
 * - Half: long run +1mi/week, tune-up races replace the long run (5K wk 6, 10K wk 9)
 * - Full: 3-week cycles (build, build, step-back), 20mi peak (x1 novice, x3 int/adv)
 * - "Pace" = goal race pace; Int/Adv marathon runs Sat pace + Sun long (back-to-back)
 * - Easy runs conversational (65-75% max HR); long runs 30-90s/mi slower than goal
 * - Tempo = continuous run building to near 10K pace two-thirds in
 * - Speedwork (Int 2 / Advanced): 400s @5K, 800s @10K, 1600s @race pace, hills
 * - Taper: 1 week (half), 3 weeks (full)
 *
 * Schedules are encoded verbatim (miles, Mon→Sun) and turned into Intervals.icu
 * structured workouts. Dates are anchored to race day so the goal race always
 * lands on the athlete's race date.
 */

import type { DayWorkout, DistanceUnit, GeneratedPlan, PlanParams, TrainingPhase, WeekPlan, WorkoutType } from "../types";
import { addDays, round1, stableHash } from "../utils";
import { addStrengthToWeek } from "./strength";

export type HigdonDistance = "half_marathon" | "marathon";
export type { HigdonLevel } from "../types";
import type { HigdonLevel } from "../types";

export interface HigdonProgram {
  level: HigdonLevel;
  label: string;
  summary: string;
  daysPerWeek: string;
  peakLongRun: string;
  /** 0 = Mon ... 6 = Sun (template position of the long run) */
  longRunDay: number;
  rows: string[][]; // [week][Mon..Sun]
}

const R = "Rest";

// ============================================================================
// HALF MARATHON (12 weeks)
// ============================================================================

const HALF: HigdonProgram[] = [
  {
    level: "novice_1",
    label: "Novice 1",
    summary: "First half marathon. 3-4 runs a week, long run 4 → 10mi, cross-training Saturdays.",
    daysPerWeek: "4 run + 1 cross",
    peakLongRun: "10mi",
    longRunDay: 6,
    rows: [
      [R, "3 mi run", "2 mi run or cross", "3 mi run", R, "30 min cross", "4 mi run"],
      [R, "3 mi run", "2 mi run or cross", "3 mi run", R, "30 min cross", "4 mi run"],
      [R, "3.5 mi run", "2 mi run or cross", "3.5 mi run", R, "40 min cross", "5 mi run"],
      [R, "3.5 mi run", "2 mi run or cross", "3.5 mi run", R, "40 min cross", "5 mi run"],
      [R, "4 mi run", "2 mi run or cross", "4 mi run", R, "40 min cross", "6 mi run"],
      [R, "4 mi run", "2 mi run or cross", "4 mi run", "Rest or easy run", R, "5-K Race"],
      [R, "4.5 mi run", "3 mi run or cross", "4.5 mi run", R, "50 min cross", "7 mi run"],
      [R, "4.5 mi run", "3 mi run or cross", "4.5 mi run", R, "50 min cross", "8 mi run"],
      [R, "5 mi run", "3 mi run or cross", "5 mi run", "Rest or easy run", R, "10-K Race"],
      [R, "5 mi run", "3 mi run or cross", "5 mi run", R, "60 min cross", "9 mi run"],
      [R, "5 mi run", "3 mi run or cross", "5 mi run", R, "60 min cross", "10 mi run"],
      [R, "4 mi run", "3 mi run or cross", "2 mi run", R, R, "Half Marathon"],
    ],
  },
  {
    level: "novice_2",
    label: "Novice 2",
    summary: "Some running behind you. Adds race-pace Wednesdays, long run on Saturday up to 12mi.",
    daysPerWeek: "4 run + 1 cross",
    peakLongRun: "12mi",
    longRunDay: 5,
    rows: [
      [R, "3 mi run", "3 mi run", "3 mi run", R, "4 mi run", "60 min cross"],
      [R, "3 mi run", "3 mi pace", "3 mi run", R, "5 mi run", "60 min cross"],
      [R, "3 mi run", "4 mi run", "3 mi run", R, "6 mi run", "60 min cross"],
      [R, "3 mi run", "4 mi pace", "3 mi run", R, "7 mi run", "60 min cross"],
      [R, "3 mi run", "4 mi run", "3 mi run", R, "8 mi run", "60 min cross"],
      [R, "3 mi run", "4 mi pace", "3 mi run", R, "5-K Race", "60 min cross"],
      [R, "3 mi run", "5 mi run", "3 mi run", R, "9 mi run", "60 min cross"],
      [R, "3 mi run", "5 mi pace", "3 mi run", R, "10 mi run", "60 min cross"],
      [R, "3 mi run", "5 mi run", "3 mi run", R, "10-K Race", "60 min cross"],
      [R, "3 mi run", "5 mi pace", "3 mi run", R, "11 mi run", "60 min cross"],
      [R, "3 mi run", "5 mi run", "3 mi run", R, "12 mi run", "60 min cross"],
      [R, "3 mi run", "2 mi pace", "2 mi run", R, R, "Half Marathon"],
    ],
  },
  {
    level: "intermediate_1",
    label: "Intermediate 1",
    summary: "Racing, not just finishing. 5 runs a week, pace runs Wed + Sat, long run up to 12mi.",
    daysPerWeek: "5 run + 1 cross",
    peakLongRun: "12mi",
    longRunDay: 6,
    rows: [
      ["30 min cross", "3 mi run", "4 mi run", "3 mi run", R, "3 mi run", "4 mi run"],
      ["30 min cross", "3 mi run", "4 mi pace", "3 mi run", R, "3 mi pace", "5 mi run"],
      ["40 min cross", "3.5 mi run", "5 mi run", "3.5 mi run", R, R, "6 mi run"],
      ["40 min cross", "3.5 mi run", "5 mi pace", "3.5 mi run", R, "3 mi run", "7 mi run"],
      ["40 min cross", "4 mi run", "6 mi run", "4 mi run", R, "3 mi pace", "8 mi run"],
      ["50 min cross", "4 mi run", "6 mi pace", "4 mi run", "Rest or easy run", R, "5-K Race"],
      [R, "4.5 mi run", "7 mi run", "4.5 mi run", R, "4 mi pace", "9 mi run"],
      ["50 min cross", "4.5 mi run", "7 mi pace", "4.5 mi run", R, "5 mi pace", "10 mi run"],
      ["60 min cross", "5 mi run", "8 mi run", "5 mi run", "Rest or easy run", R, "10-K Race"],
      [R, "5 mi run", "8 mi pace", "5 mi run", R, "5 mi pace", "11 mi run"],
      ["60 min cross", "5 mi run", "6 mi run", "4 mi run", R, "3 mi pace", "12 mi run"],
      [R, "4 mi run", "4 mi pace", "2 mi run", R, R, "Half Marathon"],
    ],
  },
  {
    level: "intermediate_2",
    label: "Intermediate 2",
    summary: "Adds speed: 400s at 5K pace alternating with tempo runs. Three tune-up races.",
    daysPerWeek: "5 run + 1 cross",
    peakLongRun: "12mi",
    longRunDay: 6,
    rows: [
      ["30 min cross", "3 mi run", "5 x 400 5-K pace", "3 mi run", R, "3 mi run", "5 mi run"],
      ["30 min cross", "3 mi run", "30 min tempo", "3 mi run", R, "3 mi pace", "6 mi run"],
      ["40 min cross", "3.5 mi run", "6 x 400 5-K pace", "3 mi run", R, R, "5-K Race"],
      ["40 min cross", "3.5 mi run", "35 min tempo", "3 mi run", R, "3 mi run", "7 mi run"],
      ["40 min cross", "4 mi run", "7 x 400 5-K pace", "3 mi run", R, "3 mi pace", "8 mi run"],
      ["50 min cross", "4 mi run", "40 min tempo", "3 mi run", "Rest or easy run", R, "10-K Race"],
      [R, "4.5 mi run", "8 x 400 5-K pace", "3 mi run", R, "4 mi pace", "9 mi run"],
      ["50 min cross", "4.5 mi run", "40 min tempo", "3 mi run", R, "5 mi pace", "10 mi run"],
      ["60 min cross", "5 mi run", "9 x 400 5-K pace", "3 mi run", "Rest or easy run", R, "15-K Race"],
      [R, "5 mi run", "45 min tempo", "3 mi run", R, "5 mi pace", "11 mi run"],
      ["60 min cross", "5 mi run", "10 x 400 5-K pace", "3 mi run", R, "3 mi pace", "12 mi run"],
      [R, "4 mi run", "30 min tempo", "2 mi run", R, R, "Half Marathon"],
    ],
  },
  {
    level: "advanced",
    label: "Advanced",
    summary: "Experienced racers. Speed Tue, tempo Thu, pace Sat, time-based long runs to 2:00 with 3/1 finishes.",
    daysPerWeek: "6 run",
    peakLongRun: "2:00",
    longRunDay: 6,
    rows: [
      ["3 mi run", "6 x hill", "3 mi run", "40 min tempo", R, "3 mi run", "90 min run (3/1)"],
      ["3 mi run", "7 x 400 5-K pace", "3 mi run", "45 min tempo", R, "3 mi pace", "90 min run"],
      ["3 mi run", "7 x hill", "3 mi run", "30 min tempo", "Rest or easy run", R, "5-K Race"],
      ["3 mi run", "8 x 400 5-K pace", "3 mi run", "40 min tempo", R, "3 mi run", "90 min run (3/1)"],
      ["3 mi run", "8 x hill", "3 mi run", "45 min tempo", R, "3 mi pace", "90 min run"],
      ["3 mi run", "8 x 400 5-K pace", "3 mi run", "30 min tempo", "Rest or easy run", R, "10-K Race"],
      ["3 mi run", "4 x 800 10-K pace", "3 mi run", "45 min tempo", R, "4 mi pace", "1:45 run (3/1)"],
      ["3 mi run", "3 x 1600 race pace", "3 mi run", "50 min tempo", R, "5 mi pace", "1:45 run"],
      ["3 mi run", "5 x 800 10-K pace", "3 mi run", "30 min tempo", "Rest or easy run", R, "15-K Race"],
      ["3 mi run", "4 x 1600 race pace", "3 mi run", "55 min tempo", R, "5 mi pace", "2:00 run (3/1)"],
      ["3 mi run", "6 x 800 10-K pace", "3 mi run", "60 min tempo", R, "3 mi pace", "2:00 run"],
      ["3 mi run", "6 x 400 5-K pace", "2 mi run", "30 min tempo", R, R, "Half Marathon"],
    ],
  },
];

// ============================================================================
// MARATHON (18 weeks). Bare numbers = long run miles.
// ============================================================================

const FULL: HigdonProgram[] = [
  {
    level: "novice_1",
    label: "Novice 1",
    summary: "First marathon. 4 runs a week, long run Saturday 6 → 20mi with step-backs every 3rd week.",
    daysPerWeek: "4 run + 1 cross",
    peakLongRun: "20mi (x1)",
    longRunDay: 5,
    rows: [
      [R, "3 mi run", "3 mi run", "3 mi run", R, "6", "Cross"],
      [R, "3 mi run", "3 mi run", "3 mi run", R, "7", "Cross"],
      [R, "3 mi run", "4 mi run", "3 mi run", R, "5", "Cross"],
      [R, "3 mi run", "4 mi run", "3 mi run", R, "9", "Cross"],
      [R, "3 mi run", "5 mi run", "3 mi run", R, "10", "Cross"],
      [R, "3 mi run", "5 mi run", "3 mi run", R, "7", "Cross"],
      [R, "3 mi run", "6 mi run", "3 mi run", R, "12", "Cross"],
      [R, "3 mi run", "6 mi run", "3 mi run", R, R, "Half Marathon"],
      [R, "3 mi run", "7 mi run", "4 mi run", R, "10", "Cross"],
      [R, "3 mi run", "7 mi run", "4 mi run", R, "15", "Cross"],
      [R, "4 mi run", "8 mi run", "4 mi run", R, "16", "Cross"],
      [R, "4 mi run", "8 mi run", "5 mi run", R, "12", "Cross"],
      [R, "4 mi run", "9 mi run", "5 mi run", R, "18", "Cross"],
      [R, "5 mi run", "9 mi run", "5 mi run", R, "14", "Cross"],
      [R, "5 mi run", "10 mi run", "5 mi run", R, "20", "Cross"],
      [R, "5 mi run", "8 mi run", "4 mi run", R, "12", "Cross"],
      [R, "4 mi run", "6 mi run", "3 mi run", R, "8", "Cross"],
      [R, "3 mi run", "4 mi run", "2 mi run", R, R, "Marathon"],
    ],
  },
  {
    level: "novice_2",
    label: "Novice 2",
    summary: "Some marathon experience. Marathon-pace Wednesdays, long run 8 → 20mi (twice).",
    daysPerWeek: "4 run + 1 cross",
    peakLongRun: "20mi (x1), 19mi",
    longRunDay: 5,
    rows: [
      [R, "3 mi run", "5 mi pace", "3 mi run", R, "8", "Cross"],
      [R, "3 mi run", "5 mi run", "3 mi run", R, "9", "Cross"],
      [R, "3 mi run", "5 mi pace", "3 mi run", R, "6", "Cross"],
      [R, "3 mi run", "6 mi pace", "3 mi run", R, "11", "Cross"],
      [R, "3 mi run", "6 mi run", "3 mi run", R, "12", "Cross"],
      [R, "3 mi run", "6 mi pace", "3 mi run", R, "9", "Cross"],
      [R, "4 mi run", "7 mi pace", "4 mi run", R, "14", "Cross"],
      [R, "4 mi run", "7 mi run", "4 mi run", R, "15", "Cross"],
      [R, "4 mi run", "7 mi pace", "4 mi run", R, R, "Half Marathon"],
      [R, "4 mi run", "8 mi pace", "4 mi run", R, "17", "Cross"],
      [R, "5 mi run", "8 mi run", "5 mi run", R, "18", "Cross"],
      [R, "5 mi run", "8 mi pace", "5 mi run", R, "13", "Cross"],
      [R, "5 mi run", "5 mi pace", "5 mi run", R, "19", "Cross"],
      [R, "5 mi run", "8 mi run", "5 mi run", R, "12", "Cross"],
      [R, "5 mi run", "5 mi pace", "5 mi run", R, "20", "Cross"],
      [R, "5 mi run", "4 mi pace", "5 mi run", R, "12", "Cross"],
      [R, "4 mi run", "3 mi run", "4 mi run", R, "8", "Cross"],
      [R, "3 mi run", "2 mi run", R, R, "2 mi run", "Marathon"],
    ],
  },
  {
    level: "intermediate_1",
    label: "Intermediate 1",
    summary: "5 runs a week. Saturday pace run + Sunday long run back-to-back, 20mi twice.",
    daysPerWeek: "5 run + 1 cross",
    peakLongRun: "20mi (x2)",
    longRunDay: 6,
    rows: [
      ["Cross", "3 mi run", "5 mi run", "3 mi run", R, "5 mi pace", "8"],
      ["Cross", "3 mi run", "5 mi run", "3 mi run", R, "5 mi run", "9"],
      ["Cross", "3 mi run", "5 mi run", "3 mi run", R, "5 mi pace", "6"],
      ["Cross", "3 mi run", "6 mi run", "3 mi run", R, "6 mi pace", "11"],
      ["Cross", "3 mi run", "6 mi run", "3 mi run", R, "6 mi run", "12"],
      ["Cross", "3 mi run", "5 mi run", "3 mi run", R, "6 mi pace", "9"],
      ["Cross", "4 mi run", "7 mi run", "4 mi run", R, "7 mi pace", "14"],
      ["Cross", "4 mi run", "7 mi run", "4 mi run", R, "7 mi run", "15"],
      ["Cross", "4 mi run", "5 mi run", "4 mi run", R, R, "Half Marathon"],
      ["Cross", "4 mi run", "8 mi run", "4 mi run", R, "8 mi pace", "17"],
      ["Cross", "5 mi run", "8 mi run", "5 mi run", R, "8 mi run", "18"],
      ["Cross", "5 mi run", "5 mi run", "5 mi run", R, "8 mi pace", "13"],
      ["Cross", "5 mi run", "8 mi run", "5 mi run", R, "5 mi pace", "20"],
      ["Cross", "5 mi run", "5 mi run", "5 mi run", R, "8 mi run", "12"],
      ["Cross", "5 mi run", "8 mi run", "5 mi run", R, "5 mi pace", "20"],
      ["Cross", "5 mi run", "6 mi run", "5 mi run", R, "4 mi pace", "12"],
      ["Cross", "4 mi run", "5 mi run", "4 mi run", R, "3 mi run", "8"],
      ["Cross", "3 mi run", "4 mi run", R, R, "2 mi run", "Marathon"],
    ],
  },
  {
    level: "intermediate_2",
    label: "Intermediate 2",
    summary: "More mileage than Int 1: long run starts at 10mi, 20mi three times, midweek runs to 10mi.",
    daysPerWeek: "5 run + 1 cross",
    peakLongRun: "20mi (x3)",
    longRunDay: 6,
    rows: [
      ["Cross", "3 mi run", "5 mi run", "3 mi run", R, "5 mi pace", "10"],
      ["Cross", "3 mi run", "5 mi run", "3 mi run", R, "5 mi run", "11"],
      ["Cross", "3 mi run", "6 mi run", "3 mi run", R, "6 mi pace", "8"],
      ["Cross", "3 mi run", "6 mi run", "3 mi run", R, "6 mi pace", "13"],
      ["Cross", "3 mi run", "7 mi run", "3 mi run", R, "7 mi run", "14"],
      ["Cross", "3 mi run", "7 mi run", "3 mi run", R, "7 mi pace", "10"],
      ["Cross", "4 mi run", "8 mi run", "4 mi run", R, "8 mi pace", "16"],
      ["Cross", "4 mi run", "8 mi run", "4 mi run", R, "8 mi run", "17"],
      ["Cross", "4 mi run", "9 mi run", "4 mi run", R, R, "Half Marathon"],
      ["Cross", "4 mi run", "9 mi run", "4 mi run", R, "9 mi pace", "19"],
      ["Cross", "5 mi run", "10 mi run", "5 mi run", R, "10 mi run", "20"],
      ["Cross", "5 mi run", "6 mi run", "5 mi run", R, "6 mi pace", "12"],
      ["Cross", "5 mi run", "10 mi run", "5 mi run", R, "10 mi pace", "20"],
      ["Cross", "5 mi run", "6 mi run", "5 mi run", R, "6 mi run", "12"],
      ["Cross", "5 mi run", "10 mi run", "5 mi run", R, "10 mi pace", "20"],
      ["Cross", "5 mi run", "8 mi run", "5 mi run", R, "4 mi pace", "12"],
      ["Cross", "4 mi run", "6 mi run", "4 mi run", R, "4 mi run", "8"],
      ["Cross", "3 mi run", "4 mi run", R, R, "2 mi run", "Marathon"],
    ],
  },
  {
    level: "advanced_1",
    label: "Advanced 1",
    summary: "6 days a week. One speed session (hills / tempo / 800s rotating) plus Sat pace + Sun long.",
    daysPerWeek: "6 run",
    peakLongRun: "20mi (x3)",
    longRunDay: 6,
    rows: [
      ["3 mi run", "5 mi run", "3 mi run", "3 x hill", R, "5 mi pace", "10"],
      ["3 mi run", "5 mi run", "3 mi run", "30 tempo", R, "5 mi run", "11"],
      ["3 mi run", "6 mi run", "3 mi run", "4 x 800", R, "6 mi pace", "8"],
      ["3 mi run", "6 mi run", "3 mi run", "4 x hill", R, "6 mi pace", "13"],
      ["3 mi run", "7 mi run", "3 mi run", "35 tempo", R, "7 mi run", "14"],
      ["3 mi run", "7 mi run", "3 mi run", "5 x 800", R, "7 mi pace", "10"],
      ["3 mi run", "8 mi run", "4 mi run", "5 x hill", R, "8 mi pace", "16"],
      ["3 mi run", "8 mi run", "4 mi run", "40 tempo", R, "8 mi run", "17"],
      ["3 mi run", "9 mi run", "4 mi run", "6 x 800", R, R, "Half Marathon"],
      ["3 mi run", "9 mi run", "4 mi run", "6 x hill", R, "9 mi pace", "19"],
      ["4 mi run", "10 mi run", "5 mi run", "45 tempo", R, "10 mi run", "20"],
      ["4 mi run", "6 mi run", "5 mi run", "7 x 800", R, "6 mi pace", "12"],
      ["4 mi run", "10 mi run", "5 mi run", "7 x hill", R, "10 mi pace", "20"],
      ["5 mi run", "6 mi run", "5 mi run", "45 tempo", R, "6 mi run", "12"],
      ["5 mi run", "10 mi run", "5 mi run", "8 x 800", R, "10 mi pace", "20"],
      ["5 mi run", "8 mi run", "5 mi run", "6 x hill", R, "4 mi pace", "12"],
      ["4 mi run", "6 mi run", "4 mi run", "30 tempo", R, "4 mi run", "8"],
      ["3 mi run", "4 x 400", "2 mi run", R, R, "2 mi run", "Marathon"],
    ],
  },
  {
    level: "advanced_2",
    label: "Advanced 2",
    summary: "The hardest: two speed days (Tue + Thu) every week, plus Sat pace + Sun long.",
    daysPerWeek: "6 run",
    peakLongRun: "20mi (x3)",
    longRunDay: 6,
    rows: [
      ["3 mi run", "3 x hill", "3 mi run", "30 tempo", R, "5 mi pace", "10"],
      ["3 mi run", "30 tempo", "3 mi run", "3 mi pace", R, "5 mi run", "11"],
      ["3 mi run", "4 x 800", "3 mi run", "30 tempo", R, "6 mi pace", "8"],
      ["3 mi run", "4 x hill", "3 mi run", "35 tempo", R, "6 mi pace", "13"],
      ["3 mi run", "35 tempo", "3 mi run", "3 mi pace", R, "7 mi run", "14"],
      ["3 mi run", "5 x 800", "3 mi run", "35 tempo", R, "7 mi pace", "10"],
      ["3 mi run", "5 x hill", "4 mi run", "40 tempo", R, "8 mi pace", "16"],
      ["3 mi run", "40 tempo", "4 mi run", "3 mi pace", R, "8 mi run", "17"],
      ["4 mi run", "6 x 800", "4 mi run", "40 tempo", R, R, "Half Marathon"],
      ["3 mi run", "6 x hill", "4 mi run", "45 tempo", R, "9 mi pace", "19"],
      ["4 mi run", "45 tempo", "5 mi run", "4 mi pace", R, "10 mi run", "20"],
      ["4 mi run", "7 x 800", "5 mi run", "45 tempo", R, "6 mi pace", "12"],
      ["4 mi run", "7 x hill", "5 mi run", "50 tempo", R, "10 mi pace", "20"],
      ["5 mi run", "45 tempo", "5 mi run", "5 mi pace", R, "6 mi run", "12"],
      ["5 mi run", "8 x 800", "5 mi run", "40 tempo", R, "10 mi pace", "20"],
      ["5 mi run", "6 x hill", "5 mi run", "30 tempo", R, "4 mi pace", "12"],
      ["4 mi run", "30 tempo", "4 mi run", "4 mi pace", R, "4 mi run", "8"],
      ["3 mi run", "4 x 400", "3 mi run", R, R, "2 mi run", "Marathon"],
    ],
  },
];

export const HIGDON_PROGRAMS: Record<HigdonDistance, HigdonProgram[]> = {
  half_marathon: HALF,
  marathon: FULL,
};

export const HIGDON_WEEKS: Record<HigdonDistance, number> = { half_marathon: 12, marathon: 18 };

export function getHigdonProgram(distance: HigdonDistance, level: HigdonLevel): HigdonProgram {
  const p = HIGDON_PROGRAMS[distance].find((x) => x.level === level);
  if (!p) {
    const valid = HIGDON_PROGRAMS[distance].map((x) => x.level).join(", ");
    throw new Error(`Higdon ${distance === "marathon" ? "marathon" : "half marathon"} has no "${level}" program (valid: ${valid})`);
  }
  return p;
}

// ============================================================================
// INTENSITY
// ============================================================================

const MI = 1.609344;
const RACE_KM: Record<string, number> = { "5k": 5, "10k": 10, "15k": 15, half_marathon: 21.0975, marathon: 42.195 };

/** Parse "1:59:30", "3:45" (h:mm) or "45:00" if under 2 chars of hours. Returns seconds. */
export function parseGoalTime(s: string | undefined | null): number | null {
  if (!s) return null;
  const parts = s.trim().split(":").map((x) => Number(x));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
  let secs: number;
  if (parts.length === 3) secs = parts[0] * 3600 + parts[1] * 60 + parts[2];
  else if (parts.length === 2) secs = parts[0] * 3600 + parts[1] * 60; // h:mm
  else return null;
  return secs > 0 ? secs : null;
}

/** Riegel: T2 = T1 * (D2/D1)^1.06 */
function riegel(t1: number, d1: number, d2: number): number {
  return t1 * Math.pow(d2 / d1, 1.06);
}

function fmtPace(secPerUnit: number): string {
  const s = Math.round(secPerUnit);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

interface Intensity {
  easy: string;
  long: string;
  recovery: string;
  racePace: string;
  pace5k: string;
  pace10k: string;
  tempoPeak: string;
  hill: string;
  hasPaces: boolean;
  goalPaceLabel: string | null;
}

function buildIntensity(distance: HigdonDistance, unit: DistanceUnit, goalSecs: number | null): Intensity {
  // Higdon: easy runs 65-75% of max HR, conversational. Intervals "% HR" = % of max HR.
  const base = { easy: "65-75% HR", long: "65-75% HR", recovery: "60-70% HR", hill: "88-95% HR" };
  if (!goalSecs) {
    return {
      ...base,
      racePace: distance === "marathon" ? "79-84% HR" : "83-88% HR",
      pace5k: "92-96% HR",
      pace10k: "89-93% HR",
      tempoPeak: "85-90% HR",
      hasPaces: false,
      goalPaceLabel: null,
    };
  }
  const unitKm = unit === "mi" ? MI : 1;
  const raceKm = RACE_KM[distance];
  const perUnit = (secs: number, km: number) => (secs / km) * unitKm;
  const race = perUnit(goalSecs, raceKm);
  const k5 = perUnit(riegel(goalSecs, raceKm, 5), 5);
  const k10 = perUnit(riegel(goalSecs, raceKm, 10), 10);
  const band = (p: number, fast: number, slow: number) => `${fmtPace(p - fast)}-${fmtPace(p + slow)}/${unit} Pace`;
  return {
    ...base,
    racePace: band(race, 5, 5),
    pace5k: band(k5, 3, 3),
    pace10k: band(k10, 3, 3),
    tempoPeak: band(k10, -5, 15), // "near" 10K pace: 5-15s slower
    hasPaces: true,
    goalPaceLabel: `${fmtPace(race)}/${unit}`,
  };
}

// ============================================================================
// CELL → WORKOUT
// ============================================================================

interface CellContext {
  unit: DistanceUnit;
  intensity: Intensity;
  isLongRunDay: boolean;
  isGoalRace: boolean;
  distance: HigdonDistance;
}

/** Intervals.icu duration: "45m", "1h30m", "2h" */
function dur(mins: number): string {
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h${m}m` : `${h}h`;
}

function dist(miles: number, unit: DistanceUnit): number {
  return unit === "mi" ? miles : Math.round(miles * MI * 2) / 2; // km rounded to 0.5
}

function d(miles: number, unit: DistanceUnit): string {
  return `${round1(dist(miles, unit))}${unit}`;
}

type Built = { name: string; description: string; workoutType: WorkoutType; distance: number } | null;

export function buildHigdonWorkout(cell: string, ctx: CellContext): Built {
  const { unit, intensity: I } = ctx;
  const c = cell.trim();
  let m: RegExpMatchArray | null;

  if (c === "Rest") return null;

  if (c === "Rest or easy run") {
    return {
      name: `Rest or Easy Run (${d(2, unit)})`,
      description: `Optional: rest, or an easy shakeout before tomorrow's race.\n\nRun\n- ${d(2, unit)} ${I.easy}`,
      workoutType: "recovery",
      distance: dist(2, unit),
    };
  }

  // Goal races
  if (ctx.isGoalRace) {
    const miles = ctx.distance === "marathon" ? 26.2 : 13.1;
    const label = ctx.distance === "marathon" ? "Marathon" : "Half Marathon";
    return {
      name: `${label} — Race Day`,
      description: `Goal race.${I.goalPaceLabel ? ` Target ${I.goalPaceLabel}.` : ""} Start controlled, settle into goal pace, walk the aid stations if you need to.\n\nRace\n- ${d(miles, unit)} ${I.racePace}`,
      workoutType: "race",
      distance: dist(miles, unit),
    };
  }

  // Tune-up races (replace the long run)
  if ((m = c.match(/^(5|10|15)-K Race$/)) || c === "Half Marathon") {
    const km = m ? Number(m[1]) : 21.0975;
    const miles = km / MI;
    const label = m ? `${m[1]}K` : "Half Marathon";
    const target = m ? (km === 5 ? I.pace5k : I.pace10k) : I.racePace;
    return {
      name: `${label} Tune-up Race`,
      description: `Tune-up race — test fitness and practice race routines. Use the result to confirm goal pace.\n\nWarmup\n- 10m ${I.easy}\n\nRace\n- ${d(miles, unit)} ${target}\n\nCooldown\n- 10m ${I.recovery}`,
      workoutType: "race",
      distance: round1(dist(miles, unit) + (unit === "mi" ? 2 : 3)),
    };
  }

  // Cross-training
  if ((m = c.match(/^(\d+) min cross$/))) {
    return {
      name: `Cross Train (${m[1]} min)`,
      description: `Easy aerobic cross-training: bike, swim, elliptical, or walk. Recovery effort, not a hard session.\n\n- ${dur(Number(m[1]))} ${I.easy}`,
      workoutType: "cross_train",
      distance: 0,
    };
  }
  if (c === "Cross") {
    return {
      name: "Cross Train (30-60 min)",
      description: `Easy aerobic cross-training: bike, swim, elliptical, or walk. Use it to recover from the long run.\n\n- 45m ${I.easy}`,
      workoutType: "cross_train",
      distance: 0,
    };
  }

  // Run or cross
  if ((m = c.match(/^(\d+(?:\.\d+)?) mi run or cross$/))) {
    const mi = Number(m[1]);
    return {
      name: `Easy Run or Cross (${d(mi, unit)})`,
      description: `Easy run, or 30 min easy cross-training if the legs need a break.\n\nRun\n- ${d(mi, unit)} ${I.easy}`,
      workoutType: "general_aerobic",
      distance: dist(mi, unit),
    };
  }

  // Long run: bare number, or "N mi run" on the long-run day
  if ((m = c.match(/^(\d+)$/)) || (ctx.isLongRunDay && (m = c.match(/^(\d+(?:\.\d+)?) mi run$/)))) {
    const mi = Number(m[1]);
    return {
      name: `Long Run (${d(mi, unit)})`,
      description: `Long run at a comfortable, conversational pace — 30-90s/${unit} slower than goal pace. Don't cheat on the long runs. Walk through aid stations if you like.\n\nRun\n- ${d(mi, unit)} ${I.long}`,
      workoutType: "endurance",
      distance: dist(mi, unit),
    };
  }

  // Time-based long run (Advanced half): "90 min run (3/1)", "1:45 run"
  if ((m = c.match(/^(?:(\d+) min|(\d):(\d\d)) run( \(3\/1\))?$/))) {
    const mins = m[1] ? Number(m[1]) : Number(m[2]) * 60 + Number(m[3]);
    const threeOne = Boolean(m[4]);
    const estMiles = round1(mins / 9.5); // rough estimate for the weekly total
    if (threeOne) {
      const easy = Math.round(mins * 0.75);
      return {
        name: `Long Run 3/1 (${mins} min)`,
        description: `3/1 long run: first three-quarters comfortable, then accelerate to near race pace for the last quarter.\n\nRun\n- ${dur(easy)} ${I.long}\n- ${dur(mins - easy)} ${I.racePace}`,
        workoutType: "endurance",
        distance: dist(estMiles, unit),
      };
    }
    return {
      name: `Long Run (${mins} min)`,
      description: `Long run by time at a comfortable, conversational pace. Forget the miles.\n\nRun\n- ${dur(mins)} ${I.long}`,
      workoutType: "endurance",
      distance: dist(estMiles, unit),
    };
  }

  // Easy run
  if ((m = c.match(/^(\d+(?:\.\d+)?) mi run$/))) {
    const mi = Number(m[1]);
    return {
      name: `Easy Run (${d(mi, unit)})`,
      description: `Easy, conversational pace. If you can't hold a conversation, slow down.\n\nRun\n- ${d(mi, unit)} ${I.easy}`,
      workoutType: "general_aerobic",
      distance: dist(mi, unit),
    };
  }

  // Pace run (goal race pace): "4 mi pace", "5 m pace"
  if ((m = c.match(/^(\d+(?:\.\d+)?) mi? pace$/))) {
    const mi = Number(m[1]);
    const what = ctx.distance === "marathon" ? "marathon" : "half marathon";
    return {
      name: `Pace Run (${d(mi, unit)} @ goal)`,
      description: `Run at goal ${what} pace to learn how it feels.${I.goalPaceLabel ? ` Target ${I.goalPaceLabel}.` : ""}\n\nWarmup\n- 10m ${I.easy}\n\nPace\n- ${d(mi, unit)} ${I.racePace}\n\nCooldown\n- 5m ${I.recovery}`,
      workoutType: "tempo",
      distance: round1(dist(mi, unit) + dist(1.5, unit)),
    };
  }

  // Tempo: "40 min tempo" or "30 tempo"
  if ((m = c.match(/^(\d+)(?: min)? tempo$/))) {
    const t = Number(m[1]);
    const warm = Math.round(t / 3);
    const cool = Math.max(5, Math.round(t / 6));
    const build = t - warm - cool;
    return {
      name: `Tempo Run (${t} min)`,
      description: `Continuous run: start easy, build gradually to near 10K pace about two-thirds of the way in, hold it briefly, then ease off. Tempo times are guidelines — improvise.\n\nRun\n- ${warm}m ${I.easy}\n- ${build}m ${I.tempoPeak}\n- ${cool}m ${I.easy}`,
      workoutType: "tempo",
      distance: dist(round1(t / 8.5), unit),
    };
  }

  // Repeats: "5 x 400 5-K pace", "4 x 800 10-K pace", "3 x 1600 race pace", "4 x 800", "4 x 400"
  if ((m = c.match(/^(\d+) x (400|800|1600)(?: (5-K pace|10-K pace|race pace))?$/))) {
    const reps = Number(m[1]);
    const meters = Number(m[2]);
    const spec = m[3];
    const target =
      spec === "5-K pace" ? I.pace5k : spec === "race pace" ? I.racePace : spec === "10-K pace" ? I.pace10k
      : ctx.distance === "marathon" ? I.pace10k : I.pace5k;
    const label = spec ? spec.replace("-K", "K") : ctx.distance === "marathon" && meters === 800 ? "faster than marathon pace (Yasso)" : "5K pace";
    const rec = meters === 400 ? "0.2km" : "0.4km"; // jog 200m / 400m (km, since "m" = minutes)
    const repDist = `${meters / 1000}km`; // intervals.icu: "m" means minutes, so express meters in km
    const totalMi = 2 + (reps * meters * 2) / 1609;
    return {
      name: `${reps} x ${meters}m @ ${label}`,
      description: `Speedwork. Warm up with 1-2mi easy jogging and a few strides; jog or walk between repeats.\n\nWarmup\n- 15m ${I.easy}\n\nMain Set ${reps}x\n- ${repDist} ${target}\n- ${rec} ${I.recovery}\n\nCooldown\n- 10m ${I.recovery}`,
      workoutType: "speed",
      distance: dist(round1(totalMi), unit),
    };
  }

  // Hills: "6 x hill"
  if ((m = c.match(/^(\d+) x hill$/))) {
    const reps = Number(m[1]);
    return {
      name: `Hill Repeats (${reps}x)`,
      description: `Find a hill 200-400m long. Run up hard (strong, not all-out), jog or walk back down. Builds quad strength and speed.\n\nWarmup\n- 15m ${I.easy}\n\nHills ${reps}x\n- 90s ${I.hill}\n- 2m ${I.recovery}\n\nCooldown\n- 10m ${I.recovery}`,
      workoutType: "speed",
      distance: dist(round1(3 + reps * 0.4), unit),
    };
  }

  throw new Error(`Unrecognized Higdon workout cell: "${cell}"`);
}

// ============================================================================
// PLAN GENERATOR
// ============================================================================

function phaseFor(distance: HigdonDistance, weekIdx: number, totalWeeks: number): TrainingPhase {
  const w = weekIdx + 1;
  if (w === totalWeeks) return "race";
  if (distance === "half_marathon") return w <= 4 ? "base" : w <= 9 ? "build" : w <= 11 ? "peak" : "taper";
  return w <= 6 ? "base" : w <= 12 ? "build" : w <= 15 ? "peak" : "taper";
}

export function generateHigdonPlan(params: PlanParams): GeneratedPlan {
  if (params.raceType !== "half_marathon" && params.raceType !== "marathon") {
    throw new Error("Higdon plans are available for half marathon and marathon only");
  }
  const distance: HigdonDistance = params.raceType;
  const level = params.higdonLevel ?? (distance === "marathon" ? "novice_1" : "intermediate_1");
  const program = getHigdonProgram(distance, level);
  const totalWeeks = program.rows.length;
  const intensity = buildIntensity(distance, params.distanceUnit, parseGoalTime(params.goalTime));
  const raceDate = params.raceDate;

  const weeks: WeekPlan[] = program.rows.map((row, w) => {
    // Anchor to race day: template Sunday (index 6) of the last week = race date.
    const dateFor = (dayIdx: number) => addDays(raceDate, -((totalWeeks - 1 - w) * 7 + (6 - dayIdx)));
    const days: DayWorkout[] = [];
    row.forEach((cell, dayIdx) => {
      const isGoalRace = w === totalWeeks - 1 && dayIdx === 6;
      const built = buildHigdonWorkout(cell, {
        unit: params.distanceUnit,
        intensity,
        isLongRunDay: dayIdx === program.longRunDay,
        isGoalRace,
        distance,
      });
      if (built) days.push({ date: dateFor(dayIdx), ...built });
    });

    const phase = phaseFor(distance, w, totalWeeks);
    const withStrength = params.includeStrength ? addStrengthToWeek(days, params.strengthDaysPerWeek ?? 1, phase) : days;
    return {
      weekIndex: w + 1,
      weekStartDate: dateFor(0),
      targetDistance: round1(days.reduce((s, x) => s + (x.distance ?? 0), 0)),
      phase,
      days: withStrength,
    };
  });

  return {
    id: stableHash({ ...params, higdonLevel: level }),
    params: { ...params, higdonLevel: level, weeks: totalWeeks, startDate: weeks[0].weekStartDate },
    weeks,
  };
}
