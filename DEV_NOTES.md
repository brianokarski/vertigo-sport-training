# Developer Notes — Session History & Current State

**Last Updated:** December 13, 2026

---

## Current State Summary

Live at **www.vertigorunning.com** (Vercel, auto-deploys from `main`). Three parts:

- **Vertigo generator** (`/`): Hal Higdon (half + full, all levels), Pfitz base + race-specific, SWAP base + 50mi, Daniels Foundation + 2Q. Syncs to Intervals.icu (cross-training → `Workout`, strength → `WeightTraining`), `.ics` / CSV download.
- **VertigoMCP** (`/api/mcp`): Claude connector. Owner = full toolset (Intervals.icu + Dropbox coach files + Stronglifts + Cronometer); guests via `/connect` = Intervals.icu + knowledge tools. Server instructions carry the persona; first reply opens with a snapshot + rundown (`get_started`).
- **Watch endpoint** (`/api/watch`): tiny JSON for the Vertigo Garmin watch face (`Random/vertigo-watchface`): weekly run miles vs plan, tomorrow's workout, RHR, HRV + our status, ATL. Logic in `src/lib/watch/summary.ts` (tested). Auth token = HMAC-SHA256(MCP_SHARED_SECRET, "vertigo-watch-v1")[:32]; rotating the MCP secret means rebuilding the watch face.
- **Knowledge base** (`knowledge/`, `/knowledge` page): methodologies incl. `HIGDON.md`, skills incl. `build-training-plan`.

### 🔄 Not implemented yet
- Norwegian Singles (spec approved: `docs/superpowers/specs/2026-03-30-norwegian-singles-design.md`)
- Parameterized Pfitz base (30-90 mpw, 6-16 wk) — currently fixed 10 wk / 60 mpw
- 80/20 generator (`polarized.ts` stub)
- OAuth "log in with Intervals.icu" for VertigoMCP (routes exist, unused)
- Athlete profiles / saved plans on the site

---

## Session Log — Dec 2026 (VertigoMCP + Higdon)

### Intervals.icu data
- **Fixed zones:** the API returns snake_case sport settings (`max_hr`, `hr_zones`, `threshold_pace`, `pace_zones`); the schema expected camelCase so zones came back empty.
- **Fixed pace:** activities have `pace` / `average_speed`, not `icu_pace` (pace was always null).
- Schemas are `.loose()` so all ~185 activity / ~47 wellness fields pass through.
- New read tools: activity raw/streams/intervals, best efforts (pace/HR/power curves), weekly training summary, gear; unlimited date ranges; fitness series up to 10 years (weekly beyond 180 days).
- Strava-sourced activities come back as id-only stubs (Strava API terms) → summarized under `strava_only`.
- `log_wellness`: partial PUT `/athlete/{id}/wellness/{date}`. **intervals.icu ignores `null` — fields can't be cleared via API.** Never PUT a full record (pins carried-forward weight).

### VertigoMCP
- Renamed server to `VertigoMCP`.
- `/connect` + `/api/connect`: API key → `athlete/0` lookup → AES-256-GCM token (`vg1.…`) in the connector URL; owner-only tools hidden for guests.
- `instructions.ts` (persona + opener), `get_started` (brief/full).
- Plan tools: `list_plan_options`, `generate_training_plan`, `propose_sync_plan` (shared `intervals/syncPlan.ts` with the site; skips past dates).
- Dropbox SDK calls `res.buffer()` on downloads → shim in `dropbox.ts` for native fetch.

### Hal Higdon
- `planEngine/methodologies/higdon.ts`: 11 programs from halhigdon.com encoded as Mon→Sun tables; cells parsed to Intervals.icu workouts; dates anchored to race day.
- Paces from goal time via Riegel; HR fallback. Distances in `km` (`m` = minutes), durations `1h45m`.
- Tests in `higdon.test.ts` check every cell of every program in mi + km.

### Site
- Headline scale: sub-pages 36/48/60px, home 1.25× (45/60/75px), consistent hero spacing.
- Knowledge Base refreshed (Higdon, Daniels live, Norwegian Singles, VertigoMCP card).
- Sample plan shows a completed state after race day; athlete shown as "John McClane".

### Known
- `src/lib/planEngine/generate.test.ts` "deterministic ids" test was already failing before this session (expects 3 weeks, Pfitz base returns 10).

---

## Session Log — Feb 2026 (Initial build)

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
