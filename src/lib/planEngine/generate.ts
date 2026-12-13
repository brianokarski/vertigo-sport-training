import type { DayWorkout, GeneratedPlan, PlanParams, TrainingPhase, WorkoutType } from "./types";
import { getStyleTuning } from "./styles";
import { addDays, clamp, round1, stableHash } from "./utils";
import { getSWAPWeekWorkouts } from "./swap50mi";
import { generatePfitzBasePlan } from "./methodologies/pfitz";
import { generateSwapBasePlan } from "./methodologies/swapBase";
import { generateHigdonPlan } from "./methodologies/higdon";

// ============================================================
// TAPER CONFIGURATION BY RACE TYPE
// ============================================================

interface TaperConfig {
  taperWeeks: number;      // How many weeks to taper
  peakWeeks: number;       // Weeks at peak volume before taper
  volumeReduction: number[]; // Volume multiplier for each taper week (last week first)
}

function getTaperConfig(raceType: string): TaperConfig {
  switch (raceType) {
    case "5k":
    case "10k":
      return {
        taperWeeks: 1,
        peakWeeks: 2,
        // Index 0 = race week, 1 = week before race
        // Short races: quick taper
        volumeReduction: [0.40, 0.60], 
      };
    case "half_marathon":
      return {
        taperWeeks: 2,
        peakWeeks: 2,
        // Pfitz HM taper: aggressive reduction
        // Race week ~40%, week before ~55%, 2 weeks out ~70%
        volumeReduction: [0.40, 0.55, 0.70], 
      };
    case "marathon":
      return {
        taperWeeks: 3,
        peakWeeks: 2,
        // Pfitz marathon taper: 3 weeks
        // Race week ~30%, then ~45%, ~60%, ~75%
        volumeReduction: [0.30, 0.45, 0.60, 0.75], 
      };
    case "ultra_50k":
    case "ultra_50mi":
      return {
        taperWeeks: 3,
        peakWeeks: 2,
        // Ultra taper: similar to marathon but slightly more rest
        // Race week ~25%, then ~40%, ~55%, ~70%
        volumeReduction: [0.25, 0.40, 0.55, 0.70], 
      };
    default:
      return {
        taperWeeks: 2,
        peakWeeks: 2,
        volumeReduction: [0.40, 0.55, 0.70],
      };
  }
}

// Determine phase for a given week
function getPhase(weekIdx: number, totalWeeks: number, taperConfig: TaperConfig, isBaseBuildingPlan: boolean): TrainingPhase {
  const weeksFromEnd = totalWeeks - weekIdx - 1; // 0 = last week
  
  // Base building plans: no taper or race phase, just base → build → peak
  if (isBaseBuildingPlan) {
    // Peak: last 2-3 weeks
    if (weeksFromEnd <= 2) return "peak";
    
    // Build phase: middle portion (after first 30%)
    const buildStart = Math.floor(totalWeeks * 0.3);
    if (weekIdx >= buildStart) return "build";
    
    // Base phase: first ~30%
    return "base";
  }
  
  // Race-specific plans: include taper and race phases
  
  // Race week (final week only)
  if (weeksFromEnd === 0) return "race";
  
  // Taper weeks: the N weeks before race week (weeksFromEnd 1, 2, ..., taperWeeks)
  if (weeksFromEnd <= taperConfig.taperWeeks) return "taper";
  
  // Peak weeks: the weeks right before taper
  if (weeksFromEnd <= taperConfig.taperWeeks + taperConfig.peakWeeks) return "peak";
  
  // Build phase: middle portion
  const buildStart = Math.floor(totalWeeks * 0.3);
  if (weekIdx >= buildStart) return "build";
  
  // Base phase: first ~30%
  return "base";
}

// ============================================================
// ZONE RANGE DERIVATION (for HR mode)
// ============================================================

// Parse zone number from strings like "Z2", "Z2 HR", "Zone 2", etc.
function parseZoneNumber(zone: string): number | null {
  const match = zone.match(/[Zz](?:one)?\s*(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}

// Derive endurance zone as a range from aerobic to (tempo - 1)
// e.g., if aerobic = Z2 and tempo = Z4, endurance = Z2-Z3
function deriveEnduranceZone(aerobic: string, tempo: string, endurance: string): string {
  // If endurance is already set and looks valid, use it
  if (endurance && endurance.trim()) {
    return endurance;
  }
  
  const aerobicNum = parseZoneNumber(aerobic);
  const tempoNum = parseZoneNumber(tempo);
  
  if (aerobicNum !== null && tempoNum !== null && tempoNum > aerobicNum) {
    const upperZone = tempoNum - 1;
    if (upperZone > aerobicNum) {
      return `Z${aerobicNum}-Z${upperZone}`;
    }
    return `Z${aerobicNum}`;
  }
  
  // Fallback: use aerobic zone
  return aerobic || endurance;
}

// ============================================================
// DANIELS PACE LABELS (for pace mode)
// ============================================================

function getDanielsLabel(zone: "easy" | "aerobic" | "endurance" | "tempo" | "fast", isPaceMode: boolean, isLong = false, isStrides = false): string {
  if (!isPaceMode) return "";
  
  const labels: Record<string, string> = {
    easy: "E",      // Easy
    aerobic: "E",   // Easy
    endurance: isLong ? "L" : "E", // Long or Easy
    tempo: "T",     // Threshold
    fast: isStrides ? "R" : "I", // Repetition or Interval
  };
  
  return labels[zone] || "";
}

function formatWithDaniels(zoneValue: string, zone: "easy" | "aerobic" | "endurance" | "tempo" | "fast", isPaceMode: boolean, isLong = false, isStrides = false): string {
  const label = getDanielsLabel(zone, isPaceMode, isLong, isStrides);
  if (label) {
    return `${zoneValue} (${label} Pace)`;
  }
  // For HR mode, format as "Z# HR (range BPM)"
  if (!isPaceMode) {
    const hrZoneLabels: Record<string, string> = {
      easy: "Z1",
      aerobic: "Z2",
      endurance: "Z2-Z3",
      tempo: "Z4",
      fast: "Z5",
    };
    const zoneLabel = hrZoneLabels[zone] || "";
    // If the value looks like a range (contains numbers), format as "Z# HR (range BPM)"
    if (zoneLabel && zoneValue && /\d/.test(zoneValue)) {
      const cleanedValue = zoneValue.replace(/\s*HR\s*/gi, "").replace(/\s*BPM\s*/gi, "").trim();
      return `${zoneLabel} HR (${cleanedValue} BPM)`;
    }
    // Fallback: just append HR if not present
    if (!zoneValue.toLowerCase().includes("hr")) {
      return `${zoneValue} HR`;
    }
  }
  return zoneValue;
}

// ============================================================
// STRUCTURED WORKOUT BUILDERS
// ============================================================

function buildIntervals(
  params: PlanParams,
  reps: number,
  workMin: number,
  restMin: number,
  warmupDist: number,
  cooldownDist: number
): string {
  const z = params.intensity;
  const unit = params.distanceUnit;
  const isPace = z.mode === "pace";
  return `Warmup
- ${warmupDist}${unit} ${formatWithDaniels(z.easy, "easy", isPace)}

Intervals ${reps}x
- ${workMin}m ${formatWithDaniels(z.fast, "fast", isPace, false, false)}
- ${restMin}m ${formatWithDaniels(z.easy, "easy", isPace)} recovery

Cooldown
- ${cooldownDist}${unit} ${formatWithDaniels(z.easy, "easy", isPace)}`;
}

function buildTempo(
  params: PlanParams,
  warmupDist: number,
  tempoMin: number,
  cooldownDist: number
): string {
  const z = params.intensity;
  const unit = params.distanceUnit;
  const isPace = z.mode === "pace";
  return `Warmup
- ${warmupDist}${unit} ${formatWithDaniels(z.easy, "easy", isPace)}

Tempo
- ${tempoMin}m ${formatWithDaniels(z.tempo, "tempo", isPace)}

Cooldown
- ${cooldownDist}${unit} ${formatWithDaniels(z.easy, "easy", isPace)}`;
}

function buildStrides(
  params: PlanParams,
  baseDist: number,
  numStrides: number,
  warmupDist: number = 2.5
): string {
  const z = params.intensity;
  const unit = params.distanceUnit;
  const isPace = z.mode === "pace";
  const remainingDist = Math.max(0.5, baseDist - warmupDist - numStrides * 0.1);
  return `Run
- ${warmupDist}${unit} ${formatWithDaniels(z.aerobic, "aerobic", isPace)}

Strides ${numStrides}x
- 0.25${unit} ${formatWithDaniels(z.fast, "fast", isPace, false, true)}
- 60s ${formatWithDaniels(z.easy, "easy", isPace)} recovery

Run
- ${round1(remainingDist)}${unit} ${formatWithDaniels(z.aerobic, "aerobic", isPace)}`;
}

function buildEasyRun(params: PlanParams, dist: number, notes?: string[]): string {
  const z = params.intensity;
  const unit = params.distanceUnit;
  const isPace = z.mode === "pace";
  // Use aerobic zone (Z2) for regular easy runs, not endurance (Z2-Z3)
  const lines = [`Run`, `- ${round1(dist)}${unit} ${formatWithDaniels(z.aerobic, "aerobic", isPace)}`];
  if (notes?.length) {
    lines.push("", "Notes", ...notes.map((n) => `- ${n}`));
  }
  return lines.join("\n");
}

function buildLongRun(params: PlanParams, dist: number, isTrail: boolean): string {
  const z = params.intensity;
  const unit = params.distanceUnit;
  const isPace = z.mode === "pace";
  // For HR mode, derive endurance zone as a range if not explicitly set
  const enduranceZone = isPace ? z.endurance : deriveEnduranceZone(z.aerobic, z.tempo, z.endurance);
  const notes = isTrail
    ? ["Keep effort easy; hike climbs as needed", "Practice fueling: steady carbs + hydration"]
    : ["Keep effort conversational", "Practice race-day fueling"];
  return `Run
- ${round1(dist)}${unit} ${formatWithDaniels(enduranceZone, "endurance", isPace, true)}

Notes
${notes.map((n) => `- ${n}`).join("\n")}`;
}

// ============================================================
// MAIN PLAN GENERATOR
// ============================================================

export function generatePlan(params: PlanParams): GeneratedPlan {
  // Route to specific methodology generators
  
  // Pfitz Base Building: Use the new exact generator with % HR format
  if (params.style === "pfitz_base") {
    return generatePfitzBasePlan(params);
  }
  
  // SWAP Base Building: 12-week ultra-focused base
  if (params.style === "swap_base") {
    return generateSwapBasePlan(params);
  }
  
  // Hal Higdon: prescriptive half (12wk) / full (18wk) programs
  if (params.style === "higdon") {
    return generateHigdonPlan(params);
  }

  // SWAP 50mi plan: completely prescriptive, bypass normal generation
  if (params.style === "swap_50mi") {
    return generateSWAP50miPlan(params);
  }
  
  const tuning = getStyleTuning(params.style, params.aggressiveness, params.raceType);
  const id = stableHash(params);
  const unit = params.distanceUnit;
  
  // Determine if this is a base building plan (no race, no taper)
  const isBaseBuildingPlan = params.goal === "base_building";
  
  // Only apply taper for race-specific plans
  const taperConfig = isBaseBuildingPlan 
    ? { taperWeeks: 0, peakWeeks: 0, volumeReduction: [] }
    : getTaperConfig(params.raceType);

  const startWeekly = clamp(params.peakWeeklyDistance * 0.65, 10, params.peakWeeklyDistance);

  const weeks = [];
  let prev = startWeekly;
  let peakVolume = params.peakWeeklyDistance; // Track peak for taper calculations

  for (let weekIdx = 0; weekIdx < params.weeks; weekIdx++) {
    const phase = getPhase(weekIdx, params.weeks, taperConfig, isBaseBuildingPlan);
    const weeksFromEnd = params.weeks - weekIdx - 1;
    
    // Calculate step-back for base/build phases only (no step-back during peak)
    const isStepBack = phase !== "peak" && tuning.stepBackEvery > 0 && (weekIdx + 1) % tuning.stepBackEvery === 0 && weekIdx > 0;
    
    let weekly: number;
    
    if (phase === "race" || phase === "taper") {
      // Apply taper reduction based on weeks from race
      const taperIdx = weeksFromEnd; // 0 = race week, 1 = taper week 1, etc.
      const reduction = taperConfig.volumeReduction[taperIdx] ?? 0.5;
      weekly = round1(peakVolume * reduction);
    } else if (phase === "peak") {
      // Peak phase: maintain peak volume (no step-back, no ramping - stay at max)
      weekly = params.peakWeeklyDistance;
      peakVolume = weekly;
    } else {
      // Base/Build: normal progression with step-back weeks
      const target = isStepBack ? prev * tuning.stepBackFactor : prev * (1 + tuning.rampRate);
      weekly = clamp(round1(target), 10, params.peakWeeklyDistance);
      prev = weekly;
    }

    const weekStart = addDays(params.startDate, weekIdx * 7);
    const days: DayWorkout[] = [];

    const allDays = [0, 1, 2, 3, 4, 5, 6] as const;
    let runningDays = allDays.filter((d) => !params.restDays.includes(d));

    const lrDay = params.restDays.includes(params.longRunDay) ? 6 : params.longRunDay;
    const secondLongDay = lrDay === 0 ? 6 : lrDay - 1;
    
    // Race week special handling: only 2-3 easy shakeout runs before race
    // No long run (race is the long run), no strides, just easy running
    const isRaceWeek = phase === "race";
    if (isRaceWeek) {
      // Only run 2-3 days early in the week (Mon, Tue, maybe Wed or Thu)
      // Keep it simple: just the first 2-3 running days, excluding race day (usually Sun)
      const raceDay = new Date(params.raceDate + "T00:00:00").getDay(); // 0=Sun, 1=Mon, ...
      const raceDayIdx = raceDay === 0 ? 6 : raceDay - 1; // Convert to Mon=0 format
      
      // Filter to only early-week days, max 3 runs, not on race day
      runningDays = runningDays
        .filter(d => d < raceDayIdx && d <= 3) // Only Mon-Thu at most
        .slice(0, 3); // Max 3 shakeout runs
    }

    let longRun = clamp(weekly * tuning.longRunPct, weekly * 0.20, weekly * 0.45);
    let secondLong = clamp(weekly * tuning.saturdayPct, weekly * 0.12, weekly * 0.30);
    
    // Race week: no long run, distribute evenly as short easy runs
    if (isRaceWeek) {
      longRun = 0;
      secondLong = 0;
    }

    const fixedDays = new Set<number>(isRaceWeek ? [] : [lrDay]);
    if (!isRaceWeek && secondLongDay !== lrDay && runningDays.includes(secondLongDay as 0|1|2|3|4|5|6)) {
      fixedDays.add(secondLongDay);
    }

    const fixedTotal = [...fixedDays].reduce((sum, d) => sum + (d === lrDay ? longRun : secondLong), 0);
    const remainder = Math.max(0, weekly - fixedTotal);
    const otherDays = runningDays.filter((d) => !fixedDays.has(d));
    const perOther = otherDays.length ? remainder / otherDays.length : 0;

    // Determine quality day schedule based on style and week
    // Polarized: intervals every other week, tempo on the other
    // Tempo focus: tempo most weeks, intervals occasionally
    // Aerobic base: strides only, no hard workouts
    const qualityDayIdx = otherDays.length > 0 ? otherDays[0] : null;
    const stridesDay = otherDays.length > 1 ? otherDays[otherDays.length - 1] : null;

    const isEvenWeek = weekIdx % 2 === 0;
    const introPhase = weekIdx < 3; // First 3 weeks: mostly easy
    const isTaperPhase = phase === "taper" || phase === "race"; // No hard workouts during taper

    const isPaceMode = params.intensity.mode === "pace";

    for (const d of runningDays) {
      const date = addDays(weekStart, d);
      const isLongRun = d === lrDay;
      const isSecondLong = d === secondLongDay && fixedDays.has(secondLongDay);
      const dist = isLongRun ? longRun : isSecondLong ? secondLong : perOther;

      let workoutType: WorkoutType;
      let name: string;
      let description: string;

      if (isLongRun) {
        // Long run
        workoutType = params.preferTrailsOnWeekend ? "trail_long_run" : "endurance";
        const paceLabel = isPaceMode ? " (L)" : "";
        name = params.preferTrailsOnWeekend 
          ? `Long Trail Run${paceLabel} (${round1(dist)}${unit})` 
          : `Long Run${paceLabel} (${round1(dist)}${unit})`;
        description = buildLongRun(params, dist, params.preferTrailsOnWeekend);

      } else if (isSecondLong) {
        // Second long / trail day
        workoutType = params.preferTrailsOnWeekend ? "trail_endurance" : "endurance";
        const paceLabel = isPaceMode ? " (E)" : "";
        name = params.preferTrailsOnWeekend 
          ? `Trail Run${paceLabel} (${round1(dist)}${unit})` 
          : `Endurance${paceLabel} (${round1(dist)}${unit})`;
        description = buildEasyRun(params, dist, params.preferTrailsOnWeekend 
          ? ["Time-on-feet focus", "Include some hills"]
          : undefined);

      } else if (qualityDayIdx !== null && d === qualityDayIdx && !introPhase && !isTaperPhase &&
                 params.style !== "daniels_base") {
        // Quality day: intervals or tempo (only for race-specific styles, not during taper)
        // Note: pfitz_base and swap_base are handled by their own generators above
        
        if (params.style === "daniels_2q") {
          // Daniels 2Q: Alternate I and T workouts
          if (isEvenWeek) {
            workoutType = "speed";
            const reps = 4 + Math.floor(weekIdx / 4); // 4-6 reps as weeks progress
            const paceLabel = isPaceMode ? " (I)" : "";
            name = `Intervals${paceLabel} (${reps}x3min)`;
            description = buildIntervals(params, reps, 3, 2, 1.5, 1);
          } else {
            workoutType = "tempo";
            const tempoMin = 15 + Math.floor(weekIdx / 3) * 2; // 15-25min as weeks progress
            const paceLabel = isPaceMode ? " (T)" : "";
            name = `Tempo${paceLabel} (${tempoMin}min)`;
            description = buildTempo(params, 1.5, tempoMin, 1);
          }
        } else if (params.style === "pfitz_race") {
          // Pfitz race-specific: More LT work, occasional VO2max
          if (weekIdx % 3 === 2) {
            workoutType = "speed";
            const reps = 5 + Math.floor(weekIdx / 5);
            name = `VO2max Intervals`;
            description = buildIntervals(params, reps, 3, 2, 1.5, 1);
          } else {
            workoutType = "tempo";
            const tempoMin = 18 + Math.floor(weekIdx / 2) * 2;
            name = `Lactate Threshold`;
            description = buildTempo(params, 1.5, tempoMin, 1);
          }
        } else {
          // Fallback easy run
          workoutType = "general_aerobic";
          const paceLabel = isPaceMode ? " (E)" : "";
          name = `Easy Run${paceLabel} (${round1(dist)}${unit})`;
          description = buildEasyRun(params, dist);
        }

      } else if (stridesDay !== null && d === stridesDay && weekIdx >= 2 && !isStepBack) {
        // Strides day (not in first 2 weeks or step-back weeks)
        workoutType = "speed";
        const numStrides = 6 + Math.floor(weekIdx / 4) * 2; // 6-10 strides
        const paceLabel = isPaceMode ? " (E+R)" : "";
        name = `Easy + Strides${paceLabel} (${round1(dist)}${unit})`;
        description = buildStrides(params, dist, Math.min(numStrides, 10));

      } else if (dist < weekly * 0.08) {
        // Very short day = recovery
        workoutType = "recovery";
        const paceLabel = isPaceMode ? " (E)" : "";
        name = `Recovery Jog${paceLabel} (${round1(dist)}${unit})`;
        description = buildEasyRun(params, dist, ["Keep it very easy", "Shake out the legs"]);

      } else if (isRaceWeek) {
        // Race week: shakeout runs only
        workoutType = "recovery";
        const paceLabel = isPaceMode ? " (E)" : "";
        name = `Shakeout Run${paceLabel}`;
        description = buildEasyRun(params, dist, ["Easy shakeout", "Stay loose", "Trust your training"]);

      } else {
        // Regular easy run
        workoutType = "general_aerobic";
        const paceLabel = isPaceMode ? " (E)" : "";
        name = `Easy Run${paceLabel}`;
        description = buildEasyRun(params, dist);
      }

      days.push({ date, name, description, workoutType, distance: round1(dist) });
    }

    weeks.push({
      weekIndex: weekIdx + 1,
      weekStartDate: weekStart,
      targetDistance: round1(weekly),
      phase,
      days,
    });
  }

  // Race distances in miles
  const raceDistances: Record<string, number> = {
    "5k": 3.1,
    "10k": 6.2,
    "half_marathon": 13.1,
    "marathon": 26.2,
    "ultra_50k": 31.1,
    "ultra_50mi": 50,
  };
  const raceDistanceMi = raceDistances[params.raceType] || 26.2;
  const raceDist = params.distanceUnit === "km" ? round1(raceDistanceMi * 1.60934) : raceDistanceMi;

  const raceDate = params.raceDate;
  
  // For RACE-SPECIFIC plans: Add RACE DAY and remove any workouts after race day
  // For BASE BUILDING plans: Add "Base Complete" milestone instead
  if (isBaseBuildingPlan) {
    // Base building: Add a celebration/milestone on the final day
    const lastWeek = weeks[weeks.length - 1];
    if (lastWeek) {
      const lastDayDate = addDays(lastWeek.weekStartDate, 6);
      // Remove any existing workout on that day
      lastWeek.days = lastWeek.days.filter((d: DayWorkout) => d.date !== lastDayDate);
      // Add base complete milestone
      lastWeek.days.push({
        date: lastDayDate,
        name: "BASE COMPLETE",
        description: `BASE BUILDING COMPLETE!\n\nCongratulations — you've built a strong aerobic foundation.\n\n- Take a recovery week\n- Then start your race-specific training\n- You're ready for the next phase!`,
        workoutType: "race" as WorkoutType, // Use race type for special styling
        distance: 0,
      });
      lastWeek.days.sort((a: DayWorkout, b: DayWorkout) => a.date.localeCompare(b.date));
    }
  } else {
    // Race-specific: Add race day and filter out post-race workouts
    for (const week of weeks) {
      // Remove any days after race date
      week.days = week.days.filter((d: DayWorkout) => d.date <= raceDate);
      
      // If race date is in this week, add it
      const weekEnd = addDays(week.weekStartDate, 6);
      if (raceDate >= week.weekStartDate && raceDate <= weekEnd) {
        const existingIdx = week.days.findIndex((d: DayWorkout) => d.date === raceDate);
        const raceWorkout: DayWorkout = {
          date: raceDate,
          name: "Race Day",
          description: `Race Day\n${raceDist}${params.distanceUnit}\n\nGOOD LUCK\nHAVE FUN\nDON'T DIE`,
          workoutType: "race",
          distance: raceDist,
        };
        if (existingIdx >= 0) {
          week.days[existingIdx] = raceWorkout;
        } else {
          week.days.push(raceWorkout);
          week.days.sort((a: DayWorkout, b: DayWorkout) => a.date.localeCompare(b.date));
        }
      }
    }
  }

  // Remove any weeks that end up empty (after race day filtering)
  const finalWeeks = weeks.filter(w => w.days.length > 0);

  return { id, params, weeks: finalWeeks };
}

// ============================================================
// SWAP 50MI ULTRA PLAN GENERATOR
// ============================================================

function generateSWAP50miPlan(params: PlanParams): GeneratedPlan {
  const id = stableHash(params);
  const weeks: any[] = [];
  
  // SWAP plan is exactly 12 weeks, always race training
  const totalWeeks = 12;
  
  // Phase mapping for SWAP plan
  function getSWAPPhase(weekNum: number): TrainingPhase {
    if (weekNum === 12) return "race";
    if (weekNum >= 11) return "taper";
    if (weekNum >= 9) return "peak";
    if (weekNum >= 5) return "build";
    return "base";
  }
  
  for (let weekNum = 1; weekNum <= totalWeeks; weekNum++) {
    const weekIdx = weekNum - 1;
    const weekStartDate = addDays(params.startDate, weekIdx * 7);
    const phase = getSWAPPhase(weekNum);
    
    // Get the prescriptive workouts for this week
    const swapWorkouts = getSWAPWeekWorkouts(weekNum, params, params.aggressiveness);
    
    // Convert SWAP workouts to DayWorkout format
    const days: DayWorkout[] = swapWorkouts.map((workout, dayIdx) => {
      const date = addDays(weekStartDate, dayIdx);
      return {
        date,
        name: workout.name,
        description: workout.description,
        workoutType: workout.workoutType,
        distance: workout.distance
      };
    });
    
    // Calculate total distance for the week
    const targetDistance = days.reduce((sum, day) => sum + (day.distance || 0), 0);
    
    weeks.push({
      weekIndex: weekNum,
      weekStartDate,
      targetDistance: round1(targetDistance),
      phase,
      days
    });
  }
  
  return { id, params, weeks };
}
