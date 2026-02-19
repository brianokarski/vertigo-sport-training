# Agent Instructions — DreamLab Training Plan System

This document is for AI agents (Claude, Cursor, GPT, etc.) picking up work on this project.
Read this file first. Then read the files listed in Step 0.

---

## Project Overview

**DreamLab** is a web app that generates personalized running training plans using structured methodologies (Pfitzinger, SWAP, Daniels, 80/20). Plans sync to Intervals.icu via API. The app is built with Next.js and deployed on Vercel.

- **Live site:** https://vertigo-sport-training.vercel.app
- **GitHub:** https://github.com/brianokarski/vertigo-sport-training
- **Vercel:** https://vercel.com/brian-okarskis-projects/vertigo-sport-training

**Athlete:** Brian Okarski
- Max HR: 185 bpm | LTHR: 175 bpm | Threshold Pace: 6:45/mi
- Intervals.icu Athlete ID: `i424446`
- Goal Race: Saddles 50 (50-mile ultra, Oct 3, 2026)
- Current block: Pfitz Base 60mpw (Feb 10 – Apr 19, 2026)
- Next block: SWAP Base 12-week (Apr 21 – Jul 12, 2026)

---

## Step 0: Files to Read Before Doing Anything

| Priority | File | Why |
|----------|------|-----|
| 1 | `DEV_NOTES.md` | Current state, bugs fixed, session history |
| 2 | `SETUP.md` | Architecture, file structure, deployment |
| 3 | `knowledge/roadmap/DREAMLAB-2.0.md` | What's planned next |
| 4 | `knowledge/intervals-syntax/SYNTAX.md` | Workout format rules |
| 5 | Relevant methodology `.md` | Pfitz, SWAP, Daniels, or 80-20 |
| 6 | `knowledge/athlete-profiles/brian-okarski.md` | HR zones, paces (gitignored) |

---

## Step 1: Identify the Methodology

Read the appropriate methodology doc before generating anything:
- `methodologies/PFITZ.md` — HR-based, road racing, % of Max HR
- `methodologies/SWAP.md` — Ultra-focused, time-on-feet, vertical gain, RPE → HR
- `methodologies/DANIELS.md` — VDOT/pace based, precise paces
- `methodologies/80-20.md` — Polarized, 80% easy / 20% hard, LTHR zones

For existing plan templates:
- `methodologies/plans/PFITZ-BASE-60.md` — Exact 10-week Pfitz 60mpw structure
- `methodologies/plans/SWAP-BASE-12.md` — Exact 12-week SWAP base structure

---

## Step 2: Load Athlete Profile

Read `athlete-profiles/brian-okarski.md` to get:
- Exact HR zones with BPM ranges and % Max HR
- Pace zones
- Threshold values (Max HR, LTHR, threshold pace)
- Tempo distance calculation reference

**Note:** This file is gitignored. If missing, use these values:
- Max HR: 185 bpm
- LTHR: 175 bpm  
- Threshold Pace: 6:45/mi
- Recovery: 70-76% HR (130-141 bpm)
- GA: 70-81% HR (130-150 bpm)
- Endurance: 74-84% HR (137-155 bpm)
- LT: 80-91% HR (148-168 bpm)
- VO2max: 95-100% HR (176-185 bpm)

---

## Step 3: Generate Workouts

Follow the methodology's rules for:
- Zone definitions
- Workout types and structures
- Mileage distribution rules
- Quality work placement

**Pfitz Base Building Rules:**
- Strides are INSIDE total mileage (e.g., 7mi total includes 6mi GA + 8x strides + cooldown)
- LT runs: warmup + tempo + cooldown = total miles
- Calculate cooldown based on athlete's threshold pace (6:45/mi), not 10:00/mi
- Use exact % HR format, never Z-zones for Pfitz
- Only one quality workout per week (GA+Speed OR LT run, not both)

**SWAP Base Building Rules:**
- Time-on-feet is more important than exact distance
- Include vert targets in workout descriptions (progressive through plan)
- Hill Fast = short explosive hills, Hill Repeats = sustained climbs
- M-effort = marathon effort (80-88% HR)
- Add `(Trail)` to workout names (Intervals.icu doesn't accept TrailRun type)

---

## Step 4: Translate to Intervals.icu

Read `intervals-syntax/SYNTAX.md` carefully. Key rules:

```
✅ CORRECT syntax examples:

Run
- 8mi 70-81% HR

Warmup
- 2mi 70-76% HR

Strides 8x
- 0.1mi 95-100% HR
- 60s 70-76% HR recovery

Tempo 1x
- 3mi 80-91% HR

Cooldown
- 1.5mi 70-76% HR
```

**Critical rules:**
1. Always add `HR` suffix: `Z1 HR`, `70-81% HR`, `80% LTHR`
2. `m` = **minutes** (not meters). For meters: convert 100m → `0.1mi`
3. Never use parentheses in step definitions (they break parsing)
4. Section headers must be exact: `Warmup`, `Run`, `Tempo Nx`, `Strides Nx`, `Intervals Nx`, `Cooldown`
5. Activity type: **`Run` only** — `TrailRun` is rejected by Intervals.icu API. Add `(Trail)` to workout name instead.
6. Strength training type: `WeightTraining`
7. Notes/rest days type: `Note`

---

## Step 5: Write to API

Use the Intervals.icu client in `src/lib/intervals/client.ts`:

```typescript
// Create event
await client.createEvent({
  athleteId: 'i424446',
  event: {
    name: 'GA + Speed 7mi',
    description: 'Run\n- 6mi 70-81% HR\n\nStrides 8x\n- 0.1mi 95-100% HR\n- 60s 70-76% HR recovery\n\nCooldown\n- 0.5mi 70-76% HR',
    type: 'Run',
    category: 'WORKOUT',
    start_date_local: '2026-02-10T09:00:00',
  }
});

// Update event (add tags, etc.)
await client.updateEvent({
  athleteId: 'i424446',
  eventId: event.id,
  event: { tags: ['ga', 'speed'] }
});

// Delete event
await client.deleteEvent({ athleteId: 'i424446', eventId: event.id });
```

---

## Step 6: Web App Integration

When modifying plan generators:

1. **Types** (`src/lib/planEngine/types.ts`) — update `PlanStyle`, `WorkoutType`, `PlanParams` if adding new options
2. **Generator** (`src/lib/planEngine/methodologies/`) — add/modify methodology-specific generator
3. **Orchestrator** (`src/lib/planEngine/generate.ts`) — add dispatch for new style
4. **API Route** (`src/app/api/plan/generate/route.ts`) — update Zod schema if new params
5. **UI** (`src/app/page.tsx`) — update form, `getPlanOptions()`, `params` useMemo, calendar rendering

**Build check before pushing:**
```bash
npm run build
```
Vercel will reject any TypeScript errors.

---

## Common Code Patterns

### Multiple workouts on same day
```typescript
// Returns DayWorkout[] (array) for each day
// Strength is a separate DayWorkout, not appended to run description
```

### Adding strength to a week
```typescript
import { addStrengthToWeek } from './strength';
const weekWithStrength = addStrengthToWeek(weekWorkouts, params);
```

### Date calculation (avoid mutation bug)
```typescript
// CORRECT — create new Date each time
const dayDate = new Date(weekStartDate);
dayDate.setDate(dayDate.getDate() + dayOffset);

// WRONG — mutates the same object
weekStartDate.setDate(weekStartDate.getDate() + 7); // don't do this in loops
```

---

## What NOT to Do

1. **Don't use `TrailRun` as activity type** — Intervals.icu API rejects it
2. **Don't use `100m`** — use `0.1mi` (meters not supported in descriptions)
3. **Don't use parentheses** in workout step lines — breaks Intervals.icu parser
4. **Don't assume tempo pace is 10:00/mi** — Brian's threshold is 6:45/mi
5. **Don't push without running `npm run build`** — TypeScript errors fail Vercel deploy
6. **Don't commit `knowledge/athlete-profiles/`** — gitignored for privacy
7. **Don't use narrow type inference** for variables that change — use `let zone: string`
8. **Don't replace the final workout** with a banner — BASE COMPLETE renders in UI separately

---

## Roadmap: Next Major Update

**Update 3: Athlete Profiles & Saved Plans**
- Trigger: User says "build the profile system"
- Settings page at `/settings`
- Store: Max HR, LTHR, Threshold Pace, Intervals.icu ID + API key
- Storage: localStorage first, SQLite later
- Parameterized generators for any mileage/duration
- Saved plans dashboard

See `knowledge/roadmap/DREAMLAB-2.0.md` for full spec.

---

## Error Prevention Checklist

Before generating any plan:
- [ ] Read the methodology doc for the selected style
- [ ] Read athlete profile (or use known values above)
- [ ] Verify workout math: warmup + tempo + cooldown = total
- [ ] Use `% HR` not Z-zones for Pfitz
- [ ] Strides in `0.1mi`, not `100m`
- [ ] All zone references end in `HR` suffix
- [ ] No parentheses in step lines
- [ ] Activity type is `Run` (not `TrailRun`)
- [ ] Run `npm run build` before git push
