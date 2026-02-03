/**
 * SWAP Base Building Methodology
 * 
 * 12-week intermediate/advanced base building plan
 * From SWAP Running - builds aerobic foundation before ultra-specific training
 * 
 * Key characteristics:
 * - Ultra-focused with trail/vert emphasis
 * - Hills fast and strides throughout
 * - M-effort (marathon effort) progressions
 * - Flexible mileage ranges based on approach
 * - TrailRun activity type for trail workouts
 * 
 * See /knowledge/methodologies/plans/SWAP-BASE-12.md for full documentation.
 */

import type { PlanParams, DistanceUnit, DayWorkout, WorkoutType, TrainingPhase, GeneratedPlan } from "../types";
import { addDays, round1, stableHash } from "../utils";
import { addStrengthToWeek } from "./strength";

// ============================================================================
// SWAP INTENSITY ZONES (% Max HR)
// ============================================================================

export const SWAP_ZONES = {
  easy: { name: "Easy", pctMax: "60-70%", intervalsFormat: "60-70% HR" },
  aerobic: { name: "Aerobic", pctMax: "70-80%", intervalsFormat: "70-80% HR" },
  mEffort: { name: "M-Effort", pctMax: "75-85%", intervalsFormat: "75-85% HR" },
  halfMarathon: { name: "Half Marathon", pctMax: "80-88%", intervalsFormat: "80-88% HR" },
  fiftyK: { name: "50K Effort", pctMax: "78-85%", intervalsFormat: "78-85% HR" },
  hillsFast: { name: "Hills Fast", pctMax: "85-92%", intervalsFormat: "85-92% HR" },
  tenK: { name: "10K Effort", pctMax: "88-95%", intervalsFormat: "88-95% HR" },
} as const;

// ============================================================================
// MILEAGE TARGETS BY APPROACH
// Conservative, Moderate, Aggressive
// ============================================================================

interface MileageTarget {
  week: number;
  conservative: number;
  moderate: number;
  aggressive: number;
}

// Weekly mileage targets based on SWAP-BASE-12.md
const MILEAGE_TARGETS: MileageTarget[] = [
  { week: 1, conservative: 48, moderate: 55, aggressive: 65 },
  { week: 2, conservative: 44, moderate: 52, aggressive: 62 },
  { week: 3, conservative: 49, moderate: 58, aggressive: 68 },
  { week: 4, conservative: 45, moderate: 53, aggressive: 63 },
  { week: 5, conservative: 56, moderate: 65, aggressive: 75 },
  { week: 6, conservative: 46, moderate: 55, aggressive: 65 },
  { week: 7, conservative: 47, moderate: 55, aggressive: 65 },
  { week: 8, conservative: 48, moderate: 57, aggressive: 67 },
  { week: 9, conservative: 54, moderate: 63, aggressive: 73 },
  { week: 10, conservative: 48, moderate: 57, aggressive: 67 },
  { week: 11, conservative: 55, moderate: 65, aggressive: 75 },
  { week: 12, conservative: 52, moderate: 62, aggressive: 72 },
];

// ============================================================================
// VERT TARGETS BY WEEK (Progressive buildup)
// ============================================================================

interface VertTarget {
  week: number;
  minFt: number;
  maxFt: number;
  longRunFt: number;
}

const VERT_TARGETS: VertTarget[] = [
  { week: 1, minFt: 800, maxFt: 1200, longRunFt: 500 },
  { week: 2, minFt: 1000, maxFt: 1500, longRunFt: 700 },
  { week: 3, minFt: 1200, maxFt: 1800, longRunFt: 900 },
  { week: 4, minFt: 1000, maxFt: 1500, longRunFt: 700 },
  { week: 5, minFt: 1500, maxFt: 2000, longRunFt: 1000 },
  { week: 6, minFt: 1200, maxFt: 1800, longRunFt: 800 },
  { week: 7, minFt: 1800, maxFt: 2500, longRunFt: 1200 },
  { week: 8, minFt: 1500, maxFt: 2000, longRunFt: 1000 },
  { week: 9, minFt: 2000, maxFt: 2800, longRunFt: 1500 },
  { week: 10, minFt: 2200, maxFt: 3000, longRunFt: 1800 },
  { week: 11, minFt: 2000, maxFt: 2800, longRunFt: 1500 },
  { week: 12, minFt: 2500, maxFt: 3500, longRunFt: 2000 },
];

// ============================================================================
// WORKOUT DESCRIPTION BUILDERS
// ============================================================================

function formatDistance(dist: number, unit: DistanceUnit): string {
  return `${round1(dist)}${unit}`;
}

function buildEasyRun(miles: number, unit: DistanceUnit, withHills?: { reps: number; duration: string }): string {
  let desc = `Run
- ${formatDistance(miles, unit)} ${SWAP_ZONES.easy.intervalsFormat}`;

  if (withHills) {
    desc = `Run
- ${formatDistance(miles - 0.5, unit)} ${SWAP_ZONES.aerobic.intervalsFormat}

Hills Fast ${withHills.reps}x
- ${withHills.duration} ${SWAP_ZONES.hillsFast.intervalsFormat}
- 2m ${SWAP_ZONES.easy.intervalsFormat} recovery

Cooldown
- 0.5${unit} ${SWAP_ZONES.easy.intervalsFormat}`;
  }

  return desc;
}

function buildEasyWithStrides(miles: number, unit: DistanceUnit, strides: { reps: number; duration: string }): string {
  return `Run
- ${formatDistance(miles - 0.5, unit)} ${SWAP_ZONES.aerobic.intervalsFormat}

Strides ${strides.reps}x
- ${strides.duration} ${SWAP_ZONES.hillsFast.intervalsFormat}
- 2m ${SWAP_ZONES.easy.intervalsFormat} recovery

Cooldown
- 0.5${unit} ${SWAP_ZONES.easy.intervalsFormat}`;
}

function buildHillIntervals(warmupMiles: number, reps: number, workDuration: string, unit: DistanceUnit, effort: string = "mod/hard"): string {
  const zone = effort === "mod/hard" ? SWAP_ZONES.halfMarathon.intervalsFormat : SWAP_ZONES.hillsFast.intervalsFormat;
  return `Warmup
- ${formatDistance(warmupMiles, unit)} ${SWAP_ZONES.easy.intervalsFormat}

Hill Repeats ${reps}x
- ${workDuration} ${zone}
- 2m ${SWAP_ZONES.easy.intervalsFormat} recovery

Cooldown
- ${formatDistance(warmupMiles, unit)} ${SWAP_ZONES.easy.intervalsFormat}`;
}

function buildIntervalSession(warmupMiles: number, reps: number, workDuration: string, restDuration: string, effort: string, unit: DistanceUnit): string {
  let zone: string = SWAP_ZONES.halfMarathon.intervalsFormat;
  if (effort.includes("10k")) zone = SWAP_ZONES.tenK.intervalsFormat;
  if (effort.includes("50k")) zone = SWAP_ZONES.fiftyK.intervalsFormat;
  if (effort.includes("M-effort")) zone = SWAP_ZONES.mEffort.intervalsFormat;
  
  return `Warmup
- ${formatDistance(warmupMiles, unit)} ${SWAP_ZONES.easy.intervalsFormat}

Intervals ${reps}x
- ${workDuration} ${zone}
- ${restDuration} ${SWAP_ZONES.easy.intervalsFormat} float recovery

Cooldown
- ${formatDistance(warmupMiles, unit)} ${SWAP_ZONES.easy.intervalsFormat}`;
}

function buildLongRun(miles: number, unit: DistanceUnit, mEffortMinutes?: number, progressNote?: string, vertFt?: number): string {
  let desc = `TrailRun
- ${formatDistance(miles, unit)} ${SWAP_ZONES.aerobic.intervalsFormat}`;

  if (mEffortMinutes) {
    const warmupMiles = round1(miles * 0.3);
    const cooldownMiles = round1(miles * 0.2);
    const mainMiles = round1(miles - warmupMiles - cooldownMiles);
    
    desc = `TrailRun
- ${formatDistance(warmupMiles, unit)} ${SWAP_ZONES.easy.intervalsFormat}
- ${mEffortMinutes}m ${SWAP_ZONES.mEffort.intervalsFormat}
- ${formatDistance(cooldownMiles, unit)} ${SWAP_ZONES.easy.intervalsFormat}`;
  }

  desc += "\n\nNotes";
  
  if (vertFt) {
    desc += `\n- Target Vert: ${vertFt}-${Math.round(vertFt * 1.3)} ft`;
  }
  
  if (progressNote) {
    desc += `\n- ${progressNote}`;
  }
  
  desc += "\n- Walk steep downhills — protect those shins!";
  
  return desc;
}

// ============================================================================
// SWAP WEEK TEMPLATES
// Each week has specific workouts based on the methodology
// ============================================================================

interface SwapDayTemplate {
  dayIndex: number; // 0=Mon, 6=Sun
  type: "rest" | "easy" | "easy_hills" | "easy_strides" | "hills" | "intervals" | "long" | "easy_long";
  milesPercent: number; // Percentage of weekly total
  details?: {
    hillReps?: number;
    hillDuration?: string;
    strideReps?: number;
    strideDuration?: string;
    intervalReps?: number;
    intervalWork?: string;
    intervalRest?: string;
    intervalEffort?: string;
    mEffortMin?: number;
    progressNote?: string;
    isTrail?: boolean;
  };
}

// Standard SWAP week template
function getSwapWeekTemplate(weekNum: number): SwapDayTemplate[] {
  // Monday is always rest
  const template: SwapDayTemplate[] = [
    { dayIndex: 0, type: "rest", milesPercent: 0 },
  ];
  
  // Week-specific variations
  const isRecoveryWeek = weekNum === 4 || weekNum === 6 || weekNum === 8;
  const isHardWeek = weekNum === 5 || weekNum === 9 || weekNum === 11;
  
  // Tuesday: Easy + Hills or Strides
  if (weekNum % 2 === 1) {
    template.push({
      dayIndex: 1,
      type: "easy_hills",
      milesPercent: 0.14,
      details: { hillReps: 6, hillDuration: "30s" },
    });
  } else {
    template.push({
      dayIndex: 1,
      type: "easy_strides",
      milesPercent: 0.14,
      details: { strideReps: 6, strideDuration: "20s" },
    });
  }
  
  // Wednesday: Quality day (intervals, hills, or easy progressive)
  if (weekNum === 2) {
    template.push({
      dayIndex: 2,
      type: "hills",
      milesPercent: 0.12,
      details: { intervalReps: 8, intervalWork: "90s", intervalEffort: "mod/hard" },
    });
  } else if (weekNum === 3 || weekNum === 7) {
    template.push({
      dayIndex: 2,
      type: "intervals",
      milesPercent: 0.14,
      details: { intervalReps: 16, intervalWork: "1m", intervalRest: "1m", intervalEffort: "10k effort" },
    });
  } else if (weekNum === 6) {
    template.push({
      dayIndex: 2,
      type: "intervals",
      milesPercent: 0.14,
      details: { intervalReps: 5, intervalWork: "5m", intervalRest: "3m", intervalEffort: "half marathon" },
    });
  } else if (weekNum === 10) {
    template.push({
      dayIndex: 2,
      type: "intervals",
      milesPercent: 0.14,
      details: { intervalReps: 6, intervalWork: "3m", intervalRest: "3m", intervalEffort: "50k effort" },
    });
  } else if (weekNum === 12) {
    template.push({
      dayIndex: 2,
      type: "intervals",
      milesPercent: 0.14,
      details: { intervalReps: 8, intervalWork: "1m", intervalRest: "1m", intervalEffort: "10k effort" },
    });
  } else {
    // Easy progressive day
    template.push({
      dayIndex: 2,
      type: "easy",
      milesPercent: 0.13,
      details: { progressNote: "Pick up to Zone 2/3 after 20-30min" },
    });
  }
  
  // Thursday: Easy + optional strides
  if (weekNum % 3 === 0) {
    template.push({
      dayIndex: 3,
      type: "easy_strides",
      milesPercent: 0.14,
      details: { strideReps: 5, strideDuration: "30s" },
    });
  } else {
    template.push({
      dayIndex: 3,
      type: "easy",
      milesPercent: 0.14,
    });
  }
  
  // Friday: Easy or rest/cross-train
  if (isRecoveryWeek) {
    template.push({
      dayIndex: 4,
      type: "easy_strides",
      milesPercent: 0.10,
      details: { strideReps: 5, strideDuration: "20s" },
    });
  } else {
    template.push({
      dayIndex: 4,
      type: "easy",
      milesPercent: 0.10,
    });
  }
  
  // Saturday: Long run (often with M-effort or progression)
  const satDetails: SwapDayTemplate["details"] = { isTrail: true };
  if (weekNum === 4 || weekNum === 8) {
    satDetails.mEffortMin = 30;
  } else if (weekNum === 7) {
    satDetails.progressNote = "Start easy, settle into M-effort";
  } else if (weekNum === 10) {
    satDetails.mEffortMin = 60;
    satDetails.progressNote = "Aerobic power building";
  } else if (isHardWeek) {
    satDetails.progressNote = "Can progress effort on uphills";
  } else {
    satDetails.progressNote = "Pure aerobic base run";
  }
  template.push({
    dayIndex: 5,
    type: "long",
    milesPercent: 0.25,
    details: satDetails,
  });
  
  // Sunday: Easy long or easy + hills
  if (weekNum % 2 === 0) {
    template.push({
      dayIndex: 6,
      type: "easy_hills",
      milesPercent: 0.18,
      details: { hillReps: 6, hillDuration: "30s", isTrail: true },
    });
  } else {
    template.push({
      dayIndex: 6,
      type: "easy_long",
      milesPercent: 0.18,
      details: { progressNote: "Can progress in 2nd half", isTrail: true },
    });
  }
  
  return template;
}

// ============================================================================
// MAIN SWAP BASE BUILDING GENERATOR
// ============================================================================

export function generateSwapBasePlan(params: PlanParams): GeneratedPlan {
  const { startDate, distanceUnit, aggressiveness = "moderate" } = params;
  
  const weeks: {
    weekIndex: number;
    weekStartDate: string;
    targetDistance: number;
    phase: TrainingPhase;
    days: DayWorkout[];
  }[] = [];
  
  for (let weekNum = 1; weekNum <= 12; weekNum++) {
    const weekIdx = weekNum - 1;
    const weekStartDate = addDays(startDate, weekIdx * 7);
    
    // Get weekly mileage target
    const mileageTarget = MILEAGE_TARGETS[weekIdx];
    const weeklyMiles = mileageTarget[aggressiveness as keyof typeof mileageTarget] as number;
    
    // Get vert target
    const vertTarget = VERT_TARGETS[weekIdx];
    
    // Determine phase
    let phase: TrainingPhase;
    if (weekNum <= 4) phase = "base";
    else if (weekNum <= 8) phase = "build";
    else phase = "peak";
    
    const template = getSwapWeekTemplate(weekNum);
    const days: DayWorkout[] = [];
    
    for (const day of template) {
      const date = addDays(weekStartDate, day.dayIndex);
      const miles = round1(weeklyMiles * day.milesPercent);
      
      let name: string;
      let description: string;
      let workoutType: WorkoutType;
      let activityType: string = "Run";
      
      switch (day.type) {
        case "rest":
          name = "Rest";
          description = "Complete rest or light cross-training.";
          workoutType = "rest";
          break;
          
        case "easy":
          name = `Easy Run (${formatDistance(miles, distanceUnit)})`;
          description = buildEasyRun(miles, distanceUnit);
          if (day.details?.progressNote) {
            description += `\n\nNotes\n- ${day.details.progressNote}`;
          }
          workoutType = "general_aerobic";
          break;
          
        case "easy_hills":
          name = `Easy + Hills Fast (${formatDistance(miles, distanceUnit)})`;
          description = buildEasyRun(miles, distanceUnit, {
            reps: day.details?.hillReps || 6,
            duration: day.details?.hillDuration || "30s",
          });
          workoutType = "hill_strength";
          if (day.details?.isTrail) activityType = "TrailRun";
          break;
          
        case "easy_strides":
          name = `Easy + Strides (${formatDistance(miles, distanceUnit)})`;
          description = buildEasyWithStrides(miles, distanceUnit, {
            reps: day.details?.strideReps || 5,
            duration: day.details?.strideDuration || "20s",
          });
          workoutType = "speed";
          break;
          
        case "hills":
          name = `Hill Repeats (${formatDistance(miles, distanceUnit)})`;
          description = buildHillIntervals(
            2,
            day.details?.intervalReps || 8,
            day.details?.intervalWork || "90s",
            distanceUnit,
            day.details?.intervalEffort || "mod/hard"
          );
          workoutType = "hill_strength";
          break;
          
        case "intervals":
          name = `Intervals (${day.details?.intervalReps}x${day.details?.intervalWork})`;
          description = buildIntervalSession(
            2,
            day.details?.intervalReps || 6,
            day.details?.intervalWork || "3m",
            day.details?.intervalRest || "3m",
            day.details?.intervalEffort || "M-effort",
            distanceUnit
          );
          workoutType = "speed";
          break;
          
        case "long":
          name = `Long Trail Run (${formatDistance(miles, distanceUnit)})`;
          description = buildLongRun(
            miles,
            distanceUnit,
            day.details?.mEffortMin,
            day.details?.progressNote,
            vertTarget.longRunFt
          );
          workoutType = "trail_long_run";
          activityType = "TrailRun";
          break;
          
        case "easy_long":
          name = `Easy Long Run (${formatDistance(miles, distanceUnit)})`;
          description = buildLongRun(
            miles,
            distanceUnit,
            undefined,
            day.details?.progressNote,
            round1(vertTarget.longRunFt * 0.7)
          );
          workoutType = "endurance";
          activityType = day.details?.isTrail ? "TrailRun" : "Run";
          break;
          
        default:
          name = `Easy Run (${formatDistance(miles, distanceUnit)})`;
          description = buildEasyRun(miles, distanceUnit);
          workoutType = "general_aerobic";
      }
      
      days.push({
        date,
        name,
        description,
        workoutType,
        distance: day.type === "rest" ? 0 : miles,
      });
    }
    
    // Add strength training if requested
    let finalDays = days;
    if (params.includeStrength) {
      finalDays = addStrengthToWeek(days, params.strengthDaysPerWeek || 1, phase);
    }
    
    weeks.push({
      weekIndex: weekNum,
      weekStartDate,
      targetDistance: weeklyMiles,
      phase,
      days: finalDays,
    });
  }
  
  // Add celebration note to the final workout (don't replace it!)
  const lastWeek = weeks[weeks.length - 1];
  if (lastWeek) {
    const lastDay = lastWeek.days[lastWeek.days.length - 1];
    // Keep the workout but add a celebration note
    lastDay.name = `${lastDay.name} 🎉 SWAP BASE COMPLETE`;
    lastDay.description = `${lastDay.description}

---

🎉 SWAP BASE BUILDING COMPLETE!

You've built a strong aerobic and trail foundation.

Ready for:
- SWAP 50-Mile Ultra Training
- Or another race-specific block

Take 3-5 easy days, then start your next phase!`;
    // Keep the original workoutType and distance!
  }
  
  return {
    id: stableHash(params),
    params,
    weeks,
  };
}

export const swapBaseMethodology = {
  id: "swap_base",
  name: "SWAP Base Building",
  intensityMode: "hr" as const,
  zones: SWAP_ZONES,
  generatePlan: generateSwapBasePlan,
};
