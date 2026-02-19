# Developer Notes — Session History & Current State

**Last Updated:** February 19, 2026
**Last Git Commit:** `722cb3d` — Shorten Pfitz description

---

## Current State Summary

Everything is functional and deployed. The app generates Pfitz Base (60mpw), SWAP Base (12-week), and SWAP 50mi Ultra plans. The knowledge wiki page is live at `/knowledge`. Strength training can be added as an overlay to any plan.

### ✅ Working
- Pfitz Base 60mpw — correct `% HR` zones, exact structure, strides in total mileage, LT warmup+tempo+cooldown=total
- SWAP Base 12-week — vert targets, Hill Fast/Repeat labels, M-effort long runs, TrailRun shown as `(Trail)` in name
- Strength training toggle — creates separate calendar entries styled in amber/orange
- BASE COMPLETE banner — full-width at bottom of calendar (not replacing last run)
- Multiple workouts per day render correctly on calendar
- Knowledge wiki page (`/knowledge`) with footer + `2.jpg` background
- Methodology-specific intensity inputs (Max HR for Pfitz/SWAP, VDOT for Daniels, LTHR for 80/20)
- Intervals.icu sync working (Run type only — TrailRun rejected by API)
- SWAP 50mi Ultra plan (legacy, still works)
- Vercel auto-deploys from `main`

### 🔄 Stubs / Not Implemented
- Daniels VDOT generator (stub only)
- 80/20 Polarized generator (stub only)
- SWAP race plans (placeholder button, greyed out)
- Pfitz race plans (partial)
- Athlete profile/settings page
- Saved plans dashboard
- PDF export

---

## Session Log — Feb 2026 (Major Work Done)

### Knowledge Base Created
Built a structured `knowledge/` directory as the single source of truth for all training methodology logic:
- `PFITZ.md`, `SWAP.md`, `DANIELS.md`, `80-20.md` — methodology docs
- `PFITZ-BASE-60.md`, `SWAP-BASE-12.md` — exact plan templates
- `SYNTAX.md` — Intervals.icu workout format rules
- `RUNNERS.md` — strength training protocol
- `brian-okarski.md` (gitignored) — personal athlete data
- `AGENT_INSTRUCTIONS.md` — step-by-step guide for AI agents

### Plan Generators Refactored
- Created `src/lib/planEngine/methodologies/` directory
- `pfitz.ts` — implements exact Pfitz 60mpw using `% HR` format
- `swapBase.ts` — implements 12-week SWAP Base with vert targets
- `strength.ts` — `addStrengthToWeek()` and `buildStrengthWorkout()`
- `generate.ts` updated to dispatch to dedicated generators

### UI Overhaul
- Conditional intensity inputs per methodology
- "Include Strength Training" toggle + days/week selector
- Multiple workouts per day on calendar
- BASE COMPLETE banner (full-width, bottom of calendar)
- Strength entries styled like run notes (amber/orange boxes)
- Knowledge wiki page at `/knowledge`
- Footer + background image on knowledge page
- SWAP Ultra 50k/50mi greyed-out "coming soon" button

### Intervals.icu Scripting (Personal Account)
Several temporary `.mjs` scripts were used to build Brian's personal training calendar:
- `delete-workouts.mjs` — deleted all events 2026-02-09 to 2026-12-31
- `delete-rest-days.mjs` — deleted Rest Day NOTE events May-Oct
- `create-pfitz-base.mjs` — created Pfitz 60mpw on calendar (Feb 10–Apr 19)
- `create-swap-base.mjs` — created SWAP Base on calendar (Apr 21–Jul 12)
- `tag-pfitz-workouts.mjs` — added tags (`recovery`, `ga`, `gaspeed`, `endurance`, `LT`)
These scripts are no longer needed but may still exist in root — can safely delete.

---

## Critical Bugs Fixed This Session

### Intervals.icu Syntax Issues
1. **`Z1 (0-147bpm)`** was rejected by Intervals.icu parser as power zones → Fixed to `Z1 HR`
2. **`100m` (meters)** not supported → All strides converted to `0.1mi`
3. **`TrailRun` activity type** rejected by API → Use `Run` + `(Trail)` in workout name
4. **`m` = minutes not meters** — a key source of confusion. `5m` = 5 minutes in Intervals.icu syntax
5. **Parentheses in step definitions** cause parse errors → Never use `(text)` in workout step lines

### TypeScript Build Errors (Vercel)
1. Redundant `style !== "pfitz_base"` check after early return in `generate.ts` → Removed
2. Stale `setIntensityMode` calls in `page.tsx` after refactor → Removed
3. Narrow type inference in `swapBase.ts` for `zone` variable → Changed to `let zone: string`

### Plan Logic Bugs
1. Date mutation bug — `new Date()` was being mutated across weeks → Fixed to create new Date per day
2. Pfitz LT cooldown was wrong (assumed 10:00/mi pace) → Recalculated using 6:45/mi threshold pace
3. Last week mileage counter showed 30 but bar showed 23 → BASE COMPLETE was replacing final run → Moved banner to bottom of calendar, kept final run intact

### UI Bugs
1. Strength training box alignment was off → Fixed with conditional `mb-3`
2. Strength training was purple → Changed to amber/orange to match run notes styling
3. CONGRATS KEEP ON KEEPING ON message was removed accidentally → Re-added in BASE COMPLETE banner

---

## Architecture: How Plan Generation Works

```
User selects: style + duration + start date + maxHR (or VDOT/LTHR) + strength toggle
  ↓
page.tsx generates params → POST /api/plan/generate
  ↓
route.ts validates with Zod → calls generate(params)
  ↓
generate.ts dispatches:
  pfitz_base  → generatePfitzBasePlan(params)
  swap_base   → generateSwapBasePlan(params)
  swap_50mi   → generateSwap50miPlan(params)
  (others)    → generic Pfitz/Daniels generator
  ↓
Generator builds: Week[] → Day[] → DayWorkout[]
Each DayWorkout has: { name, description, type, miles? }
  ↓
page.tsx renders calendar — multiple DayWorkouts per day supported
Strength workouts appear as separate amber boxes below run
```

---

## Intensity Format Reference

### Pfitz (`% Max HR`)
| Zone | Pfitz Label | % Max HR | Intervals.icu Format |
|------|-------------|----------|----------------------|
| Recovery | Recovery | 70-76% | `70-76% HR` |
| General Aerobic | GA | 70-81% | `70-81% HR` |
| Endurance | Endurance | 74-84% | `74-84% HR` |
| Lactate Threshold | LT | 80-91% | `80-91% HR` |
| VO2max | VO2max | 95-100% | `95-100% HR` |

### SWAP (`% Max HR` from RPE)
- Easy: `70-76% HR`
- Moderate: `76-84% HR`
- Hard/Hills Fast: `84-92% HR`
- M-effort: `80-88% HR`

### Intervals.icu Syntax Rules
- HR suffix required: `Z1 HR`, `70-81% HR`, `80% LTHR`
- Duration: `5m`, `30s`, `1h30m` (`m` = minutes)
- Distance: `8mi`, `0.1mi`, `5km`
- Section headers: `Warmup`, `Run`, `Tempo Nx`, `Strides Nx`, `Intervals Nx`, `Cooldown`
- No parentheses in step lines
- Activity type: `Run` (TrailRun is invalid for API)

---

## Roadmap Summary

| Update | Status | Trigger |
|--------|--------|---------|
| Update 1: Wiki Page | ✅ DONE | Built Feb 2026 |
| Update 2: Live Generators | ✅ DONE | Pfitz + SWAP Base live |
| Update 3: Athlete Profiles & Saved Plans | 📅 Next | Say "build the profile system" |

**Update 3 Details** (from `knowledge/roadmap/DREAMLAB-2.0.md`):
- Settings page at `/settings`
- Store Max HR, LTHR, Threshold Pace, Intervals.icu credentials
- Storage: localStorage first, then SQLite
- Parameterized generators (any peak mileage, any duration)
- Saved plans dashboard (view/edit/duplicate/sync/export)

---

## Files to Review First on New Machine

1. `SETUP.md` — Clone, install, env vars
2. `DEV_NOTES.md` — This file
3. `knowledge/AGENT_INSTRUCTIONS.md` — How to generate plans correctly
4. `knowledge/roadmap/DREAMLAB-2.0.md` — What's planned next
5. `src/app/page.tsx` — Main UI (large file, ~1500+ lines)
6. `src/lib/planEngine/generate.ts` — Orchestrator
7. `src/lib/planEngine/methodologies/pfitz.ts` — Pfitz generator
8. `src/lib/planEngine/methodologies/swapBase.ts` — SWAP Base generator

---

## Common Commands

```bash
# Dev
npm run dev

# Build check (run before push to catch TS errors)
npm run build

# Git
git add -A
git commit -m "Your message"
git push origin main

# Kill stuck dev server
lsof -ti:3000 | xargs kill -9

# Delete temp scripts from root (safe to run)
rm -f create-pfitz-base.mjs fix-pfitz-dates.mjs fix-pfitz-workouts.mjs
rm -f fix-lt-runs.mjs fix-lt-syntax.mjs fix-pfitz-final.mjs
rm -f create-swap-base.mjs delete-workouts.mjs delete-rest-days.mjs
rm -f tag-pfitz-workouts.mjs
```

---

## Athlete Context (Brian Okarski)

- **Intervals.icu Athlete ID:** `i424446`
- **Max HR:** 185 bpm
- **Threshold HR (LTHR):** 175 bpm
- **Threshold Pace:** 6:45/mi
- **Current Block:** Pfitz Base 60mpw (Feb 10 – Apr 19, 2026)
- **Next Block:** SWAP Base 12-week (Apr 21 – Jul 12, 2026)
- **Goal Race:** Saddles 50 (50-mile ultra, October 3, 2026)
- **Weight Goal:** 165 lbs → 145-150 lbs over 10 weeks
- **Calorie target:** TDEE 1,900 + run calories burned (varies daily by mileage)

---

## Design System Notes

The app uses a custom design system via Tailwind. Key CSS classes:
- `heading-lg` — large bold heading
- `label-uppercase` — small uppercase label
- Calendar cells: white background, `border border-neutral-200`
- Rest days: `bg-neutral-50 border-neutral-200` text in neutral-400
- Strength workouts: `bg-amber-50 border-amber-200 text-amber-700`
- BASE COMPLETE: full-width dark banner with centered white text
- The footer on both pages uses the same dark bottom bar with Vertigo Sport branding
- Background images: `1.jpg` (main), `2.jpg` (knowledge page)
