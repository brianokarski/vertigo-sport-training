export type DistanceUnit = "mi" | "km";
export type IntensityMode = "hr" | "pace";

export type RaceType =
  | "5k"
  | "10k"
  | "half_marathon"
  | "marathon"
  | "ultra_50k"
  | "ultra_50mi";

export type Aggressiveness = "conservative" | "moderate" | "aggressive";

export type TrainingGoal = "base_building" | "race_training";

// Pfitz styles (HR-based) vs Daniels styles (Pace-based) vs Ultra plans
export type PlanStyle = 
  | "pfitz_base"        // Pfitz base building (HR)
  | "pfitz_race"        // Pfitz race-specific (HR)
  | "daniels_base"      // Daniels foundation phase (Pace)
  | "daniels_2q"        // Daniels 2Q style (Pace)
  | "swap_base"         // SWAP 12-week base building (HR)
  | "swap_50mi"         // SWAP Int/Adv 50-mile ultra plan (HR)
  | "higdon";           // Hal Higdon half / full marathon programs (HR + goal pace)

export type HigdonLevel =
  | "novice_1"
  | "novice_2"
  | "intermediate_1"
  | "intermediate_2"
  | "advanced"      // half marathon only
  | "advanced_1"    // marathon only
  | "advanced_2";   // marathon only

export interface HRZoneConfig {
  mode: "hr";
  // Pfitz terminology: Recovery, General Aerobic, Endurance, Lactate Threshold, VO2max
  easy: string;       // Recovery runs
  aerobic: string;    // General Aerobic
  endurance: string;  // Endurance (long runs)
  tempo: string;      // Lactate Threshold
  fast: string;       // VO2max / Speed
}

export interface PaceZoneConfig {
  mode: "pace";
  // Daniels terminology: E, L, M, T, I, R paces
  easy: string;       // E Pace (Easy)
  aerobic: string;    // E Pace (Easy)
  endurance: string;  // L Pace (Long) / E Pace
  tempo: string;      // T Pace (Threshold)
  fast: string;       // I Pace (Interval) / R Pace (Repetition)
}

export type IntensityConfig = HRZoneConfig | PaceZoneConfig;

export interface PlanParams {
  goal: TrainingGoal;
  raceType: RaceType;
  raceDate: string; // YYYY-MM-DD
  startDate: string; // YYYY-MM-DD (first day to schedule)
  weeks: number;
  distanceUnit: DistanceUnit;
  peakWeeklyDistance: number; // in distanceUnit
  aggressiveness: Aggressiveness;
  style: PlanStyle;
  // Day indexes are relative to the plan's week start (startDate + N*7):
  // 0 = first day of the week, 6 = last day of the week.
  longRunDay: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  restDays: Array<0 | 1 | 2 | 3 | 4 | 5 | 6>;
  preferTrailsOnWeekend: boolean;
  includeStrength?: boolean;
  strengthDaysPerWeek?: 1 | 2;
  // Methodology-specific intensity inputs
  maxHR?: number; // For Pfitz/SWAP (% of max HR)
  lthr?: number;  // For 80/20 (% of LTHR)
  vdot?: number;  // For Daniels (pace zones)
  higdonLevel?: HigdonLevel; // For Higdon
  goalTime?: string;         // For Higdon: goal finish time "h:mm:ss" or "h:mm" → race/5K/10K paces
  intensity: IntensityConfig;
}

export type WorkoutType =
  | "recovery"
  | "general_aerobic"
  | "endurance"
  | "tempo"
  | "speed"
  | "trail_endurance"
  | "trail_long_run"
  | "hill_strength"
  | "strength"
  | "cross_train"
  | "rest"
  | "race";

export interface DayWorkout {
  date: string; // YYYY-MM-DD
  name: string;
  description: string; // Intervals structured text
  workoutType: WorkoutType;
  distance?: number; // in distanceUnit
}

export type TrainingPhase = "base" | "build" | "peak" | "taper" | "race";

export interface WeekPlan {
  weekIndex: number; // 1-based
  weekStartDate: string; // YYYY-MM-DD
  targetDistance: number; // in distanceUnit
  phase: TrainingPhase; // Training phase for this week
  days: DayWorkout[];
}

export interface GeneratedPlan {
  id: string; // deterministic hash of params
  params: PlanParams;
  weeks: WeekPlan[];
}

