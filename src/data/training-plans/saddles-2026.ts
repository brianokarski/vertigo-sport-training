import type { TrainingPlan } from './types'

// Pfitz 22/66 — Saddles 50 (Oct 3, 2026)
// 4 extended endurance weeks + 18-week Pfitz 18/66 adapted for ultra
// Intensity OR vert, never both. Weekday quality stays flat. Sunday long runs get trail + vert.
// Race: 50mi, 6,100ft gain. Two main climbs: miles 5-15 (sustained to 7,400ft), miles 27-30 (to 6,300ft).

export const SADDLES_2026_PLAN: TrainingPlan = {
  name: 'Pfitz 22/66',
  athlete: 'Brian Okarski',
  race: {
    name: 'Saddles 50',
    date: '2026-10-03',
    distance: '50 mi',
    elevation: '6,100 ft',
  },
  startDate: '2026-05-11',
  weeks: [
    // ──────────────────────────────────────────────
    // PHASE 1: EXTENDED ENDURANCE (Weeks 1-4)
    // Transition from base building to race block.
    // Introduce trail long runs with modest vert.
    // ──────────────────────────────────────────────
    {
      weekNumber: 1,
      dateRange: 'May 11 – May 17',
      phase: 'Extended Endurance',
      targetMiles: 30,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'ga', title: 'General Aerobic (7mi)', distance: 7, description: '70-81% HR, flat route' },
        { day: 'Wed', type: 'recovery', title: 'Recovery (4mi)', distance: 4, description: '<76% HR, easy effort' },
        { day: 'Thu', type: 'ga', title: 'General Aerobic (6mi)', distance: 6, description: '70-81% HR' },
        { day: 'Fri', type: 'rest', title: 'Rest' },
        { day: 'Sat', type: 'recovery', title: 'Recovery (6mi)', distance: 6, description: '<76% HR, easy effort' },
        { day: 'Sun', type: 'trail-long', title: 'Trail Long Run (7mi)', distance: 7, description: '74-84% HR, easy trail effort', trail: { terrain: 'Rolling fire roads or gentle singletrack', vertTarget: 800, notes: 'Climbs: 70-76% HR, power hike >15% grade. Flats: 74-80% HR. Descents: let HR drop, use as recovery. Get comfortable on dirt.' } },
      ],
    },
    {
      weekNumber: 2,
      dateRange: 'May 18 – May 24',
      phase: 'Extended Endurance',
      targetMiles: 34,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'ga-strides', title: 'GA + Strides (7mi)', distance: 7, description: '70-81% HR with 6×100m strides' },
        { day: 'Wed', type: 'recovery', title: 'Recovery (5mi)', distance: 5, description: '<76% HR' },
        { day: 'Thu', type: 'endurance', title: 'Endurance (7mi)', distance: 7, description: '74-84% HR' },
        { day: 'Fri', type: 'rest', title: 'Rest' },
        { day: 'Sat', type: 'recovery', title: 'Recovery (7mi)', distance: 7, description: '<76% HR' },
        { day: 'Sun', type: 'trail-long', title: 'Trail Long Run (8mi)', distance: 8, description: '74-84% HR, moderate trail', trail: { terrain: 'Singletrack with some climbing', vertTarget: 1000, notes: 'Climbs: 70-76% HR, power hike >15% grade. Flats: 74-80% HR. Practice steady effort — no surging on climbs.' } },
      ],
    },
    {
      weekNumber: 3,
      dateRange: 'May 25 – May 31',
      phase: 'Extended Endurance',
      targetMiles: 38,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'ga', title: 'General Aerobic (7mi)', distance: 7, description: '70-81% HR' },
        { day: 'Wed', type: 'recovery', title: 'Recovery (5mi)', distance: 5, description: '<76% HR' },
        { day: 'Thu', type: 'endurance', title: 'Endurance (8mi)', distance: 8, description: '74-84% HR' },
        { day: 'Fri', type: 'recovery', title: 'Recovery (3mi)', distance: 3, description: '<76% HR, easy shakeout' },
        { day: 'Sat', type: 'recovery', title: 'Recovery (5mi)', distance: 5, description: '<76% HR' },
        { day: 'Sun', type: 'trail-long', title: 'Trail Long Run (10mi)', distance: 10, description: '74-84% HR, building vert', trail: { terrain: 'Rolling singletrack with sustained climb', vertTarget: 1200, notes: 'Climbs: 70-76% HR, power hike >15%. Flats: 74-80% HR. Find a route with one sustained 20-30 min climb. Practice even effort.' } },
      ],
    },
    {
      weekNumber: 4,
      dateRange: 'Jun 1 – Jun 7',
      phase: 'Extended Endurance',
      targetMiles: 42,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'ga-strides', title: 'GA + Strides (8mi)', distance: 8, description: '70-81% HR with 8×100m strides' },
        { day: 'Wed', type: 'recovery', title: 'Recovery (5mi)', distance: 5, description: '<76% HR' },
        { day: 'Thu', type: 'endurance', title: 'Endurance (9mi)', distance: 9, description: '74-84% HR' },
        { day: 'Fri', type: 'recovery', title: 'Recovery (3mi)', distance: 3, description: '<76% HR, easy shakeout' },
        { day: 'Sat', type: 'recovery', title: 'Recovery (5mi)', distance: 5, description: '<76% HR' },
        { day: 'Sun', type: 'trail-long', title: 'Trail Long Run (12mi)', distance: 12, description: '74-84% HR, progressive vert', trail: { terrain: 'Mountain trail with multiple climbs', vertTarget: 1500, notes: 'Climbs: 70-76% HR, power hike >15%. Flats: 74-80% HR. Descents: short steps, slight forward lean, let HR drop. Two moderate climbs.' } },
      ],
    },

    // ──────────────────────────────────────────────
    // PHASE 2: ENDURANCE (Weeks 5-10)
    // Pfitz 18/66 weeks 1-6. LT introduced.
    // Trail long runs continue with progressive vert.
    // ──────────────────────────────────────────────
    {
      weekNumber: 5,
      dateRange: 'Jun 8 – Jun 14',
      phase: 'Endurance',
      targetMiles: 47,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'lt', title: 'LT Run (10mi w/ 4mi @ 15K–HM pace)', distance: 10, description: '3mi warm-up, 4mi @ 80-91% HR, 3mi cool-down' },
        { day: 'Wed', type: 'recovery', title: 'Recovery (4mi)', distance: 4, description: '<76% HR' },
        { day: 'Thu', type: 'endurance', title: 'Endurance (10mi)', distance: 10, description: '74-84% HR' },
        { day: 'Fri', type: 'recovery', title: 'Recovery (4mi)', distance: 4, description: '<76% HR' },
        { day: 'Sat', type: 'recovery', title: 'Recovery (5mi)', distance: 5, description: '<76% HR' },
        { day: 'Sun', type: 'trail-long', title: 'Trail Long Run (14mi)', distance: 14, description: '74-84% HR', trail: { terrain: 'Mixed trail with rolling climbs', vertTarget: 1800, notes: 'Climbs: 70-76% HR, power hike >15%. Flats: 74-80% HR. Don\'t surge on climbs. Practice fueling every 45 min.' } },
      ],
    },
    {
      weekNumber: 6,
      dateRange: 'Jun 15 – Jun 21',
      phase: 'Endurance',
      targetMiles: 51,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'ga-strides', title: 'GA + Strides (9mi)', distance: 9, description: '70-81% HR with 8×100m strides' },
        { day: 'Wed', type: 'recovery', title: 'Recovery (5mi)', distance: 5, description: '<76% HR' },
        { day: 'Thu', type: 'endurance', title: 'Endurance (11mi)', distance: 11, description: '74-84% HR' },
        { day: 'Fri', type: 'recovery', title: 'Recovery (5mi)', distance: 5, description: '<76% HR' },
        { day: 'Sat', type: 'recovery', title: 'Recovery (6mi)', distance: 6, description: '<76% HR' },
        { day: 'Sun', type: 'trail-long', title: 'Trail Medium-Long (15mi)', distance: 15, description: '74-84% HR', trail: { terrain: 'Sustained climbing with technical descent', vertTarget: 2000, notes: 'Climbs: 70-76% HR, power hike >15%. Flats: 74-80% HR. Descents: stay light on feet, use arms for balance, let HR drop.' } },
      ],
    },
    {
      weekNumber: 7,
      dateRange: 'Jun 22 – Jun 28',
      phase: 'Endurance',
      targetMiles: 55,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'ga', title: 'General Aerobic (10mi)', distance: 10, description: '70-81% HR' },
        { day: 'Wed', type: 'recovery', title: 'Recovery (6mi)', distance: 6, description: '<76% HR' },
        { day: 'Thu', type: 'lt', title: 'LT Run (10mi w/ 5mi @ 15K–HM pace)', distance: 10, description: '2.5mi warm-up, 5mi @ 80-91% HR, 2.5mi cool-down' },
        { day: 'Fri', type: 'recovery', title: 'Recovery (5mi)', distance: 5, description: '<76% HR' },
        { day: 'Sat', type: 'recovery', title: 'Recovery (7mi)', distance: 7, description: '<76% HR' },
        { day: 'Sun', type: 'trail-long', title: 'Trail Long Run (17mi)', distance: 17, description: '74-84% HR', trail: { terrain: 'Mountain trail — sustained climb + rolling', vertTarget: 2200, notes: 'Climbs: 70-76% HR, power hike >15%. Flats: 74-80% HR. One big climb (30-40 min). Practice eating on the move.' } },
      ],
    },
    {
      weekNumber: 8,
      dateRange: 'Jun 29 – Jul 5',
      phase: 'Endurance',
      targetMiles: 58,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'ga-strides', title: 'GA + Strides (10mi)', distance: 10, description: '70-81% HR with 8×100m strides' },
        { day: 'Wed', type: 'recovery', title: 'Recovery (6mi)', distance: 6, description: '<76% HR' },
        { day: 'Thu', type: 'endurance', title: 'Endurance (12mi)', distance: 12, description: '74-84% HR' },
        { day: 'Fri', type: 'recovery', title: 'Recovery (5mi)', distance: 5, description: '<76% HR' },
        { day: 'Sat', type: 'recovery', title: 'Recovery (7mi)', distance: 7, description: '<76% HR' },
        { day: 'Sun', type: 'trail-long', title: 'Trail Long Run (18mi)', distance: 18, description: '74-84% HR', trail: { terrain: 'Moderate mountain trail with multiple climbs', vertTarget: 2500, notes: 'Climbs: 70-76% HR, power hike >15%. Flats: 74-80% HR. Descents: controlled, short steps. Race sim pacing — conservative on climbs.' } },
      ],
    },
    {
      weekNumber: 9,
      dateRange: 'Jul 6 – Jul 12',
      phase: 'Endurance',
      targetMiles: 61,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'lt', title: 'LT Run (11mi w/ 5mi @ 15K–HM pace)', distance: 11, description: '3mi warm-up, 5mi @ 80-91% HR, 3mi cool-down' },
        { day: 'Wed', type: 'recovery', title: 'Recovery (6mi)', distance: 6, description: '<76% HR' },
        { day: 'Thu', type: 'endurance', title: 'Endurance (12mi)', distance: 12, description: '74-84% HR' },
        { day: 'Fri', type: 'recovery', title: 'Recovery (6mi)', distance: 6, description: '<76% HR' },
        { day: 'Sat', type: 'recovery', title: 'Recovery (8mi)', distance: 8, description: '<76% HR' },
        { day: 'Sun', type: 'trail-long', title: 'Trail Long Run (18mi)', distance: 18, description: '74-84% HR', trail: { terrain: 'Rolling mountain trail', vertTarget: 2500, notes: 'Climbs: 70-76% HR. Flats: 74-80% HR. Practice race nutrition — aim for 200-250 cal/hr. Test what works.' } },
      ],
    },
    {
      weekNumber: 10,
      dateRange: 'Jul 13 – Jul 19',
      phase: 'Endurance',
      targetMiles: 52,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'ga-strides', title: 'GA + Strides (9mi)', distance: 9, description: '70-81% HR with 6×100m strides' },
        { day: 'Wed', type: 'recovery', title: 'Recovery (6mi)', distance: 6, description: '<76% HR' },
        { day: 'Thu', type: 'endurance', title: 'Endurance (10mi)', distance: 10, description: '74-84% HR' },
        { day: 'Fri', type: 'recovery', title: 'Recovery (5mi)', distance: 5, description: '<76% HR' },
        { day: 'Sat', type: 'recovery', title: 'Recovery (8mi)', distance: 8, description: '<76% HR' },
        { day: 'Sun', type: 'trail-long', title: 'Trail Medium-Long (14mi)', distance: 14, description: '74-84% HR — recovery week', trail: { terrain: 'Easy-moderate trail, nothing technical', vertTarget: 1600, notes: 'Recovery week. All effort 70-76% HR. Keep it easy. Enjoy the trail.' } },
      ],
    },

    // ──────────────────────────────────────────────
    // PHASE 3: LT + ENDURANCE (Weeks 11-16)
    // Pfitz 18/66 weeks 7-12. Quality intensifies.
    // Peak mileage weeks. Trail vert peaks.
    // ──────────────────────────────────────────────
    {
      weekNumber: 11,
      dateRange: 'Jul 20 – Jul 26',
      phase: 'LT + Endurance',
      targetMiles: 62,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'lt', title: 'LT Run (12mi w/ 6mi @ 15K–HM pace)', distance: 12, description: '3mi warm-up, 6mi @ 80-91% HR, 3mi cool-down' },
        { day: 'Wed', type: 'recovery', title: 'Recovery (5mi)', distance: 5, description: '<76% HR' },
        { day: 'Thu', type: 'medium-long', title: 'Medium-Long Run (13mi)', distance: 13, description: '74-84% HR' },
        { day: 'Fri', type: 'recovery', title: 'Recovery (4mi)', distance: 4, description: '<76% HR' },
        { day: 'Sat', type: 'ga-strides', title: 'GA + Strides (8mi)', distance: 8, description: '70-81% HR with 8×100m strides' },
        { day: 'Sun', type: 'trail-long', title: 'Trail Long Run (20mi)', distance: 20, description: '74-84% HR', trail: { terrain: 'Mountain trail with sustained climbing', vertTarget: 3200, notes: 'Climbs: 70-76% HR, power hike >15%. Flats: 74-80% HR. Back-to-back quality. Simulate mid-race fatigue. Practice aid station routine.' } },
      ],
    },
    {
      weekNumber: 12,
      dateRange: 'Jul 27 – Aug 2',
      phase: 'LT + Endurance',
      targetMiles: 66,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'recovery', title: 'Recovery + Strides (7mi)', distance: 7, description: '<76% HR with 6×100m strides' },
        { day: 'Wed', type: 'medium-long', title: 'Medium-Long Run (14mi)', distance: 14, description: '74-84% HR' },
        { day: 'Thu', type: 'recovery', title: 'Recovery (5mi)', distance: 5, description: '<76% HR' },
        { day: 'Fri', type: 'lt', title: 'LT Run (12mi w/ 7mi @ 15K–HM pace)', distance: 12, description: '2.5mi warm-up, 7mi @ 80-91% HR, 2.5mi cool-down' },
        { day: 'Sat', type: 'recovery', title: 'Recovery (6mi)', distance: 6, description: '<76% HR' },
        { day: 'Sun', type: 'trail-long', title: 'Trail Long Run (22mi)', distance: 22, description: '74-84% HR — peak long run', trail: { terrain: 'Mountain out-and-back or loop with major climbing', vertTarget: 4000, notes: 'Climbs: 70-76% HR, power hike >15%. Flats: 74-80% HR. Peak long run. Full race sim: pack, nutrition, gear. Two sustained climbs.' } },
      ],
    },
    {
      weekNumber: 13,
      dateRange: 'Aug 3 – Aug 9',
      phase: 'LT + Endurance',
      targetMiles: 60,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'recovery', title: 'Recovery (8mi)', distance: 8, description: '<76% HR' },
        { day: 'Wed', type: 'medium-long', title: 'Medium-Long Run (14mi)', distance: 14, description: '74-84% HR' },
        { day: 'Thu', type: 'recovery', title: 'Recovery (6mi)', distance: 6, description: '<76% HR' },
        { day: 'Fri', type: 'recovery', title: 'Recovery (6mi)', distance: 6, description: '<76% HR' },
        { day: 'Sat', type: 'ga-strides', title: 'GA + Strides (8mi)', distance: 8, description: '70-81% HR with 8×100m strides' },
        { day: 'Sun', type: 'trail-long', title: 'Trail MP Long Run (18mi w/ 10mi @ MP)', distance: 18, description: '10mi at marathon pace on trail', trail: { terrain: 'Rolling trail with mix of climb and flat', vertTarget: 3000, notes: 'MP sections on flats only: 80-84% HR. Climbs: 70-76% HR. Practice pushing on fatigued legs.' } },
      ],
    },
    {
      weekNumber: 14,
      dateRange: 'Aug 10 – Aug 16',
      phase: 'LT + Endurance',
      targetMiles: 58,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'ga', title: 'General Aerobic (10mi)', distance: 10, description: '70-81% HR' },
        { day: 'Wed', type: 'vo2max', title: 'VO2max (10mi w/ 5×800m @ 5K pace)', distance: 10, description: '2mi warm-up, 5×800m @ 94-98% HR, jog 50-90% interval time, 2mi cool-down' },
        { day: 'Thu', type: 'recovery', title: 'Recovery (6mi)', distance: 6, description: '<76% HR' },
        { day: 'Fri', type: 'recovery', title: 'Recovery (6mi)', distance: 6, description: '<76% HR' },
        { day: 'Sat', type: 'ga-strides', title: 'GA + Strides (10mi)', distance: 10, description: '70-81% HR with 8×100m strides' },
        { day: 'Sun', type: 'trail-long', title: 'Trail Medium-Long (16mi)', distance: 16, description: '74-84% HR', trail: { terrain: 'Technical singletrack with moderate vert', vertTarget: 2800, notes: 'Climbs: 70-76% HR. Flats: 74-80% HR. Descents: short quick steps on rocky terrain. Practice technical footing.' } },
      ],
    },
    {
      weekNumber: 15,
      dateRange: 'Aug 17 – Aug 23',
      phase: 'LT + Endurance',
      targetMiles: 66,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'recovery', title: 'Recovery + Strides (7mi)', distance: 7, description: '<76% HR with 6×100m strides' },
        { day: 'Wed', type: 'lt', title: 'LT Run (13mi w/ 8mi @ 15K–HM pace)', distance: 13, description: '2.5mi warm-up, 8mi @ 80-91% HR, 2.5mi cool-down' },
        { day: 'Thu', type: 'recovery', title: 'Recovery (5mi)', distance: 5, description: '<76% HR' },
        { day: 'Fri', type: 'medium-long', title: 'Medium-Long Run (13mi)', distance: 13, description: '74-84% HR' },
        { day: 'Sat', type: 'recovery', title: 'Recovery (6mi)', distance: 6, description: '<76% HR' },
        { day: 'Sun', type: 'trail-long', title: 'Trail Long Run (22mi)', distance: 22, description: '74-84% HR — peak long run', trail: { terrain: 'Course-similar profile: sustained climb early, rolling middle, descent finish', vertTarget: 4500, notes: 'PEAK VERT. Climbs: 70-76% HR, power hike >15%. Flats: 74-80% HR. Simulate Saddles — big climb first third, manage effort on rolling terrain.' } },
      ],
    },
    {
      weekNumber: 16,
      dateRange: 'Aug 24 – Aug 30',
      phase: 'LT + Endurance',
      targetMiles: 55,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'ga-strides', title: 'GA + Strides (10mi)', distance: 10, description: '70-81% HR with 6×100m strides' },
        { day: 'Wed', type: 'recovery', title: 'Recovery (6mi)', distance: 6, description: '<76% HR' },
        { day: 'Thu', type: 'endurance', title: 'Endurance (12mi)', distance: 12, description: '74-84% HR' },
        { day: 'Fri', type: 'recovery', title: 'Recovery (5mi)', distance: 5, description: '<76% HR' },
        { day: 'Sat', type: 'recovery', title: 'Recovery (8mi)', distance: 8, description: '<76% HR' },
        { day: 'Sun', type: 'trail-long', title: 'Trail Medium-Long (14mi)', distance: 14, description: '74-84% HR — down week', trail: { terrain: 'Easy trail, nothing technical', vertTarget: 1800, notes: 'Recovery week. All effort 70-76% HR. Keep it mellow before race prep.' } },
      ],
    },

    // ──────────────────────────────────────────────
    // PHASE 4: RACE PREP (Weeks 17-20)
    // Pfitz 18/66 weeks 13-16. VO2max introduced.
    // Tune-up races. Vert maintenance, not building.
    // ──────────────────────────────────────────────
    {
      weekNumber: 17,
      dateRange: 'Aug 31 – Sep 6',
      phase: 'Race Prep',
      targetMiles: 60,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'vo2max', title: 'VO2max (9mi w/ 5×600m @ 5K pace)', distance: 9, description: '2mi warm-up, 5×600m @ 94-98% HR, jog 50-90% interval time, 2mi cool-down' },
        { day: 'Wed', type: 'medium-long', title: 'Medium-Long Run (13mi)', distance: 13, description: '74-84% HR' },
        { day: 'Thu', type: 'recovery', title: 'Recovery (4mi)', distance: 4, description: '<76% HR' },
        { day: 'Fri', type: 'recovery', title: 'Recovery + Strides (6mi)', distance: 6, description: '<76% HR with 6×100m strides' },
        { day: 'Sat', type: 'tune-up', title: 'Tune-up Race 8K-15K (10mi total)', distance: 10, description: 'Warm up, race effort, cool down. Total ~10mi.' },
        { day: 'Sun', type: 'trail-long', title: 'Trail Long Run (18mi)', distance: 18, description: '74-84% HR', trail: { terrain: 'Course-similar terrain', vertTarget: 3500, notes: 'Climbs: 70-76% HR. Flats: 74-80% HR. Maintain vert fitness. Practice race-day gear and nutrition plan.' } },
      ],
    },
    {
      weekNumber: 18,
      dateRange: 'Sep 7 – Sep 13',
      phase: 'Race Prep',
      targetMiles: 62,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'ga', title: 'General Aerobic (9mi)', distance: 9, description: '70-81% HR' },
        { day: 'Wed', type: 'vo2max', title: 'VO2max (10mi w/ 5×1000m @ 5K pace)', distance: 10, description: '2mi warm-up, 5×1000m @ 94-98% HR, jog 50-90% interval time, 2mi cool-down' },
        { day: 'Thu', type: 'recovery', title: 'Recovery (5mi)', distance: 5, description: '<76% HR' },
        { day: 'Fri', type: 'medium-long', title: 'Medium-Long Run (13mi)', distance: 13, description: '74-84% HR' },
        { day: 'Sat', type: 'recovery', title: 'Recovery (5mi)', distance: 5, description: '<76% HR' },
        { day: 'Sun', type: 'trail-long', title: 'Trail MP Long Run (20mi w/ 12mi @ MP)', distance: 20, description: '12mi at marathon pace on trail', trail: { terrain: 'Rolling trail with sustained efforts', vertTarget: 3500, notes: 'MP sections on flats: 80-84% HR. Climbs: 70-76% HR. Last big MP effort. Practice everything — pace, fuel, mindset.' } },
      ],
    },
    {
      weekNumber: 19,
      dateRange: 'Sep 14 – Sep 20',
      phase: 'Race Prep',
      targetMiles: 58,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'vo2max', title: 'VO2max (9mi w/ 5×600m @ 5K pace)', distance: 9, description: '2mi warm-up, 5×600m @ 94-98% HR, jog 50-90% interval time, 2mi cool-down' },
        { day: 'Wed', type: 'medium-long', title: 'Medium-Long Run (12mi)', distance: 12, description: '74-84% HR' },
        { day: 'Thu', type: 'recovery', title: 'Recovery (4mi)', distance: 4, description: '<76% HR' },
        { day: 'Fri', type: 'recovery', title: 'Recovery + Strides (5mi)', distance: 5, description: '<76% HR with 6×100m strides' },
        { day: 'Sat', type: 'tune-up', title: 'Tune-up Race 8K-10K (10mi total)', distance: 10, description: 'Warm up, race effort, cool down. Total ~10mi.' },
        { day: 'Sun', type: 'trail-long', title: 'Trail Long Run (18mi)', distance: 18, description: '74-84% HR', trail: { terrain: 'Course-similar profile', vertTarget: 3000, notes: 'Climbs: 70-76% HR. Flats: 74-80% HR. Last big vert effort. Finalize race plan — pacing, crew/drop bag strategy.' } },
      ],
    },
    {
      weekNumber: 20,
      dateRange: 'Sep 21 – Sep 27',
      phase: 'Race Prep',
      targetMiles: 55,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'recovery', title: 'Recovery + Strides (7mi)', distance: 7, description: '<76% HR with 6×100m strides' },
        { day: 'Wed', type: 'vo2max', title: 'VO2max (9mi w/ 4×1200m @ 5K pace)', distance: 9, description: '2mi warm-up, 4×1200m @ 94-98% HR, jog 50-90% interval time, 2mi cool-down' },
        { day: 'Thu', type: 'recovery', title: 'Recovery (5mi)', distance: 5, description: '<76% HR' },
        { day: 'Fri', type: 'medium-long', title: 'Medium-Long Run (12mi)', distance: 12, description: '74-84% HR' },
        { day: 'Sat', type: 'recovery', title: 'Recovery (6mi)', distance: 6, description: '<76% HR' },
        { day: 'Sun', type: 'trail-long', title: 'Trail Long Run (16mi)', distance: 16, description: '74-84% HR — starting to taper', trail: { terrain: 'Easy-moderate trail', vertTarget: 2500, notes: 'All effort 70-78% HR. Last trail long run before taper. Stay controlled. Trust the training.' } },
      ],
    },

    // ──────────────────────────────────────────────
    // PHASE 5: TAPER (Weeks 21-22)
    // Pfitz 18/66 weeks 17-18. Volume drops sharply.
    // Maintain intensity, reduce volume. Fresh for race.
    // ──────────────────────────────────────────────
    {
      weekNumber: 21,
      dateRange: 'Sep 28 – Oct 4',
      phase: 'Taper',
      targetMiles: 40,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'ga-strides', title: 'GA + Strides (7mi)', distance: 7, description: '70-81% HR with 8×100m strides' },
        { day: 'Wed', type: 'vo2max', title: 'VO2max (8mi w/ 3×1600m @ 5K pace)', distance: 8, description: '2mi warm-up, 3×1600m @ 94-98% HR, jog 50-90% interval time, 2mi cool-down' },
        { day: 'Thu', type: 'recovery', title: 'Recovery (4mi)', distance: 4, description: '<76% HR' },
        { day: 'Fri', type: 'recovery', title: 'Recovery + Strides (5mi)', distance: 5, description: '<76% HR with 6×100m strides' },
        { day: 'Sat', type: 'recovery', title: 'Recovery (4mi)', distance: 4, description: '<76% HR' },
        { day: 'Sun', type: 'medium-long', title: 'Medium-Long Run (12mi)', distance: 12, description: '74-84% HR, flat road. Legs are resting.' },
      ],
    },
    {
      weekNumber: 22,
      dateRange: 'Oct 5 – Oct 11',
      phase: 'Taper',
      targetMiles: 18,
      workouts: [
        { day: 'Mon', type: 'rest', title: 'Rest' },
        { day: 'Tue', type: 'recovery', title: 'Recovery (6mi)', distance: 6, description: '<76% HR' },
        { day: 'Wed', type: 'dress-rehearsal', title: 'Dress Rehearsal (7mi w/ 2mi @ MP)', distance: 7, description: '3mi easy, 2mi at marathon pace, 2mi easy. Race gear, race shoes.' },
        { day: 'Thu', type: 'rest', title: 'Rest' },
        { day: 'Fri', type: 'recovery', title: 'Recovery + Strides (5mi)', distance: 5, description: '<76% HR with 4×100m strides. Shake out the legs.' },
        { day: 'Sat', type: 'race', title: 'SADDLES 50', distance: 50, description: '50 miles. 6,100ft gain. You\'re ready.' },
        { day: 'Sun', type: 'rest', title: 'Rest — You earned it' },
      ],
    },
  ],
}
