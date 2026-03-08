# Design: /2026-training-plan Page

**Date**: 2026-03-07
**Status**: Approved

## Goal

Build a personal training plan page at `/2026-training-plan` displaying Brian's full Pfitz 22/66 plan for the Saddles 50 (Oct 3, 2026). View-only, same design system as the rest of the app. Architected so the data layer can later become generatable.

## Architecture: Approach B — Typed Data File + Renderer

### Data Layer

**File**: `src/data/training-plans/saddles-2026.ts`

Exports a single `SADDLES_2026_PLAN` constant typed with:

- `TrainingPlan` — name, athlete, race info (name, date, distance, elevation), start date, weeks array
- `Week` — week number, date range, phase name, target miles, workouts array
- `Workout` — day, type enum, title, distance, description, optional trail spec
- `TrailSpec` — terrain description, vert target (ft), training notes

All 22 weeks hardcoded with the Pfitz 22/66 structure:
- Weeks 1-4: Extended Endurance (4 prepended weeks)
- Weeks 5-10: Endurance (original Pfitz weeks 1-6)
- Weeks 11-17: LT + Endurance (original Pfitz weeks 7-12)
- Weeks 18-21: Race Prep (original Pfitz weeks 13-16, adapted)
- Week 22: Taper (original Pfitz weeks 17-18, compressed)

Trail long runs include progressive vert targets ramping toward Saddles course profile (6,100ft over 50mi).

### Types

**File**: `src/data/training-plans/types.ts`

Shared types so future plans can reuse the same renderer.

### Page Component

**File**: `src/app/2026-training-plan/page.tsx`

Server component. Sections:

1. **Header** — Plan name in `heading-xl`, race details in `label-uppercase`
2. **Phase timeline** — Horizontal bar showing 5 mesocycles with week ranges
3. **Week cards** — Collapsed by default, showing week number, dates, phase, target miles. Client component for expand/collapse.
4. **Expanded week** — 7-day grid with workout type badges, titles, distances. Trail runs get a highlighted box with vert target, terrain, and notes.

### Styling

Uses existing design system exactly:
- `heading-xl`, `heading-lg` for titles
- `label-uppercase` for phase labels and metadata
- `font-mono` for distances and numbers
- `hover-lift` on week cards
- `btn-outline` style borders
- `divider` between sections
- CSS variables: `--foreground`, `--background`, `--muted`, `--border`

No new CSS classes needed beyond minor layout utilities via Tailwind.

## Not In Scope

- Plan editing or generation
- Intervals.icu sync (future)
- User accounts or saved plans
- Mobile-specific layout (responsive via Tailwind, but no special mobile design)

## Future Path

The typed data file pattern means we can later:
1. Generate `TrainingPlan` objects from the plan engine
2. Store them in the DB
3. Render any plan with the same page component
4. Add Intervals.icu sync by iterating the typed workout data
