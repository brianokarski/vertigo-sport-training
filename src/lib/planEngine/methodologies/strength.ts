/**
 * Strength Training Module for Runners
 * 
 * PT-recommended single-leg focused routine that complements running training.
 * Can be added as an overlay to any running plan.
 * 
 * See /knowledge/strength-training/RUNNERS.md for full documentation.
 */

import type { DayWorkout, WorkoutType } from "../types";

// ============================================================================
// STRENGTH WORKOUT DESCRIPTION
// ============================================================================

export function buildStrengthWorkout(): { name: string; description: string } {
  return {
    name: "Runner Strength",
    description: `Strength

Warm-up
- 5m light jog or dynamic stretches

Main Set
1. Single Leg Squats: 3 x 12 each leg @ 45 lb
2. Single Leg RDL: 3 x 8 each leg @ 45 lb
3. Single Leg Calf Raises: 3 x 12 each leg @ 45 lb
4. Monster Walks: 2 x 30 sec
5. Glute Stretches: 2 x 30 sec each side

Notes
- Focus on form over weight
- Single-leg work corrects imbalances
- Total time: ~25-30 minutes`,
  };
}

// ============================================================================
// STRENGTH INTEGRATION
// ============================================================================

/**
 * Determines the best day for strength training in a given week
 * 
 * Priority:
 * 1. Easy run days (after the run)
 * 2. Recovery run days
 * 3. Rest days (as a light activity)
 * 
 * Avoid:
 * - Day before long run
 * - Day before quality session
 * - Long run day
 * - Quality session day
 */
export function findBestStrengthDay(
  weekDays: DayWorkout[],
  longRunDayIndex: number = 6, // Sunday by default
  qualityDayIndices: number[] = [2, 5] // Wed, Sat by default
): number | null {
  // Get day indices for each workout type
  const daysByType: Record<string, number[]> = {};
  
  weekDays.forEach((day, idx) => {
    const type = day.workoutType;
    if (!daysByType[type]) daysByType[type] = [];
    daysByType[type].push(idx);
  });
  
  // Avoid days before quality/long runs and quality/long run days themselves
  const avoidIndices = new Set<number>();
  avoidIndices.add(longRunDayIndex);
  avoidIndices.add((longRunDayIndex - 1 + 7) % 7); // Day before long run
  qualityDayIndices.forEach(i => {
    avoidIndices.add(i);
    avoidIndices.add((i - 1 + 7) % 7); // Day before quality
  });
  
  // Priority 1: Easy GA days not in avoid list
  const gaDays = daysByType["general_aerobic"] || [];
  for (const d of gaDays) {
    if (!avoidIndices.has(d)) return d;
  }
  
  // Priority 2: Recovery days
  const recDays = daysByType["recovery"] || [];
  for (const d of recDays) {
    if (!avoidIndices.has(d)) return d;
  }
  
  // Priority 3: Rest days (strength as light activity)
  const restDays = daysByType["rest"] || [];
  for (const d of restDays) {
    if (!avoidIndices.has(d)) return d;
  }
  
  return null;
}

/**
 * Add strength training to a weekly schedule
 * 
 * @param weekDays - Array of workouts for the week
 * @param sessionsPerWeek - 1 or 2 strength sessions
 * @param phase - Training phase (affects volume)
 * @returns Updated array of workouts with strength added
 */
export function addStrengthToWeek(
  weekDays: DayWorkout[],
  sessionsPerWeek: 1 | 2 = 1,
  phase: "base" | "build" | "peak" | "taper" | "race" = "build"
): DayWorkout[] {
  // No strength during race week
  if (phase === "race") return weekDays;
  
  // Reduced strength during taper
  if (phase === "taper") {
    sessionsPerWeek = 1;
  }
  
  const result = [...weekDays];
  const strengthWorkout = buildStrengthWorkout();
  
  // Find best days for strength
  const longRunIdx = weekDays.findIndex(d => 
    d.workoutType === "endurance" || 
    d.workoutType === "trail_long_run" ||
    d.name.toLowerCase().includes("long run")
  );
  
  const qualityIndices = weekDays
    .map((d, i) => ({ d, i }))
    .filter(({ d }) => 
      d.workoutType === "tempo" || 
      d.workoutType === "speed" ||
      d.workoutType === "hill_strength" ||
      d.name.toLowerCase().includes("interval") ||
      d.name.toLowerCase().includes("tempo")
    )
    .map(({ i }) => i);
  
  // Find up to sessionsPerWeek good days
  const strengthDays: number[] = [];
  
  // Start by finding the single best day
  const firstDay = findBestStrengthDay(weekDays, longRunIdx, qualityIndices);
  if (firstDay !== null) {
    strengthDays.push(firstDay);
  }
  
  // If we need 2 sessions, find another day
  if (sessionsPerWeek === 2 && firstDay !== null) {
    // Exclude the first day from candidates
    const remaining = weekDays.filter((_, i) => i !== firstDay);
    const secondDay = findBestStrengthDay(remaining, longRunIdx, [...qualityIndices, firstDay]);
    if (secondDay !== null) {
      // Adjust index since we filtered
      const adjustedIdx = secondDay >= firstDay ? secondDay + 1 : secondDay;
      strengthDays.push(adjustedIdx);
    }
  }
  
  // Add strength workouts to the selected days
  for (const dayIdx of strengthDays) {
    const existingWorkout = result[dayIdx];
    
    if (existingWorkout.workoutType === "rest") {
      // Replace rest day with strength
      result[dayIdx] = {
        ...existingWorkout,
        name: strengthWorkout.name,
        description: strengthWorkout.description,
        workoutType: "strength" as WorkoutType,
        distance: 0,
      };
    } else {
      // Append strength to existing workout description
      result[dayIdx] = {
        ...existingWorkout,
        name: `${existingWorkout.name} + Strength`,
        description: `${existingWorkout.description}\n\n---\n\n${strengthWorkout.description}`,
      };
    }
  }
  
  return result;
}

// ============================================================================
// STANDALONE STRENGTH WORKOUT
// ============================================================================

export function createStrengthEvent(date: string): DayWorkout {
  const workout = buildStrengthWorkout();
  
  return {
    date,
    name: workout.name,
    description: workout.description,
    workoutType: "strength" as WorkoutType,
    distance: 0,
  };
}

export const strengthModule = {
  buildWorkout: buildStrengthWorkout,
  addToWeek: addStrengthToWeek,
  findBestDay: findBestStrengthDay,
  createEvent: createStrengthEvent,
};
