export type WorkoutType =
  | 'rest'
  | 'recovery'
  | 'ga'
  | 'ga-strides'
  | 'endurance'
  | 'lt'
  | 'vo2max'
  | 'mp'
  | 'medium-long'
  | 'long'
  | 'trail-long'
  | 'race'
  | 'tune-up'
  | 'dress-rehearsal'

export type TrailSpec = {
  terrain: string
  vertTarget: number
  notes?: string
}

export type Workout = {
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'
  type: WorkoutType
  title: string
  distance?: number
  description?: string
  trail?: TrailSpec
}

export type Phase =
  | 'Extended Endurance'
  | 'Endurance'
  | 'LT + Endurance'
  | 'Race Prep'
  | 'Taper'
  | 'Base'
  | 'Build'
  | 'Peak'

export type Week = {
  weekNumber: number
  dateRange: string
  phase: Phase
  targetMiles: number
  workouts: Workout[]
}

export type Race = {
  name: string
  date: string
  distance: string
  elevation: string
}

export type TrainingPlan = {
  name: string
  athlete: string
  race?: Race
  startDate: string
  weeks: Week[]
}
