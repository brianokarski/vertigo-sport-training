# build-training-plan

**Trigger:** "build me a plan" / "I'm doing a half/marathon on <date>" / "put Hal Higdon on my calendar" / "switch my plan" / "my race moved".

Builds a complete plan with the Vertigo engine and writes it to intervals.icu. Works for Hal Higdon (half + full, every level), Pfitzinger race-specific and base, SWAP base and 50-mile.

## Procedure

### 1. Gather the facts (ask only what you don't know)

- **Race + date.** Distance and race day. Confirm the date's weekday; the race lands exactly on it.
- **Methodology.** If they name one ("Hal Higdon", "Pfitz"), use it. Otherwise suggest:
  - First half/full, or wants simple and proven → **Higdon**
  - HR-driven, higher mileage, experienced → **Pfitz**
  - Trail ultra → **SWAP**
- **Level (Higdon).** Read `get_methodology("HIGDON")` → "Levels". Decide from current mileage + days/week they can run. Check reality with `get_training_summary(weeks: 8)`: average weekly mileage and longest recent run (`get_best_efforts` / `search_activities`). If unsure, go one level down.
- **Goal time (optional).** Gives exact pace targets. Sanity-check it against `get_best_efforts` (critical speed, recent 10K/half). If the goal is unrealistic, say so and suggest a range.
- **Units.** Default to the athlete's preference (miles for US).

Call `list_plan_options` if you need the valid levels/inputs.

### 2. Check the calendar runway

- Higdon half = 12 weeks, full = 18 weeks before race day. If race day is closer than that, say what that means: start mid-plan (the plan is still dated from race day; `propose_sync_plan` skips workouts before today) or pick a shorter plan. Starting mid-plan means jumping into a bigger long run, so check their recent longest run first.
- `get_planned_workouts(start_date, end_date)` over the plan window: are there existing workouts? Syncing adds alongside them; if an old plan is there, offer to delete it (by `propose_delete_workout`) first.

### 3. Preview

`generate_training_plan` with the agreed inputs. Present:
- Start date → race date, weeks, total + peak weekly distance
- A compact week table (week, phase, long run, key workout) — not every workout
- Pace targets if a goal time was given

Show one or two full workouts with `include_descriptions: true` so they see what lands on their watch.

### 4. Confirm, then write

Get an explicit "yes" (it's a calendar write). Then `propose_sync_plan` with **the same inputs**. Report: created count, date range, anything skipped.

### 5. After syncing

- Offer to log the goal in their profile (owner only) or a calendar note (`create_note` on race day: goal time + pacing plan).
- Remind them of the method's non-negotiables (Higdon: don't cheat the long run; easy days easy).

## Adapting mid-plan

- **Race moved:** re-run steps 3-4 with the new date and `mode: "replace"`. Only this plan's workouts are recreated (matched by plan id). If methodology/level/goal changed, it's a different plan id: delete the old plan's future workouts first.
- **Missed days/illness:** don't regenerate. Use `propose_update_workout` / `propose_delete_workout` on specific days. For Higdon, repeat the previous week rather than jumping long-run distance by 2+ miles.
- **Level change:** regenerate at the new level from today forward; delete the old plan's future workouts.

## Notes

- `max_hr` defaults to the athlete's intervals.icu running max HR. Easy targets are `% HR`, so intervals.icu applies them against the athlete's own max HR.
- Daniels and 80/20 aren't available here yet; build those by hand with `propose_create_workout`.
- Norwegian Singles is a rolling, race-optional schedule with no generator: follow the `build-norwegian-singles` skill instead.
- Never sync without step 4's confirmation.
