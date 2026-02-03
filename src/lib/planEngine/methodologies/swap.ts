import type { DayWorkout, PlanParams } from "../types";

/**
 * SWAP 50-Mile Ultra Training Plan
 * 
 * 12-week intermediate/advanced plan focused on:
 * - Mountain/trail running with vertical emphasis
 * - Hill intervals and strength work ("Mtn legs")
 * - Tempo runs embedded in long runs
 * - Optional doubles for advanced athletes
 * - Flexible volume ranges
 * 
 * Week 8 includes a 20-mile race simulation or actual race
 * Week 12 is race week (50 miles)
 */

interface SWAPWorkout {
  name: string;
  description: string;
  workoutType: "recovery" | "general_aerobic" | "endurance" | "tempo" | "speed" | "trail_endurance" | "trail_long_run" | "race";
  distance?: number;
}

function formatHR(hrRange: string): string {
  if (hrRange) return "";
  // Clean up the range
  const cleaned = hrRange.trim();
  if (cleaned.includes("-")) {
    return `${cleaned} BPM`;
  }
  return `${cleaned} BPM`;
}

/**
 * Get workouts for a specific week (1-12)
 * Returns array of 7 days: [Mon, Tue, Wed, Thu, Fri, Sat, Sun]
 */
export function getSWAPWeekWorkouts(
  weekNum: number,
  params: PlanParams,
  aggressiveness: "conservative" | "moderate" | "aggressive"
): SWAPWorkout[] {
  const { intensity } = params;
  const isHR = intensity.mode === "hr";
  
  // Aggressiveness determines distance within ranges
  // conservative = low end, moderate = mid, aggressive = high end
  const distanceMultiplier = aggressiveness === "conservative" ? 0.5 : aggressiveness === "aggressive" ? 1.0 : 0.75;
  
  const easy = isHR ? `${intensity.aerobic}` : `${intensity.easy}`;
  const moderate = isHR ? `${intensity.endurance}` : `${intensity.endurance}`;
  const tempo = isHR ? `${intensity.tempo}` : `${intensity.tempo}`;
  const fast = isHR ? `${intensity.fast}` : `${intensity.fast}`;
  
  const hrLabel = isHR ? " HR" : "";
  
  // Helper to calculate distance in range
  const dist = (min: number, max: number) => Math.round(min + (max - min) * distanceMultiplier);
  
  // Week 1: 18-57 mi total
  if (weekNum === 1) {
    return [
      { 
        name: `Easy Run (${dist(3, 10)}mi)`, 
        description: `Run\n- ${dist(3, 10)}mi ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n\nRelaxed, easy effort. Can be around the block or on trails.`,
        workoutType: "general_aerobic",
        distance: dist(3, 10)
      },
      { 
        name: "Hill Strength + Easy Run", 
        description: `Run or Cross Train\n- ${dist(4, 12)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""} OR 60-90min cross train\n- Hill Strength strength work\n\nCross train: bike, hike, ski. Hiking develops ultra endurance. Keep mostly easy, but ok to push climbs.`,
        workoutType: "general_aerobic",
        distance: dist(4, 12)
      },
      { 
        name: `Easy Run (${dist(3, 10)}mi)`, 
        description: `Run\n- ${dist(3, 10)}mi ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}`,
        workoutType: "general_aerobic",
        distance: dist(3, 10)
      },
      { 
        name: "Rest or Cross Train", 
        description: `Rest OR Cross Train (up to 90min) OR Easy Run (${dist(3, 6)}mi)\n\nOptional: Up to 90min cross train, OR ${dist(3, 6)}mi easy if feeling good.`,
        workoutType: "recovery"
      },
      { 
        name: `Long Run (${dist(8, 15)}mi)`, 
        description: `Trail Run\n- ${dist(8, 15)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n\nVert is helpful for ultras, but don't chase it at expense of all else. Hike with purpose when needed`,
        workoutType: "trail_long_run",
        distance: dist(8, 15)
      },
      { 
        name: `Easy Run (${dist(4, 10)}mi)`, 
        description: `Run\n- ${dist(4, 10)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- Hill Strength strength work\n\nCan add or substitute cross train. Added hikes (even all-day hikes) great too`,
        workoutType: "general_aerobic",
        distance: dist(4, 10)
      },
    ];
  }
  
  // Week 2: 28-69 mi total
  if (weekNum === 2) {
    return [
      { 
        name: `Easy Run + Hill Strides (${dist(4, 10)}mi)`, 
        description: `Run\n- ${dist(4, 10)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 5x 30sec hills fast\n\nOn hill strides, think powerful and fast on 6-8% grade—you'll be winded at top Can do strides anytime after halfway.`,
        workoutType: "general_aerobic",
        distance: dist(4, 10)
      },
      { 
        name: "VO2 Hill Workout + Hill Strength", 
        description: `Run\n- 2-3mi easy warmup ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 6x 90sec hills mod/hard ${tempo}${hrLabel}${isHR ? ` (${formatHR(intensity.tempo)})` : ""} (think 5k effort) with run down recovery\n- 4x 1min hills mod/hard ${fast}${hrLabel}${isHR ? ` (${formatHR(intensity.fast)})` : ""} (push)\n- 2-3mi easy cooldown\n- Hill Strength (bolded = optional Speed Legs)\n\nOptional easy double: 20-30min run, uphill treadmill, or cross train later in day. Advanced training only if 100%`,
        workoutType: "speed",
        distance: dist(6, 12)
      },
      { 
        name: `Easy Run (${dist(4, 10)}mi)`, 
        description: `Run\n- ${dist(4, 10)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n\nCan add or sub easy cross train too Can even go longer with cross train if fun and healthy.`,
        workoutType: "general_aerobic",
        distance: dist(4, 10)
      },
      { 
        name: "Rest or Cross Train", 
        description: `Rest OR Cross Train OR Easy Run`,
        workoutType: "recovery"
      },
      { 
        name: `Long Run (${dist(10, 16)}mi)`, 
        description: `Trail Run\n- ${dist(10, 16)}mi easy/mod ${moderate}${hrLabel}${isHR ? ` (${formatHR(intensity.endurance)})` : ""}\n\nOn easy/mod long runs, just run for fun without worrying about specific effort. Can push downhills a bit and find flow`,
        workoutType: "trail_long_run",
        distance: dist(10, 16)
      },
      { 
        name: `Easy Run + Hills (${dist(4, 12)}mi)`, 
        description: `Run\n- ${dist(4, 12)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 4x 20sec hills fast\n- Hill Strength\n\nAll Sunday runs ideally hilly too, vert is your friend on weekend`,
        workoutType: "general_aerobic",
        distance: dist(4, 12)
      },
    ];
  }
  
  // Week 3: 33-80 mi total
  if (weekNum === 3) {
    return [
      { 
        name: `Easy Run + Hills (${dist(4, 10)}mi)`, 
        description: `Run\n- ${dist(4, 10)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 6x 20sec hills fast\n\nNo strength work these weekdays as body adapts`,
        workoutType: "general_aerobic",
        distance: dist(4, 10)
      },
      { 
        name: "Hills + Intervals Workout", 
        description: `Run\n- 2-3mi easy warmup ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 5x 2min hills mod/hard ${tempo}${hrLabel}${isHR ? ` (${formatHR(intensity.tempo)})` : ""} (think 5k effort)\n- 5min easy ${easy}${hrLabel}\n- 10x 1min fast/1min easy ${fast}${hrLabel}${isHR ? ` (${formatHR(intensity.fast)})` : ""} on flat/rolling (think 5k)\n- 2-3mi easy/mod cooldown\n\nCan progress effort on easy/mod running at end, ending faster Optional easy double.`,
        workoutType: "speed",
        distance: dist(8, 14)
      },
      { 
        name: `Easy Run (${dist(4, 12)}mi)`, 
        description: `Run\n- ${dist(4, 12)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n\nOptional easy double.`,
        workoutType: "general_aerobic",
        distance: dist(4, 12)
      },
      { 
        name: "Rest or Cross Train", 
        description: `Rest OR Cross Train OR Easy Run`,
        workoutType: "recovery"
      },
      { 
        name: `Long Run w/ Tempo (${dist(12, 18)}mi)`, 
        description: `Trail Run\n- ${dist(12, 18)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- After few-mile warmup, do 20min mod/hard ${tempo}${hrLabel}${isHR ? ` (${formatHR(intensity.tempo)})` : ""} around 1-hour effort\n\nTempos within long runs make them play longer In perfect world, make the tempo net uphill.`,
        workoutType: "trail_long_run",
        distance: dist(12, 18)
      },
      { 
        name: `Easy Run + Hills (${dist(5, 14)}mi)`, 
        description: `Run\n- ${dist(5, 14)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 5x 20sec hills fast OR long hike\n- Hill Strength`,
        workoutType: "general_aerobic",
        distance: dist(5, 14)
      },
    ];
  }
  
  // Week 4: 34-78 mi total - Supercompensation week
  if (weekNum === 4) {
    return [
      { 
        name: `Easy Run + Hills (${dist(5, 10)}mi)`, 
        description: `Run\n- ${dist(5, 10)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 4x 30sec hills fast`,
        workoutType: "general_aerobic",
        distance: dist(5, 10)
      },
      { 
        name: "Supercomp Workout", 
        description: `Run\n- 2-3mi easy warmup ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 8x 2min fast/1min easy ${fast}${hrLabel}${isHR ? ` (${formatHR(intensity.fast)})` : ""} (10k effort)\n- 3min easy\n- 6x 1min fast/1min easy ${fast}${hrLabel}\n- 3min easy\n- 4x 90sec hills hard ${fast}${hrLabel}${isHR ? ` (${formatHR(intensity.fast)})` : ""}\n- 2-3mi easy cooldown\n\nBuild intensity throughout. Start at 10k effort, progress faster, finish with hard hills. Optional easy double.\n- Hill Strength`,
        workoutType: "speed",
        distance: dist(10, 16)
      },
      { 
        name: `Easy Run (${dist(5, 12)}mi)`, 
        description: `Run\n- ${dist(5, 12)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n\nOptional easy double.`,
        workoutType: "general_aerobic",
        distance: dist(5, 12)
      },
      { 
        name: "Rest or Cross Train", 
        description: `Rest OR Cross Train OR Easy Run`,
        workoutType: "recovery"
      },
      { 
        name: `Long Run (${dist(10, 16)}mi)`, 
        description: `Trail Run\n- ${dist(10, 16)}mi easy/mod ${moderate}${hrLabel}${isHR ? ` (${formatHR(intensity.endurance)})` : ""}\n\nYou should start feeling some fitness adaptations around this point\n- Hill Strength`,
        workoutType: "trail_long_run",
        distance: dist(10, 16)
      },
      { 
        name: `Easy Run + Hills (${dist(6, 12)}mi)`, 
        description: `Run\n- ${dist(6, 12)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 4x 20sec hills fast\n- Hill Strength\n\nFlow on downhills Long hikes great on Sunday.`,
        workoutType: "general_aerobic",
        distance: dist(6, 12)
      },
    ];
  }
  
  // Week 5: 38-71 mi total - Aerobic build week
  if (weekNum === 5) {
    return [
      { 
        name: `Easy Run (${dist(5, 10)}mi)`, 
        description: `Run\n- ${dist(5, 10)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n\nAerobic build week`,
        workoutType: "general_aerobic",
        distance: dist(5, 10)
      },
      { 
        name: `Easy/Mod Hills (${dist(6, 12)}mi)`, 
        description: `Run\n- ${dist(6, 12)}mi easy/mod ${moderate}${hrLabel}${isHR ? ` (${formatHR(intensity.endurance)})` : ""} over hills\n\nOptional easy double.`,
        workoutType: "general_aerobic",
        distance: dist(6, 12)
      },
      { 
        name: `Easy Run + Hills (${dist(5, 10)}mi)`, 
        description: `Run\n- ${dist(5, 10)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 6x 20sec hills fast`,
        workoutType: "general_aerobic",
        distance: dist(5, 10)
      },
      { 
        name: "Rest or Cross Train", 
        description: `Rest OR Cross Train OR Easy Run`,
        workoutType: "recovery"
      },
      { 
        name: `Long Run w/ Tempo (${dist(14, 20)}mi)`, 
        description: `Trail Run\n- ${dist(14, 20)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- In middle, do 30min mod/hard ${tempo}${hrLabel}${isHR ? ` (${formatHR(intensity.tempo)})` : ""} around 1-hour effort`,
        workoutType: "trail_long_run",
        distance: dist(14, 20)
      },
      { 
        name: `Trail Run + Hills (${dist(8, 13)}mi)`, 
        description: `Trail Run\n- ${dist(8, 13)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 6x 20sec hills fast\n- Hill Strength`,
        workoutType: "trail_endurance",
        distance: dist(8, 13)
      },
    ];
  }
  
  // Week 6: 43-94 mi total - Big volume week
  if (weekNum === 6) {
    return [
      { 
        name: `Easy Run + Strides (${dist(5, 12)}mi)`, 
        description: `Run\n- ${dist(5, 12)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 6x 20sec fast/2min easy\n\nOn flatter strides, think as fast as you can go without straining. Usually 800m to mile effort.`,
        workoutType: "general_aerobic",
        distance: dist(5, 12)
      },
      { 
        name: "Tempo + Hills Workout", 
        description: `Run\n- 2-3mi easy warmup ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 15min mod/hard ${tempo}${hrLabel}${isHR ? ` (${formatHR(intensity.tempo)})` : ""} (think 10k effort)\n- 5min easy\n- 6x 2min slight hills ${tempo}${hrLabel} around 5k effort with run down recovery\n- 2-3mi easy cooldown\n\nOptional easy double.\n- Hill Strength`,
        workoutType: "tempo",
        distance: dist(10, 16)
      },
      { 
        name: `Easy Run (${dist(5, 12)}mi)`, 
        description: `Run\n- ${dist(5, 12)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n\nOptional easy double.`,
        workoutType: "general_aerobic",
        distance: dist(5, 12)
      },
      { 
        name: "Rest or Cross Train", 
        description: `Rest OR Cross Train OR Easy Run`,
        workoutType: "recovery"
      },
      { 
        name: `Long Run (${dist(18, 26)}mi)`, 
        description: `Trail Run\n- ${dist(18, 26)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""} with strong downs\n\nAiming for adaptations to tougher terrain Finish feeling good if possible, strong fueling especially. Take your time and have fun\n- Hill Strength`,
        workoutType: "trail_long_run",
        distance: dist(18, 26)
      },
      { 
        name: `Trail Run + Steep Hills (${dist(10, 14)}mi)`, 
        description: `Trail Run\n- ${dist(10, 14)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 8x 30sec steep hills at end\n- Hill Strength\n\nThese hills will be tough`,
        workoutType: "trail_endurance",
        distance: dist(10, 14)
      },
    ];
  }
  
  // Week 7: 38-80 mi total
  if (weekNum === 7) {
    return [
      { 
        name: `Easy Run + Strides (${dist(5, 10)}mi)`, 
        description: `Run\n- ${dist(5, 10)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 4x 20sec fast/1min easy`,
        workoutType: "general_aerobic",
        distance: dist(5, 10)
      },
      { 
        name: "Descending Intervals + Hills", 
        description: `Run\n- 2-3mi easy warmup ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 6/5/4/3/2/1min fast ${fast}${hrLabel}${isHR ? ` (${formatHR(intensity.fast)})` : ""} with 1min easy recovery (think 10k effort)\n- 5min easy\n- 5x 45sec hills HARD ${fast}${hrLabel}\n- 2-3mi easy cooldown\n\nOptional easy double.\n- Hill Strength`,
        workoutType: "speed",
        distance: dist(10, 16)
      },
      { 
        name: `Easy Run (${dist(6, 10)}mi)`, 
        description: `Run\n- ${dist(6, 10)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n\nOptional easy double.`,
        workoutType: "general_aerobic",
        distance: dist(6, 10)
      },
      { 
        name: "Rest or Cross Train", 
        description: `Rest OR Cross Train OR Easy Run`,
        workoutType: "recovery"
      },
      { 
        name: `Long Run w/ Tempo (${dist(12, 16)}mi)`, 
        description: `Trail Run\n- ${dist(12, 16)}mi easy/mod ${moderate}${hrLabel}${isHR ? ` (${formatHR(intensity.endurance)})` : ""}\n- 40min mod/hard ${tempo}${hrLabel}${isHR ? ` (${formatHR(intensity.tempo)})` : ""} in middle around 1-hour effort\n\nThis tempo will feel very tough by the end`,
        workoutType: "trail_long_run",
        distance: dist(12, 16)
      },
      { 
        name: `Trail Run (${dist(8, 14)}mi)`, 
        description: `Trail Run\n- ${dist(8, 14)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""} with strong downs\n- Hill Strength\n\nCan be long and fast hike`,
        workoutType: "trail_endurance",
        distance: dist(8, 14)
      },
    ];
  }
  
  // Week 8: 44-53 mi total - Race simulation week
  if (weekNum === 8) {
    return [
      { 
        name: `Easy Run + Hills (${dist(5, 10)}mi)`, 
        description: `Run\n- ${dist(5, 10)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 4x 20sec hills fast\n\nSlight reduction in volume with focus on workouts this week`,
        workoutType: "general_aerobic",
        distance: dist(5, 10)
      },
      { 
        name: "Hills + Tempo Workout", 
        description: `Run\n- 2-3mi easy warmup ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 5x 3min hills mod/hard ${tempo}${hrLabel}${isHR ? ` (${formatHR(intensity.tempo)})` : ""} with run down recovery\n- 15min mod to mod/hard ${tempo}${hrLabel} on tired legs\n- 2-3mi easy cooldown\n\nThink smooth, a very tough workout overall No doubles this week as body adapts.\n- Hill Strength`,
        workoutType: "tempo",
        distance: dist(10, 14)
      },
      { 
        name: `Easy Run (${dist(5, 8)}mi)`, 
        description: `Run\n- ${dist(5, 8)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}`,
        workoutType: "general_aerobic",
        distance: dist(5, 8)
      },
      { 
        name: "Rest or Cross Train", 
        description: `Rest OR Cross Train OR Easy Run`,
        workoutType: "recovery"
      },
      { 
        name: "20-Mile Race Simulation", 
        description: `Race Simulation OR Race\n- 1-2mi easy warmup ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 20mi moderate ${moderate}${hrLabel}${isHR ? ` (${formatHR(intensity.endurance)})` : ""} (think 50-mile effort, with option to progress)\n- 1-2mi easy cooldown\n\nCan also do a marathon or 50k race`,
        workoutType: "trail_long_run",
        distance: 22
      },
      { 
        name: "Hike or Rest", 
        description: `Hike OR Rest\n\nThe main goal is recovery after race simulation`,
        workoutType: "recovery"
      },
    ];
  }
  
  // Week 9: 52-101 mi total - BIG aerobic emphasis week
  if (weekNum === 9) {
    return [
      { 
        name: `Easy Run + Strides (${dist(6, 10)}mi)`, 
        description: `Run\n- ${dist(6, 10)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 4x 20sec fast/1min easy\n\nBig aerobic emphasis week`,
        workoutType: "general_aerobic",
        distance: dist(6, 10)
      },
      { 
        name: `Easy/Mod Trail Run (${dist(10, 15)}mi)`, 
        description: `Trail Run\n- ${dist(10, 15)}mi easy/mod ${moderate}${hrLabel}${isHR ? ` (${formatHR(intensity.endurance)})` : ""}\n\nCan progress this effort if feeling good Optional double with permission to go faster on trails. Big day, similar to Canova block but with aerobic focus. No leg strength this week.`,
        workoutType: "trail_endurance",
        distance: dist(10, 15)
      },
      { 
        name: `Easy Run (${dist(6, 12)}mi)`, 
        description: `Run\n- ${dist(6, 12)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n\nOptional easy double.`,
        workoutType: "general_aerobic",
        distance: dist(6, 12)
      },
      { 
        name: "Rest or Cross Train", 
        description: `Rest OR Cross Train OR Easy Run`,
        workoutType: "recovery"
      },
      { 
        name: `Long Trail Run (${dist(20, 25)}mi)`, 
        description: `Trail Run\n- ${dist(20, 25)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}, ideally with vert\n\nReally relax into this effort, aiming to finish feeling great`,
        workoutType: "trail_long_run",
        distance: dist(20, 25)
      },
      { 
        name: `Long Hike or Easy Run (${dist(16, 20)}mi)`, 
        description: `Long Hike OR Very Easy Trail Run\n- ${dist(16, 20)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n\nAim for lots of time on feet, with fast hiking too`,
        workoutType: "trail_endurance",
        distance: dist(16, 20)
      },
    ];
  }
  
  // Week 10: 44-84 mi total - Final big stimulus week
  if (weekNum === 10) {
    return [
      { 
        name: `Easy Run + Hills (${dist(6, 12)}mi)`, 
        description: `Run\n- ${dist(6, 12)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 4x 20sec hills fast\n\nThis week, if feeling tired, start the taper and back off volume slightly.`,
        workoutType: "general_aerobic",
        distance: dist(6, 12)
      },
      { 
        name: "Cruise Intervals", 
        description: `Run\n- 2-3mi easy warmup ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 10x 3min fast/90sec easy ${tempo}${hrLabel}${isHR ? ` (${formatHR(intensity.tempo)})` : ""} (think 1-hour effort)\n- 2-3mi moderate ${moderate}${hrLabel} on tired legs\n\nCruise intervals for final big threshold stimulus\n- Hill Strength\n\nOptional easy double, can go a bit faster on trails.`,
        workoutType: "tempo",
        distance: dist(12, 18)
      },
      { 
        name: `Easy Run (${dist(6, 10)}mi)`, 
        description: `Run\n- ${dist(6, 10)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n\nOptional easy double.`,
        workoutType: "general_aerobic",
        distance: dist(6, 10)
      },
      { 
        name: "Rest or Cross Train", 
        description: `Rest OR Cross Train OR Easy Run`,
        workoutType: "recovery"
      },
      { 
        name: `Long Run w/ Tempo (${dist(14, 20)}mi)`, 
        description: `Trail Run\n- ${dist(14, 20)}mi easy/moderate ${moderate}${hrLabel}${isHR ? ` (${formatHR(intensity.endurance)})` : ""} with steep downs\n- 1hr moderate ${tempo}${hrLabel}${isHR ? ` (${formatHR(intensity.tempo)})` : ""} in middle (think 50k effort, with option to progress)\n\nSteady effort for final specific adaptations\n- Hill Strength`,
        workoutType: "trail_long_run",
        distance: dist(14, 20)
      },
      { 
        name: `Trail Run + Hills (${dist(10, 14)}mi)`, 
        description: `Trail Run\n- ${dist(10, 14)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""} with steep downs\n- 4x 30sec hills fast\n- Hill Strength`,
        workoutType: "trail_endurance",
        distance: dist(10, 14)
      },
    ];
  }
  
  // Week 11: 28-59 mi total - Taper begins
  if (weekNum === 11) {
    return [
      { 
        name: `Easy Run + Strides (${dist(4, 8)}mi)`, 
        description: `Run\n- ${dist(4, 8)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 4x 30sec fast/30sec easy\n\nFinal strides before race to focus on aerobic system and ST-muscle fibers.`,
        workoutType: "general_aerobic",
        distance: dist(4, 8)
      },
      { 
        name: "Final Tempo Workout", 
        description: `Run\n- 2-3mi easy warmup ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 20-30min moderate ${tempo}${hrLabel}${isHR ? ` (${formatHR(intensity.tempo)})` : ""} around half marathon effort on trails\n- 5min easy\n- 4x 1min hills ${tempo}${hrLabel} around 5k effort\n- 2-3mi easy cooldown\n\nFinal controlled tempo effort for neuromuscular and aerobic stimulus\n- Hill Strength (Final leg strength work)`,
        workoutType: "tempo",
        distance: dist(8, 12)
      },
      { 
        name: `Easy Run (${dist(4, 8)}mi)`, 
        description: `Run\n- ${dist(4, 8)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}`,
        workoutType: "general_aerobic",
        distance: dist(4, 8)
      },
      { 
        name: "Rest or Cross Train", 
        description: `Rest OR Cross Train OR Easy Run`,
        workoutType: "recovery"
      },
      { 
        name: `Long Run (${dist(8, 15)}mi)`, 
        description: `Trail Run\n- ${dist(8, 15)}mi easy to easy/mod ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n\nFor advanced athletes, the solidly long run can be a good final aerobic stimulus.`,
        workoutType: "trail_long_run",
        distance: dist(8, 15)
      },
      { 
        name: `Easy Run or Rest (${dist(4, 10)}mi)`, 
        description: `Easy Trail Run OR Rest\n- ${dist(4, 10)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""} OR rest if any fatigue built up`,
        workoutType: "general_aerobic",
        distance: dist(4, 10)
      },
    ];
  }
  
  // Week 12: RACE WEEK 🎉
  if (weekNum === 12) {
    return [
      { 
        name: "Shakeout w/ Tempo", 
        description: `Shakeout Run\n- 2-3mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n- 15min moderate ${moderate}${hrLabel}${isHR ? ` (${formatHR(intensity.endurance)})` : ""} around marathon effort\n- 2-3mi easy cooldown\n\nKeep it controlled and trust your fitness`,
        workoutType: "general_aerobic",
        distance: 5
      },
      { 
        name: `Easy Run (${dist(3, 6)}mi)`, 
        description: `Easy Run\n- ${dist(3, 6)}mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}`,
        workoutType: "recovery",
        distance: dist(3, 6)
      },
      { 
        name: "Pre-Race Shakeout", 
        description: `Morning Shakeout\n- 2-4mi easy ${easy}${hrLabel}${isHR ? ` (${formatHR(intensity.aerobic)})` : ""}\n\nRun the day before to keep rhythm. Stay relaxed`,
        workoutType: "recovery",
        distance: 3
      },
      { 
        name: "Race Day", 
        description: `Race Day\n50mi\n\nGOOD LUCK\nHAVE FUN\nDON'T DIE`,
        workoutType: "race",
        distance: 50
      },
    ];
  }
  
  // Default: empty week (all rest days)
  return [];
}
