import type { TrainingPlan } from './types'

// Pfitz Base Building to 60mpw (10 weeks)
// Synced from Intervals.icu — athlete i424446
// Progressive aerobic base: GA + Endurance → add Strides → add LT
// Monday rest. Long run Sunday. 6 running days/week at higher volumes.

export const PFITZ_BASE_60_PLAN: TrainingPlan = {
  name: 'Pfitz Base 60',
  athlete: 'Brian Okarski',
  startDate: '2026-02-09',
  weeks: [
    // ──────────────────────────────────────────────
    // PHASE 1: BASE (Weeks 1-3)
    // Build aerobic base with GA + Endurance only.
    // ──────────────────────────────────────────────
    {
      weekNumber: 1,
      dateRange: 'Feb 9 – Feb 15',
      phase: 'Base',
      targetMiles: 21,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'ga', title: 'General Aerobic (8mi)', distance: 8, description: '70-81% HR' },
        { day: 'Wed', type: 'ga', title: 'General Aerobic (4mi)', distance: 4, description: '70-81% HR' },
        { day: 'Thu', type: 'endurance', title: 'Endurance (9mi)', distance: 9, description: '74-84% HR' },
        { day: 'Fri', type: 'rest', title: 'Rest' },
        { day: 'Sat', type: 'rest', title: 'Rest' },
        { day: 'Sun', type: 'rest', title: 'Rest' },
      ],
    },
    {
      weekNumber: 2,
      dateRange: 'Feb 16 – Feb 22',
      phase: 'Base',
      targetMiles: 15,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'rest', title: 'Rest' },
        { day: 'Wed', type: 'ga', title: 'General Aerobic (4mi)', distance: 4, description: '70-81% HR' },
        { day: 'Thu', type: 'rest', title: 'Rest' },
        { day: 'Fri', type: 'rest', title: 'Rest' },
        { day: 'Sat', type: 'rest', title: 'Rest' },
        { day: 'Sun', type: 'endurance', title: 'Endurance (11mi)', distance: 11, description: '74-84% HR, ramp effort' },
      ],
    },
    {
      weekNumber: 3,
      dateRange: 'Feb 23 – Mar 1',
      phase: 'Base',
      targetMiles: 37,
      workouts: [
        { day: 'Mon', type: 'ga', title: 'General Aerobic (3mi)', distance: 3, description: '70-81% HR' },
        { day: 'Tue', type: 'ga', title: 'General Aerobic (5mi)', distance: 5, description: '70-81% HR' },
        { day: 'Wed', type: 'ga', title: 'General Aerobic (4mi)', distance: 4, description: '70-81% HR' },
        { day: 'Thu', type: 'endurance', title: 'Endurance (8mi)', distance: 8, description: '74-84% HR' },
        { day: 'Fri', type: 'rest', title: 'Rest' },
        { day: 'Sat', type: 'ga', title: 'General Aerobic (5mi)', distance: 5, description: '70-81% HR' },
        { day: 'Sun', type: 'endurance', title: 'Endurance (12mi)', distance: 12, description: '74-84% HR' },
      ],
    },
    // ──────────────────────────────────────────────
    // PHASE 2: BUILD (Weeks 4-7)
    // Add strides and LT runs. Volume climbs.
    // ──────────────────────────────────────────────
    {
      weekNumber: 4,
      dateRange: 'Mar 2 – Mar 8',
      phase: 'Build',
      targetMiles: 38,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'ga', title: 'General Aerobic (7mi)', distance: 7, description: '70-81% HR' },
        { day: 'Wed', type: 'ga', title: 'General Aerobic (5mi)', distance: 5, description: '70-81% HR' },
        { day: 'Thu', type: 'endurance', title: 'Endurance (9mi)', distance: 9, description: '74-84% HR' },
        { day: 'Fri', type: 'rest', title: 'Rest' },
        { day: 'Sat', type: 'lt', title: 'Lactate Threshold (4mi)', distance: 4, description: 'Warmup 2mi → 20min tempo (80-91% HR) → Cooldown 2mi' },
        { day: 'Sun', type: 'endurance', title: 'Endurance (13mi)', distance: 13, description: '74-84% HR' },
      ],
    },
    {
      weekNumber: 5,
      dateRange: 'Mar 9 – Mar 15',
      phase: 'Build',
      targetMiles: 46,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'ga', title: 'General Aerobic (8mi)', distance: 8, description: '70-81% HR' },
        { day: 'Wed', type: 'ga', title: 'General Aerobic (5mi)', distance: 5, description: '70-81% HR' },
        { day: 'Thu', type: 'endurance', title: 'Endurance (10mi)', distance: 10, description: '74-84% HR' },
        { day: 'Fri', type: 'recovery', title: 'Recovery (3mi)', distance: 3, description: '<76% HR' },
        { day: 'Sat', type: 'ga-strides', title: 'GA + Speed (7mi)', distance: 7, description: '5.7mi GA (70-81% HR) + 8×0.1mi strides (80-91% HR)' },
        { day: 'Sun', type: 'endurance', title: 'Endurance (13mi)', distance: 13, description: '74-84% HR' },
      ],
    },
    {
      weekNumber: 6,
      dateRange: 'Mar 16 – Mar 22',
      phase: 'Build',
      targetMiles: 47,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'ga', title: 'General Aerobic (9mi)', distance: 9, description: '70-81% HR' },
        { day: 'Wed', type: 'ga', title: 'General Aerobic (5mi)', distance: 5, description: '70-81% HR' },
        { day: 'Thu', type: 'endurance', title: 'Endurance (11mi)', distance: 11, description: '74-84% HR' },
        { day: 'Fri', type: 'recovery', title: 'Recovery (4mi)', distance: 4, description: '<76% HR' },
        { day: 'Sat', type: 'lt', title: 'Lactate Threshold (5mi)', distance: 5, description: 'Warmup 2mi → 22min tempo (80-91% HR) → Cooldown 2.7mi' },
        { day: 'Sun', type: 'endurance', title: 'Endurance (13mi)', distance: 13, description: '74-84% HR' },
      ],
    },
    {
      weekNumber: 7,
      dateRange: 'Mar 23 – Mar 29',
      phase: 'Build',
      targetMiles: 52,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'ga', title: 'General Aerobic (10mi)', distance: 10, description: '70-81% HR' },
        { day: 'Wed', type: 'ga', title: 'General Aerobic (5mi)', distance: 5, description: '70-81% HR' },
        { day: 'Thu', type: 'endurance', title: 'Endurance (12mi)', distance: 12, description: '74-84% HR' },
        { day: 'Fri', type: 'recovery', title: 'Recovery (4mi)', distance: 4, description: '<76% HR' },
        { day: 'Sat', type: 'ga-strides', title: 'GA + Speed (7mi)', distance: 7, description: '5.7mi GA (70-81% HR) + 8×0.1mi strides (80-91% HR)' },
        { day: 'Sun', type: 'endurance', title: 'Endurance (14mi)', distance: 14, description: '74-84% HR' },
      ],
    },
    // ──────────────────────────────────────────────
    // PHASE 3: PEAK (Weeks 8-10)
    // Peak volume. Longer LT and GA+Speed sessions.
    // ──────────────────────────────────────────────
    {
      weekNumber: 8,
      dateRange: 'Mar 30 – Apr 5',
      phase: 'Peak',
      targetMiles: 52,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'ga', title: 'General Aerobic (10mi)', distance: 10, description: '70-81% HR' },
        { day: 'Wed', type: 'ga', title: 'General Aerobic (6mi)', distance: 6, description: '70-81% HR' },
        { day: 'Thu', type: 'endurance', title: 'Endurance (12mi)', distance: 12, description: '74-84% HR' },
        { day: 'Fri', type: 'recovery', title: 'Recovery (5mi)', distance: 5, description: '<76% HR' },
        { day: 'Sat', type: 'lt', title: 'Lactate Threshold (5mi)', distance: 5, description: 'Warmup 2mi → 24min tempo (80-91% HR) → Cooldown 3.4mi' },
        { day: 'Sun', type: 'endurance', title: 'Endurance (14mi)', distance: 14, description: '74-84% HR' },
      ],
    },
    {
      weekNumber: 9,
      dateRange: 'Apr 6 – Apr 12',
      phase: 'Peak',
      targetMiles: 56,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'ga', title: 'General Aerobic (10mi)', distance: 10, description: '70-81% HR' },
        { day: 'Wed', type: 'ga', title: 'General Aerobic (6mi)', distance: 6, description: '70-81% HR' },
        { day: 'Thu', type: 'endurance', title: 'Endurance (12mi)', distance: 12, description: '74-84% HR' },
        { day: 'Fri', type: 'recovery', title: 'Recovery (5mi)', distance: 5, description: '<76% HR' },
        { day: 'Sat', type: 'ga-strides', title: 'GA + Speed (9mi)', distance: 9, description: '7.5mi GA (70-81% HR) + 10×0.1mi strides (80-91% HR)' },
        { day: 'Sun', type: 'endurance', title: 'Endurance (14mi)', distance: 14, description: '74-84% HR' },
      ],
    },
    {
      weekNumber: 10,
      dateRange: 'Apr 13 – Apr 19',
      phase: 'Peak',
      targetMiles: 60,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'ga', title: 'General Aerobic (11mi)', distance: 11, description: '70-81% HR' },
        { day: 'Wed', type: 'ga', title: 'General Aerobic (7mi)', distance: 7, description: '70-81% HR' },
        { day: 'Thu', type: 'endurance', title: 'Endurance (12mi)', distance: 12, description: '74-84% HR' },
        { day: 'Fri', type: 'recovery', title: 'Recovery (6mi)', distance: 6, description: '<76% HR' },
        { day: 'Sat', type: 'ga-strides', title: 'GA + Speed (10mi)', distance: 10, description: '8.5mi GA (70-81% HR) + 10×0.1mi strides (80-91% HR)' },
        { day: 'Sun', type: 'endurance', title: 'Endurance (14mi)', distance: 14, description: '74-84% HR' },
      ],
    },
  ],
}
