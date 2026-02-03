/**
 * Jack Daniels Methodology
 * 
 * Based on Jack Daniels' "Daniels' Running Formula"
 * 
 * Key characteristics:
 * - VDOT/pace-based intensity (not HR)
 * - 5 training paces: E (Easy), M (Marathon), T (Threshold), I (Interval), R (Repetition)
 * - Precise pace prescriptions calculated from race performances
 * - Strict limits on quality work volume
 * 
 * See /knowledge/methodologies/DANIELS.md for full documentation.
 * 
 * TODO: Implement Daniels-specific workout builders
 */

import type { PlanParams } from "../types";
import type { WorkoutBuildParams, WorkoutOutput } from "./index";

// ============================================================================
// DANIELS PACE ZONES
// ============================================================================

export const DANIELS_PACES = {
  easy: { abbrev: "E", description: "Easy", purpose: "Recovery, aerobic base" },
  marathon: { abbrev: "M", description: "Marathon", purpose: "Race-specific endurance" },
  threshold: { abbrev: "T", description: "Threshold", purpose: "Lactate threshold development" },
  interval: { abbrev: "I", description: "Interval", purpose: "VO2max development" },
  repetition: { abbrev: "R", description: "Repetition", purpose: "Speed, running economy" },
} as const;

// ============================================================================
// PLACEHOLDER WORKOUT BUILDERS
// ============================================================================

export function danielsEasyRun(params: WorkoutBuildParams): WorkoutOutput {
  const { planParams, distance = 6 } = params;
  const unit = planParams.distanceUnit;
  
  return {
    name: `Easy Run (${distance}${unit})`,
    description: `Run
- ${distance}${unit} E Pace

Easy pace: Conversational, 65-79% VO2max.
TODO: Implement with athlete's actual E pace from VDOT calculator.`
  };
}

export function danielsThreshold(params: WorkoutBuildParams): WorkoutOutput {
  const { planParams, tempoMinutes = 20 } = params;
  const unit = planParams.distanceUnit;
  
  return {
    name: `Tempo (${tempoMinutes}min)`,
    description: `Warmup
- 2${unit} E Pace

Tempo 1x
- ${tempoMinutes}m T Pace

Cooldown
- 1${unit} E Pace

Threshold pace: ~1hr race pace, "comfortably hard".
TODO: Implement with athlete's actual T pace from VDOT calculator.`
  };
}

export function danielsIntervals(params: WorkoutBuildParams): WorkoutOutput {
  const { planParams, reps = 5, workMinutes = 3 } = params;
  const unit = planParams.distanceUnit;
  
  return {
    name: `Intervals (${reps}x${workMinutes}min)`,
    description: `Warmup
- 2${unit} E Pace

Intervals ${reps}x
- ${workMinutes}m I Pace
- ${workMinutes}m E Pace recovery

Cooldown
- 1${unit} E Pace

Interval pace: 3K-5K race effort.
TODO: Implement with athlete's actual I pace from VDOT calculator.`
  };
}

// ============================================================================
// METHODOLOGY EXPORT
// ============================================================================

export const danielsMethodology = {
  id: "daniels",
  name: "Jack Daniels",
  intensityMode: "pace" as const,
  paces: DANIELS_PACES,
  workoutBuilders: {
    easy: danielsEasyRun,
    threshold: danielsThreshold,
    intervals: danielsIntervals,
  },
  // TODO: Implement base week templates
};
