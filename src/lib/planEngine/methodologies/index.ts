/**
 * Methodology Modules
 * 
 * Each methodology (Pfitz, SWAP, Daniels, 80/20) has its own module that:
 * - Defines zone interpretations
 * - Provides workout builders specific to that methodology
 * - Handles Intervals.icu format translation
 * 
 * See /knowledge/methodologies/*.md for documentation on each approach.
 */

export * from "./pfitz";
export * from "./swap";
export * from "./swapBase";
export * from "./strength";
export * from "./higdon";
// export * from "./daniels";  // TODO: Implement
// export * from "./polarized"; // TODO: Implement

import type { PlanParams, DayWorkout } from "../types";

/**
 * Common interface for methodology workout generators
 */
export interface MethodologyModule {
  /** Unique identifier matching PlanStyle */
  id: string;
  
  /** Human-readable name */
  name: string;
  
  /** Primary intensity metric (hr, pace, rpe) */
  intensityMode: "hr" | "pace" | "rpe";
  
  /** Generate workout description for a specific workout type */
  buildWorkout: (params: WorkoutBuildParams) => WorkoutOutput;
}

export interface WorkoutBuildParams {
  planParams: PlanParams;
  workoutType: string;
  distance?: number;
  duration?: number;
  tempoMinutes?: number;
  reps?: number;
  workMinutes?: number;
  restMinutes?: number;
  includeStrides?: boolean;
  numStrides?: number;
  isTrail?: boolean;
  weekNum?: number;
  totalWeeks?: number;
  notes?: string[];
}

export interface WorkoutOutput {
  name: string;
  description: string;
}
