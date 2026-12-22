# build-norwegian-singles

**Trigger:** "switch me to Norwegian Singles" / "build me an NSA week" / "sub-threshold plan" / "extend my Singles weeks" / "add the third session" / "I just did a time trial, update my paces".

Builds a rolling Norwegian Singles schedule by hand (there is no generator for it; `generate_training_plan` does not know it) and writes it to intervals.icu week by week. Read `get_methodology("NORWEGIAN-SINGLES")` first: it holds the rules, the pace table and the workout templates. This skill is the procedure.

## 1. Read the athlete before proposing anything

Pull, don't ask, whatever the tools can tell you:

- `get_athlete_zones` → max HR, LTHR, threshold pace, unit preference. Easy cap = **70% of max HR** (e.g. 185 → ~130).
- `get_training_summary(weeks: 8)` → weekly **time** and miles, runs per week, which days they run and rest. The starting week keeps roughly this weekly time.
- `get_recent_activities(days: 28)` → current hard sessions (they get *replaced*), long-run duration, and the **average HR of easy and long runs**. If easy runs average above the 70% cap, say so plainly: it's the most common reason the method fails.
- `get_best_efforts` (90 days) and any race in recent activities → a **current 5K** for pace. If the only data is a best effort inside a training run, treat it as an estimate and offer a 5K time trial in week 1.
- `get_fitness_form` / `get_wellness` (last 2-4 weeks) → CTL trend, sleep, HRV, resting HR. Low or falling CTL, poor sleep or an injury flag → start with two sessions and keep it short.
- `get_planned_workouts` over the next 4-8 weeks → what's on the calendar now: the old plan's runs **and** non-running events (climbing, strength, mobility, supplements, notes). You must preserve the non-running ones (see step 5).

Ask only what the data can't answer: goals or races in the next few months, days they can't run, injuries/pain, whether they're willing to slow their easy runs down.

## 2. Decide the starting shape

- **Quality sessions:** two (Tue long reps, Thu medium reps) unless they've already been doing ~3 structured sessions a week comfortably at ≥5 h/week. Saturday stays easy or rest.
- **Days:** keep their rest days. Rest replaces an easy day, never Tue/Thu (or Sat once it's quality) and never the long run. If their rest days collide with the slots, shift the whole pattern (e.g. Wed/Fri/Sun quality with a Saturday long run) rather than stacking quality on consecutive days.
- **Weekly time:** ≈ their recent sustained weekly time. Easy runs fill whatever the quality sessions and long run don't.
- **Long run:** ~1.7 × an ordinary easy run, but never longer than their recent longest run plus ~10 min.
- **Reps (early):** long 2 × 10 min (2 min rest), medium 3-4 × 6 min (75s), short (when added) 5-6 × 3 min (60s). Quality ≈ 15-20% of weekly time while on two sessions; don't force 25%.
- **Paces:** from the current 5K via the table in the methodology doc (slower end). Write them as a ±5s/mi band (e.g. `8:20-8:30/mi Pace`). Long reps slowest, short reps fastest.
- **HR guardrail:** LTHR from zones; note that early reps should finish ~10-15 bpm under it and later reps approach it from below.

## 3. Preview

Show the athlete:
- The weekly template: day → session → duration (and miles if they think in miles), weekly total time, quality minutes and %.
- Their three rep paces and the easy HR cap, and where each number came from.
- One full workout exactly as it will appear on the watch (warmup / reps / cooldown + the notes line).
- What happens to the current calendar: which runs are removed, that climbs/strength/other events stay.
- The expectation: weeks 3-8 often feel like nothing is happening; the payoff usually comes around weeks 6-12.

Offer a **5K time trial** in week 1 (it replaces Thursday's reps, never adds a hard day) when the pace source is shaky.

## 4. Confirm

Calendar writes need an explicit "yes". Confirm the start date (a Monday), how many weeks to write now (default **4**; it's a rolling plan), and whether the old plan's runs beyond that window should be deleted too.

## 5. Write it, one week at a time

Use `propose_replace_week(week_start_date: <Monday>, workouts: [...])` per week.

**Gotcha:** `propose_replace_week` deletes **every planned WORKOUT event** in that 7-day window, including climbing, strength, mobility and supplement/"Vit D"-type entries, not just runs. Notes and races are kept. So for each week:

1. Take that week's events from `get_planned_workouts` (step 1).
2. Build the new run workouts.
3. **Copy every non-running workout event across unchanged** (same date, name, type, description, time_local, tags, color) into the same `workouts` array.
4. Call `propose_replace_week` (max 14 workouts per week).
5. Re-read the week with `get_planned_workouts` and check counts: new runs + carried-over events = what's there.

If a week has more than 14 events, or you'd rather not touch the extras, delete the old runs one by one with `propose_delete_workout` and add the new ones with `propose_create_workout` instead.

Each run workout:
- `type: "Run"`, a clear name (`NS · Long reps 2×10m`, `NS · Medium reps 4×6m`, `NS · Short reps 5×3m`, `Easy 50m`, `Long run 80m`, `5K time trial`), `tags: ["norwegian-singles"]`.
- `description` in intervals.icu syntax using the templates in the methodology doc: section headers required, `- 10m 60-70% HR` style steps, pace targets as `8:20-8:30/mi Pace`, no parentheses in steps, HR guardrail and cues in the notes after the steps.

Report what was created and kept per week, and the date the schedule now runs to.

## 6. Keep it rolling

- **Extend:** when the athlete asks, or in a weekly review, write the next weeks the same way (current reps and paces), keeping ~4 weeks ahead.
- **Check-ins:** in `weekly-review` / `workout-debrief`, look at each quality session: did reps hold pace with HR finishing under LTHR? Easy runs under the cap with low drift (decoupling)? Sleep/HRV steady? Sessions completed as written?
- **Add the third session** (Sat short reps, gentle: 5 × 3 min) only after **at least a month** of the two-session week going well. Then hold 2-3 weeks.
- **Grow** one small thing at a time: one more rep somewhere + ~12 easy minutes spread over the week, then hold and reassess. Volume grows mainly through easy running; quality drifts toward 20-22% of time as volume rises. Never progress by shortening recoveries or speeding up paces.
- **New paces** only after a race or time trial (every 4-8 weeks, in a quality slot) supports them. Update future weeks' descriptions with `propose_update_workout` or by re-writing the weeks.
- **Pull back** when recovery slips (reps creeping over LTHR, easy runs feeling hard, soreness, poor sleep, low HRV trend): run the session at long-rep pace, cut reps, or swap it for easy/rest. Illness or pain that changes how they run → pause and resume from what they can manage.
- **Missed session:** don't move it into the next easy day. Carry on.
- **Races:** a race replaces a quality slot. Use the guide's race-week adjustments (methodology doc → "Races, time trials, X-sessions") and an easy restart afterwards.

## Notes

- This is not medical advice; pain that alters running is a reason to stop and get it looked at.
- For a marathon, read "Marathon adaptation" in the methodology doc; it's a separate, temporary build for runners already around 7+ h/week.
- The guide's own AI prompt asks for the same flow: review recent data, agree a manageable starting week that keeps rest days and total time stable, then reassess with new data. Follow it rather than handing over a fixed 12-week block.
