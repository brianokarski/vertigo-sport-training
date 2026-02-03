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
 * - Strides are INSIDE total mileage (100m = 0.1mi)
 * 
 * See /knowledge/methodologies/PFITZ.md for full documentation.
 * See /knowledge/methodologies/plans/PFITZ-BASE-60.md for exact plan structure.
 */

import type { PlanParams, DistanceUnit, DayWorkout, WorkoutType, TrainingPhase, GeneratedPlan } from "../types";
import { addDays, round1, stableHash } from "../utils";
import { addStrengthToWeek } from "./strength";

// ============================================================================
// PFITZ ZONE DEFINITIONS (% Max HR)
// Uses exact Pfitz percentages for Intervals.icu compatibility
// ============================================================================

export const PFITZ_ZONES = {
  recovery: { name: "Recovery", pctMax: "70-76%", intervalsFormat: "70-76% HR" },
  generalAerobic: { name: "General Aerobic", pctMax: "70-81%", intervalsFormat: "70-81% HR" },
  endurance: { name: "Endurance", pctMax: "74-84%", intervalsFormat: "74-84% HR" },
  lactateThreshold: { name: "Lactate Threshold", pctMax: "80-91%", intervalsFormat: "80-91% HR" },
  vo2max: { name: "VO2max", pctMax: "94-98%", intervalsFormat: "94-98% HR" },
} as const;

// ============================================================================
// PFITZ 60MPW BASE BUILDING PLAN STRUCTURE
// From /knowledge/methodologies/plans/PFITZ-BASE-60.md
// ============================================================================

interface PfitzWeekTemplate {
  week: number;
  mon: null; // Always rest
  tue: { type: "ga"; miles: number };
  wed: { type: "ga"; miles: number };
  thu: { type: "end"; miles: number };
  fri: { type: "rest" | "rec"; miles: number } | null;
  sat: { type: "ga" | "ga_strides" | "lt"; miles: number; strides?: number; tempoMin?: number };
  sun: { type: "end"; miles: number };
  total: number;
}

// Exact Pfitz 60mpw plan structure
const PFITZ_60_TEMPLATE: PfitzWeekTemplate[] = [
  { week: 1, mon: null, tue: { type: "ga", miles: 8 }, wed: { type: "ga", miles: 4 }, thu: { type: "end", miles: 9 }, fri: null, sat: { type: "ga", miles: 6 }, sun: { type: "end", miles: 11 }, total: 38 },
  { week: 2, mon: null, tue: { type: "ga", miles: 8 }, wed: { type: "ga", miles: 4 }, thu: { type: "end", miles: 10 }, fri: null, sat: { type: "ga", miles: 7 }, sun: { type: "end", miles: 12 }, total: 41 },
  { week: 3, mon: null, tue: { type: "ga", miles: 8 }, wed: { type: "ga", miles: 4 }, thu: { type: "end", miles: 10 }, fri: null, sat: { type: "ga", miles: 7 }, sun: { type: "end", miles: 12 }, total: 41 },
  { week: 4, mon: null, tue: { type: "ga", miles: 8 }, wed: { type: "ga", miles: 4 }, thu: { type: "end", miles: 10 }, fri: { type: "rec", miles: 4 }, sat: { type: "ga_strides", miles: 7, strides: 8 }, sun: { type: "end", miles: 13 }, total: 46 },
  { week: 5, mon: null, tue: { type: "ga", miles: 9 }, wed: { type: "ga", miles: 5 }, thu: { type: "end", miles: 11 }, fri: { type: "rec", miles: 4 }, sat: { type: "lt", miles: 7, tempoMin: 20 }, sun: { type: "end", miles: 13 }, total: 49 },
  { week: 6, mon: null, tue: { type: "ga", miles: 9 }, wed: { type: "ga", miles: 5 }, thu: { type: "end", miles: 11 }, fri: { type: "rec", miles: 4 }, sat: { type: "ga_strides", miles: 7, strides: 8 }, sun: { type: "end", miles: 13 }, total: 49 },
  { week: 7, mon: null, tue: { type: "ga", miles: 10 }, wed: { type: "ga", miles: 5 }, thu: { type: "end", miles: 12 }, fri: { type: "rec", miles: 4 }, sat: { type: "lt", miles: 8, tempoMin: 22 }, sun: { type: "end", miles: 14 }, total: 53 },
  { week: 8, mon: null, tue: { type: "ga", miles: 10 }, wed: { type: "ga", miles: 6 }, thu: { type: "end", miles: 12 }, fri: { type: "rec", miles: 5 }, sat: { type: "ga_strides", miles: 9, strides: 10 }, sun: { type: "end", miles: 14 }, total: 56 },
  { week: 9, mon: null, tue: { type: "ga", miles: 10 }, wed: { type: "ga", miles: 6 }, thu: { type: "end", miles: 12 }, fri: { type: "rec", miles: 5 }, sat: { type: "lt", miles: 9, tempoMin: 24 }, sun: { type: "end", miles: 14 }, total: 56 },
  { week: 10, mon: null, tue: { type: "ga", miles: 11 }, wed: { type: "ga", miles: 7 }, thu: { type: "end", miles: 12 }, fri: { type: "rec", miles: 6 }, sat: { type: "ga_strides", miles: 10, strides: 10 }, sun: { type: "end", miles: 14 }, total: 60 },
];

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function formatDistance(dist: number, unit: DistanceUnit): string {
  const rounded = Math.round(dist * 10) / 10;
  return `${rounded}${unit}`;
}

function scaleDistance(baseMiles: number, scaleFactor: number): number {
  return round1(baseMiles * scaleFactor);
}

// ============================================================================
// WORKOUT DESCRIPTION BUILDERS (Intervals.icu format with % HR)
// ============================================================================

/**
 * Recovery Run - Very easy, 70-76% max HR
 */
function buildRecoveryDescription(miles: number, unit: DistanceUnit): string {
  return `Run
- ${formatDistance(miles, unit)} ${PFITZ_ZONES.recovery.intervalsFormat}`;
}

/**
 * General Aerobic (GA) - Conversational, 70-81% max HR
 */
function buildGADescription(miles: number, unit: DistanceUnit): string {
  return `Run
- ${formatDistance(miles, unit)} ${PFITZ_ZONES.generalAerobic.intervalsFormat}`;
}

/**
 * Endurance Run - Long run pace, 74-84% max HR
 */
function buildEnduranceDescription(miles: number, unit: DistanceUnit): string {
  return `Run
- ${formatDistance(miles, unit)} ${PFITZ_ZONES.endurance.intervalsFormat}`;
}

/**
 * GA + Strides - GA run with strides embedded
 * Strides are 0.1mi (100m) at LT effort (80-91% HR) with 60s recovery
 * Strides are INCLUDED in total mileage
 */
function buildGAStridesDescription(totalMiles: number, numStrides: number, unit: DistanceUnit): string {
  // Strides: 0.1mi each, with 60s jog recovery between
  const strideMiles = numStrides * 0.1;
  const cooldownMiles = 0.5;
  const mainMiles = round1(totalMiles - strideMiles - cooldownMiles);
  
  return `Run
- ${formatDistance(mainMiles, unit)} ${PFITZ_ZONES.generalAerobic.intervalsFormat}

Strides ${numStrides}x
- 0.1${unit} ${PFITZ_ZONES.lactateThreshold.intervalsFormat}
- 60s ${PFITZ_ZONES.recovery.intervalsFormat} recovery

Cooldown
- ${formatDistance(cooldownMiles, unit)} ${PFITZ_ZONES.generalAerobic.intervalsFormat}`;
}

/**
 * Lactate Threshold (LT/Tempo) Run
 * Total distance INCLUDES warmup + tempo + cooldown
 * Tempo specified in minutes at LT effort (80-91% HR)
 */
function buildLTDescription(totalMiles: number, tempoMinutes: number, unit: DistanceUnit): string {
  const warmupMiles = 2;
  const cooldownMiles = round1(totalMiles - warmupMiles - 3); // Estimate ~3mi for tempo, adjust cooldown
  
  return `Warmup
- ${formatDistance(warmupMiles, unit)} ${PFITZ_ZONES.recovery.intervalsFormat}

Tempo 1x
- ${tempoMinutes}m ${PFITZ_ZONES.lactateThreshold.intervalsFormat}

Cooldown
- ${formatDistance(Math.max(1, cooldownMiles), unit)} ${PFITZ_ZONES.recovery.intervalsFormat}`;
}

// ============================================================================
// MAIN PFITZ BASE BUILDING GENERATOR
// ============================================================================

export interface PfitzBaseParams {
  startDate: string; // YYYY-MM-DD
  distanceUnit: DistanceUnit;
  peakMileage?: number; // Default 60, can scale to 30, 45, 90, etc.
}

/**
 * Generate Pfitz Base Building plan
 * 
 * @param params - Plan parameters
 * @returns Array of weeks with workouts
 */
export function generatePfitzBasePlan(params: PlanParams): GeneratedPlan {
  const { startDate, distanceUnit } = params;
  const peakMileage = params.peakWeeklyDistance || 60;
  
  // Calculate scale factor from 60mpw base
  const scaleFactor = peakMileage / 60;
  
  const weeks: {
    weekIndex: number;
    weekStartDate: string;
    targetDistance: number;
    phase: TrainingPhase;
    days: DayWorkout[];
  }[] = [];
  
  for (let i = 0; i < PFITZ_60_TEMPLATE.length; i++) {
    const template = PFITZ_60_TEMPLATE[i];
    const weekStartDate = addDays(startDate, i * 7);
    const days: DayWorkout[] = [];
    
    // Determine phase
    let phase: TrainingPhase;
    if (i < 3) phase = "base";
    else if (i < 7) phase = "build";
    else phase = "peak";
    
    // Monday - Rest
    days.push({
      date: addDays(weekStartDate, 0),
      name: "Rest or Cross Train",
      description: "Complete rest or light cross-training (cycling, swimming, yoga).",
      workoutType: "rest",
      distance: 0,
    });
    
    // Tuesday - GA
    const tueMiles = scaleDistance(template.tue.miles, scaleFactor);
    days.push({
      date: addDays(weekStartDate, 1),
      name: `General Aerobic (${formatDistance(tueMiles, distanceUnit)})`,
      description: buildGADescription(tueMiles, distanceUnit),
      workoutType: "general_aerobic",
      distance: tueMiles,
    });
    
    // Wednesday - GA (shorter)
    const wedMiles = scaleDistance(template.wed.miles, scaleFactor);
    days.push({
      date: addDays(weekStartDate, 2),
      name: `General Aerobic (${formatDistance(wedMiles, distanceUnit)})`,
      description: buildGADescription(wedMiles, distanceUnit),
      workoutType: "general_aerobic",
      distance: wedMiles,
    });
    
    // Thursday - Endurance
    const thuMiles = scaleDistance(template.thu.miles, scaleFactor);
    days.push({
      date: addDays(weekStartDate, 3),
      name: `Endurance (${formatDistance(thuMiles, distanceUnit)})`,
      description: buildEnduranceDescription(thuMiles, distanceUnit),
      workoutType: "endurance",
      distance: thuMiles,
    });
    
    // Friday - Rest (weeks 1-3) or Recovery (weeks 4+)
    if (template.fri === null) {
      days.push({
        date: addDays(weekStartDate, 4),
        name: "Rest or Cross Train",
        description: "Complete rest or light cross-training.",
        workoutType: "rest",
        distance: 0,
      });
    } else {
      const friMiles = scaleDistance(template.fri.miles, scaleFactor);
      days.push({
        date: addDays(weekStartDate, 4),
        name: `Recovery Run (${formatDistance(friMiles, distanceUnit)})`,
        description: buildRecoveryDescription(friMiles, distanceUnit),
        workoutType: "recovery",
        distance: friMiles,
      });
    }
    
    // Saturday - GA, GA+Strides, or LT
    const satMiles = scaleDistance(template.sat.miles, scaleFactor);
    if (template.sat.type === "ga") {
      days.push({
        date: addDays(weekStartDate, 5),
        name: `General Aerobic (${formatDistance(satMiles, distanceUnit)})`,
        description: buildGADescription(satMiles, distanceUnit),
        workoutType: "general_aerobic",
        distance: satMiles,
      });
    } else if (template.sat.type === "ga_strides") {
      const strides = template.sat.strides || 8;
      days.push({
        date: addDays(weekStartDate, 5),
        name: `GA + Strides (${formatDistance(satMiles, distanceUnit)})`,
        description: buildGAStridesDescription(satMiles, strides, distanceUnit),
        workoutType: "speed",
        distance: satMiles,
      });
    } else if (template.sat.type === "lt") {
      const tempoMin = template.sat.tempoMin || 20;
      days.push({
        date: addDays(weekStartDate, 5),
        name: `Lactate Threshold (${formatDistance(satMiles, distanceUnit)} w/${tempoMin}min)`,
        description: buildLTDescription(satMiles, tempoMin, distanceUnit),
        workoutType: "tempo",
        distance: satMiles,
      });
    }
    
    // Sunday - Endurance (Long Run)
    const sunMiles = scaleDistance(template.sun.miles, scaleFactor);
    days.push({
      date: addDays(weekStartDate, 6),
      name: `Long Run (${formatDistance(sunMiles, distanceUnit)})`,
      description: buildEnduranceDescription(sunMiles, distanceUnit),
      workoutType: "endurance",
      distance: sunMiles,
    });
    
    // Add strength training if requested
    let finalDays = days;
    if (params.includeStrength) {
      finalDays = addStrengthToWeek(days, params.strengthDaysPerWeek || 1, phase);
    }
    
    weeks.push({
      weekIndex: i + 1,
      weekStartDate,
      targetDistance: round1(template.total * scaleFactor),
      phase,
      days: finalDays,
    });
  }
  
  // Add celebration note to the final long run (don't replace it!)
  const lastWeek = weeks[weeks.length - 1];
  if (lastWeek) {
    const lastDay = lastWeek.days[lastWeek.days.length - 1];
    // Keep the workout but add a celebration note
    lastDay.name = `${lastDay.name} 🎉 BASE COMPLETE`;
    lastDay.description = `${lastDay.description}

---

🎉 BASE BUILDING COMPLETE!

Congratulations — you've built a strong aerobic foundation at ${round1(params.peakWeeklyDistance || 60)}mpw.

Next steps:
- Take a recovery week (50% volume)
- Then start your race-specific training
- You're ready for the next phase!`;
    // Keep the original workoutType and distance!
  }
  
  return {
    id: stableHash(params),
    params,
    weeks,
  };
}

// ============================================================================
// LEGACY EXPORTS (for backwards compatibility)
// ============================================================================

export function pfitzRecovery(params: { planParams: PlanParams; distance?: number }): { name: string; description: string } {
  const dist = params.distance || 4;
  const unit = params.planParams.distanceUnit;
  return {
    name: `Recovery Run (${formatDistance(dist, unit)})`,
    description: buildRecoveryDescription(dist, unit),
  };
}

export function pfitzGeneralAerobic(params: { planParams: PlanParams; distance?: number }): { name: string; description: string } {
  const dist = params.distance || 6;
  const unit = params.planParams.distanceUnit;
  return {
    name: `General Aerobic (${formatDistance(dist, unit)})`,
    description: buildGADescription(dist, unit),
  };
}

export function pfitzEndurance(params: { planParams: PlanParams; distance?: number }): { name: string; description: string } {
  const dist = params.distance || 10;
  const unit = params.planParams.distanceUnit;
  return {
    name: `Endurance Run (${formatDistance(dist, unit)})`,
    description: buildEnduranceDescription(dist, unit),
  };
}

export function pfitzGAWithStrides(params: { planParams: PlanParams; distance?: number; numStrides?: number }): { name: string; description: string } {
  const dist = params.distance || 7;
  const strides = params.numStrides || 8;
  const unit = params.planParams.distanceUnit;
  return {
    name: `GA + Strides (${formatDistance(dist, unit)})`,
    description: buildGAStridesDescription(dist, strides, unit),
  };
}

export function pfitzLactateThreshold(params: { planParams: PlanParams; distance?: number; tempoMinutes?: number }): { name: string; description: string } {
  const dist = params.distance || 7;
  const tempoMin = params.tempoMinutes || 20;
  const unit = params.planParams.distanceUnit;
  return {
    name: `Lactate Threshold (${formatDistance(dist, unit)} w/${tempoMin}min)`,
    description: buildLTDescription(dist, tempoMin, unit),
  };
}

export const pfitzMethodology = {
  id: "pfitz",
  name: "Pfitzinger",
  intensityMode: "hr" as const,
  zones: PFITZ_ZONES,
  generateBasePlan: generatePfitzBasePlan,
};
