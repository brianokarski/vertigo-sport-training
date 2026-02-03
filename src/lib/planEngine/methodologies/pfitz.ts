/**
 * Pfitzinger Methodology
 * 
 * Based on Pete Pfitzinger's "Faster Road Racing" and "Advanced Marathoning"
 * 
 * Key characteristics:
 * - Heart rate based intensity (% of Max HR)
 * - 5 distinct zones: Recovery, General Aerobic, Endurance, Lactate Threshold, VO2max
 * - GA and Endurance are DIFFERENT (70-81% vs 74-84%)
 * - LT runs include warmup/cooldown in TOTAL distance
 * - Strides are INSIDE total mileage
 * 
 * See /knowledge/methodologies/PFITZ.md for full documentation.
 */

import type { PlanParams, DistanceUnit } from "../types";
import type { WorkoutBuildParams, WorkoutOutput } from "./index";

// ============================================================================
// PFITZ ZONE DEFINITIONS (% Max HR)
// ============================================================================

export const PFITZ_ZONES = {
  recovery: { name: "Recovery", pctMax: "<76%", intervalsFormat: "Z1 HR" },
  generalAerobic: { name: "General Aerobic", pctMax: "70-81%", intervalsFormat: "70-81% HR" },
  endurance: { name: "Endurance", pctMax: "74-84%", intervalsFormat: "74-84% HR" },
  lactateThreshold: { name: "Lactate Threshold", pctMax: "80-91%", intervalsFormat: "Z4 HR" },
  vo2max: { name: "VO2max", pctMax: "94-98%", intervalsFormat: "Z5 HR" },
} as const;

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function formatDistance(dist: number, unit: DistanceUnit): string {
  const rounded = Math.round(dist * 10) / 10;
  return `${rounded}${unit}`;
}

// ============================================================================
// WORKOUT BUILDERS
// ============================================================================

/**
 * Recovery Run - Very easy, <76% max HR
 */
export function pfitzRecovery(params: WorkoutBuildParams): WorkoutOutput {
  const { planParams, distance = 4 } = params;
  const unit = planParams.distanceUnit;
  const dist = formatDistance(distance, unit);
  
  return {
    name: `Recovery Run (${dist})`,
    description: `Run
- ${dist} Z1 HR

Recovery: Very easy, <76% maxHR. Should feel effortless.`
  };
}

/**
 * General Aerobic (GA) - Conversational, 70-81% max HR
 * Most common run type in Pfitz plans
 */
export function pfitzGeneralAerobic(params: WorkoutBuildParams): WorkoutOutput {
  const { planParams, distance = 6, notes } = params;
  const unit = planParams.distanceUnit;
  const dist = formatDistance(distance, unit);
  
  let description = `Run
- ${dist} 70-81% HR`;
  
  if (notes?.length) {
    description += `\n\n${notes.join("\n")}`;
  }
  
  return {
    name: `General Aerobic (${dist})`,
    description
  };
}

/**
 * Endurance Run - Slightly harder than GA, 74-84% max HR
 * Used for long runs
 */
export function pfitzEndurance(params: WorkoutBuildParams): WorkoutOutput {
  const { planParams, distance = 10, isTrail = false, notes } = params;
  const unit = planParams.distanceUnit;
  const dist = formatDistance(distance, unit);
  
  const runType = isTrail ? "Trail Run" : "Endurance Run";
  
  let description = `Run
- ${dist} 74-84% HR`;
  
  const allNotes = notes || [];
  if (isTrail) {
    allNotes.push("Hike steep climbs as needed");
  }
  
  if (allNotes.length) {
    description += `\n\n${allNotes.join("\n")}`;
  }
  
  return {
    name: `${runType} (${dist})`,
    description
  };
}

/**
 * GA + Strides - Strides are INSIDE total mileage
 * 
 * Example: 7mi GA + 8x100m strides means:
 * - 6mi GA
 * - 8x0.1mi strides with recovery
 * - 0.5mi cooldown
 * - Total: ~7mi
 */
export function pfitzGAWithStrides(params: WorkoutBuildParams): WorkoutOutput {
  const { planParams, distance = 7, numStrides = 8 } = params;
  const unit = planParams.distanceUnit;
  const totalDist = formatDistance(distance, unit);
  
  // Calculate component distances (strides are INSIDE total)
  const strideDistance = 0.1; // ~100m
  const cooldownDist = 0.5;
  const mainDist = distance - (numStrides * strideDistance * 0.3) - cooldownDist; // Rough estimate
  
  return {
    name: `GA + Strides (${totalDist})`,
    description: `Run
- ${formatDistance(mainDist, unit)} 70-81% HR

Strides ${numStrides}x
- ${strideDistance}${unit} Z4 HR
- 60s Z1 HR recovery

Cooldown
- ${cooldownDist}${unit} 70-81% HR

Strides: Fast but controlled, good form. Total distance: ${totalDist}`
  };
}

/**
 * Lactate Threshold (LT/Tempo) Run
 * 
 * Total distance INCLUDES warmup + tempo + cooldown
 * Tempo portion specified in minutes, distance calculated from athlete's threshold pace
 * 
 * Example: 7mi LT w/20min tempo at 6:45/mi pace:
 * - 2mi warmup
 * - 3mi tempo (20min @ 6:45)
 * - 2mi cooldown
 * - Total: 7mi
 */
export function pfitzLactateThreshold(params: WorkoutBuildParams): WorkoutOutput {
  const { planParams, distance = 7, tempoMinutes = 20, duration } = params;
  const unit = planParams.distanceUnit;
  const totalDist = formatDistance(distance, unit);
  
  // Use tempoMinutes or duration
  const tempoMin = tempoMinutes || duration || 20;
  
  // Standard warmup/cooldown structure
  const warmupDist = 2;
  
  // Estimate tempo distance based on typical threshold pace
  // For now, use a rough estimate. In production, use athlete's actual threshold pace
  // At ~7:00/mi pace: 20min = ~2.9mi, 22min = ~3.1mi, 24min = ~3.4mi
  const estimatedTempoPace = 7.0; // minutes per mile (conservative estimate)
  const tempoDist = Math.round((tempoMin / estimatedTempoPace) * 10) / 10;
  
  // Cooldown is remainder
  const cooldownDist = Math.max(1, distance - warmupDist - tempoDist);
  
  return {
    name: `Lactate Threshold (${totalDist} w/${tempoMin}min)`,
    description: `Warmup
- ${warmupDist}${unit} Z1 HR

Tempo 1x
- ${tempoDist}${unit} Z4 HR

Cooldown
- ${formatDistance(cooldownDist, unit)} Z1 HR

LT: ${tempoMin}min tempo within ${totalDist} total.
Tempo pace: "Comfortably hard", 80-91% maxHR.`
  };
}

/**
 * VO2max Intervals
 */
export function pfitzVO2maxIntervals(params: WorkoutBuildParams): WorkoutOutput {
  const { planParams, reps = 5, workMinutes = 3, restMinutes = 2 } = params;
  const unit = planParams.distanceUnit;
  
  const warmupDist = 2;
  const cooldownDist = 1;
  
  return {
    name: `VO2max Intervals (${reps}x${workMinutes}min)`,
    description: `Warmup
- ${warmupDist}${unit} Z2 HR

Intervals ${reps}x
- ${workMinutes}m Z5 HR
- ${restMinutes}m Z1 HR recovery

Cooldown
- ${cooldownDist}${unit} Z2 HR

VO2max: 94-98% maxHR, 3K-5K race effort.`
  };
}

/**
 * Long Run (Endurance) - For Sunday long runs
 */
export function pfitzLongRun(params: WorkoutBuildParams): WorkoutOutput {
  const { planParams, distance = 14, isTrail = false } = params;
  const unit = planParams.distanceUnit;
  const dist = formatDistance(distance, unit);
  
  const runType = isTrail ? "Long Trail Run" : "Long Run";
  
  return {
    name: `${runType} (${dist})`,
    description: `Run
- ${dist} 74-84% HR

Long run: Endurance pace, 74-84% maxHR.
${isTrail ? "Hike climbs as needed. Practice fueling." : "Keep it conversational. Practice race-day fueling."}`
  };
}

// ============================================================================
// PFITZ BASE BUILDING WEEK TEMPLATES
// ============================================================================

/**
 * Get the standard Pfitz base building week structure
 * Returns workout types for each day (Mon=0 through Sun=6)
 * null = rest day
 */
export function getPfitzBaseWeekTemplate(weekNum: number, totalWeeks: number): (string | null)[] {
  // Standard pattern: Mon rest, Tue-Sat runs, Sun long run
  // Week 1-3: GA and Endurance only
  // Week 4+: Add strides
  // Week 5+: Add LT runs
  
  const hasStrides = weekNum >= 4;
  const hasLT = weekNum >= 5;
  
  // Alternate strides and LT on Saturdays
  const saturdayWorkout = !hasStrides ? "general_aerobic" 
    : hasLT && weekNum % 2 === 1 ? "lactate_threshold"
    : "ga_strides";
  
  return [
    null,                   // Monday: Rest
    "general_aerobic",      // Tuesday: GA
    "general_aerobic",      // Wednesday: GA (shorter)
    "endurance",            // Thursday: Endurance
    weekNum >= 4 ? "recovery" : null, // Friday: Recovery (added week 4+)
    saturdayWorkout,        // Saturday: GA, Strides, or LT
    "long_run",             // Sunday: Long Run
  ];
}

// ============================================================================
// METHODOLOGY EXPORT
// ============================================================================

export const pfitzMethodology = {
  id: "pfitz",
  name: "Pfitzinger",
  intensityMode: "hr" as const,
  zones: PFITZ_ZONES,
  workoutBuilders: {
    recovery: pfitzRecovery,
    general_aerobic: pfitzGeneralAerobic,
    endurance: pfitzEndurance,
    ga_strides: pfitzGAWithStrides,
    lactate_threshold: pfitzLactateThreshold,
    vo2max: pfitzVO2maxIntervals,
    long_run: pfitzLongRun,
  },
  getBaseWeekTemplate: getPfitzBaseWeekTemplate,
};
