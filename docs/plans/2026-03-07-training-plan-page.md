# Training Plan Page Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a `/2026-training-plan` page displaying Brian's Pfitz 22/66 plan for the Saddles 50 ultra.

**Architecture:** Typed data file exports plan constant, page component renders it. Client-side WeekCard handles expand/collapse. Same design system as knowledge page.

**Tech Stack:** Next.js 16, React 19, Tailwind CSS 4, TypeScript

---

### Task 1: Create shared types

**Files:**
- Create: `src/data/training-plans/types.ts`

**Step 1: Write the types file**

```typescript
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
  race: Race
  startDate: string
  weeks: Week[]
}
```

**Step 2: Commit**

```bash
git add src/data/training-plans/types.ts
git commit -m "feat: add training plan types"
```

---

### Task 2: Create Pfitz 22/66 plan data

**Files:**
- Create: `src/data/training-plans/saddles-2026.ts`

**Step 1: Write the plan data file**

Export `SADDLES_2026_PLAN: TrainingPlan` with all 22 weeks. Structure:

- Weeks 1-4: Extended Endurance (30→42 mpw, progressive trail long runs)
- Weeks 5-10: Endurance (Pfitz 18/66 weeks 1-6, 53→59 mpw recovery week)
- Weeks 11-16: LT + Endurance (Pfitz weeks 7-12, peak at 66 mpw)
- Weeks 17-20: Race Prep (Pfitz weeks 13-16, VO2max + tune-ups)
- Weeks 21-22: Taper (Pfitz weeks 17-18)

Each week has 7 workouts (Mon-Sun). Trail long runs on Sunday include TrailSpec with progressive vert targets (800ft → 3,500ft).

Race date: Oct 3, 2026. Start date: May 11, 2026 (22 weeks back).

**Step 2: Commit**

```bash
git add src/data/training-plans/saddles-2026.ts
git commit -m "feat: add Pfitz 22/66 Saddles 50 plan data"
```

---

### Task 3: Build the page component

**Files:**
- Create: `src/app/2026-training-plan/page.tsx`

**Step 1: Write the page**

Server component with embedded client WeekCard. Sections:

1. Header — shared nav bar matching knowledge page (VERTIGO sport logo, back link)
2. Hero — "PFITZ 22/66" heading-xl, "SADDLES 50 — OCT 3, 2026" label-uppercase, race stats (50mi, 6,100ft)
3. Phase timeline — horizontal bar with 5 phases, colored segments, week ranges
4. Week cards — collapsed cards with week number, date range, phase badge, target miles. Click to expand.
5. Expanded view — 7-day grid, workout type color badges, titles, distances. Trail runs get highlighted vert box.
6. Footer — matching footer from knowledge page

**Step 2: Verify build**

```bash
npm run build
```

**Step 3: Commit**

```bash
git add src/app/2026-training-plan/page.tsx
git commit -m "feat: add /2026-training-plan page"
```

---

### Task 4: Verify and polish

**Step 1:** Run dev server, check page renders at `/2026-training-plan`
**Step 2:** Verify expand/collapse works
**Step 3:** Verify design matches knowledge page style
**Step 4:** Fix any issues
