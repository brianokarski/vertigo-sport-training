/**
 * 80/20 Polarized Training Methodology
 * 
 * Based on Matt Fitzgerald's "80/20 Running"
 * 
 * Key characteristics:
 * - Intensity distribution focus: 80% low, 20% moderate-high
 * - 5-zone system based on threshold HR or pace
 * - Avoid "Zone X" (gray zone) - the moderate intensity trap
 * - Time-based tracking of intensity distribution
 * 
 * See /knowledge/methodologies/80-20.md for full documentation.
 * 
 * TODO: Implement 80/20-specific workout builders
 */

import type { PlanParams } from "../types";
import type { WorkoutBuildParams, WorkoutOutput } from "./index";

// ============================================================================
// 80/20 ZONE DEFINITIONS
// ============================================================================

export const POLARIZED_ZONES = {
  zone1: { name: "Zone 1", pctThreshold: "<81%", intensity: "low", bucket: "80%" },
  zone2: { name: "Zone 2", pctThreshold: "81-90%", intensity: "low", bucket: "80%" },
  zoneX: { name: "Zone X", pctThreshold: "91-95%", intensity: "moderate", bucket: "avoid" },
  zone3: { name: "Zone 3", pctThreshold: "96-100%", intensity: "high", bucket: "20%" },
  zone4: { name: "Zone 4", pctThreshold: "101-105%", intensity: "high", bucket: "20%" },
  zone5: { name: "Zone 5", pctThreshold: ">105%", intensity: "high", bucket: "20%" },
} as const;

// ============================================================================
// PLACEHOLDER WORKOUT BUILDERS
// ============================================================================

export function polarizedFoundation(params: WorkoutBuildParams): WorkoutOutput {
  const { planParams, distance = 6 } = params;
  const unit = planParams.distanceUnit;
  
  return {
    name: `Foundation Run (${distance}${unit})`,
    description: `Run
- ${distance}${unit} Z1-Z2 HR

Foundation run: 80% bucket, truly easy.
This counts toward your 80% low-intensity volume.`
  };
}

export function polarizedTempo(params: WorkoutBuildParams): WorkoutOutput {
  const { planParams, tempoMinutes = 25 } = params;
  const unit = planParams.distanceUnit;
  
  return {
    name: `Tempo (${tempoMinutes}min)`,
    description: `Warmup
- 15m Z1-Z2 HR

Tempo 1x
- ${tempoMinutes}m Z4 HR

Cooldown
- 10m Z1-Z2 HR

Tempo: Zone 3 (threshold), counts toward 20% high-intensity.
Avoid Zone X (gray zone) during warmup/cooldown.`
  };
}

export function polarizedSpeedIntervals(params: WorkoutBuildParams): WorkoutOutput {
  const { planParams, reps = 10 } = params;
  const unit = planParams.distanceUnit;
  
  return {
    name: `Speed Intervals (${reps}x1min)`,
    description: `Warmup
- 15m Z1-Z2 HR

Intervals ${reps}x
- 1m Z5 HR
- 2m Z1 HR recovery

Cooldown
- 10m Z1-Z2 HR

Speed intervals: Zone 4-5, counts toward 20% high-intensity.
Recovery should be truly easy (Zone 1).`
  };
}

// ============================================================================
// METHODOLOGY EXPORT
// ============================================================================

export const polarizedMethodology = {
  id: "polarized",
  name: "80/20 Polarized",
  intensityMode: "hr" as const,
  zones: POLARIZED_ZONES,
  workoutBuilders: {
    foundation: polarizedFoundation,
    tempo: polarizedTempo,
    speed_intervals: polarizedSpeedIntervals,
  },
  // TODO: Implement base week templates with 80/20 tracking
};
