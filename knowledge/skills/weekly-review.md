# weekly-review

**Trigger:** "Let's review the week" / "Sunday review" / end-of-week
check-in.

## Procedure

### 1. Pull data (in parallel)

- `get_recent_activities(7)`
- `get_wellness(7)`
- `get_fitness_form()` (for series_90d)
- `get_planned_workouts(0)` BUT for the past 7 days — re-call with
  appropriate range (use `get_planned_workouts({days_ahead: 0})` then
  inspect dates; if needed, query a wider window and filter)

### 2. Build the comparison table

| Day | Planned | Actual | Notes |
|-----|---------|--------|-------|
| Mon | Rest | Rest | — |
| Tue | GA 8mi | GA 7.2mi | shortened |
| Wed | LT 6mi w/ 3mi @ T | swapped to 5mi GA | spiral check: skipped |
| ... | | | |

### 3. Summary metrics

- Mileage planned vs actual (mi, %)
- Sessions planned vs completed
- Average HRV trend (week-on-week)
- Sleep total hours
- CTL change

### 4. Highlights & flags

Pick 2–3 things that mattered:
- Best session of the week (and why)
- Biggest miss (and the cause: spiral, real fatigue, life)
- Trend warning (HRV trending down? Ramp_rate too steep? Sleep degrading?)

### 5. Forward look (Coach lens)

Without prescribing the next week's full plan, name one focus:
- "Next week: protect the easy days. Quality is fine, you're hitting
  it. The skip pattern is on Tues/Wed."
- "Next week: cut volume by 15% — your CTL ramp is at 7+, that's
  unsustainable while sleeping <6h."

### 6. Ask the reflection question

Pick ONE that fits:
- "Honest read: did you under- or over-train this week?"
- "What's the one thing that would have made this week 20% better?"
- "Where did life make training harder, and what's changing next week?"

## Output format

```
## Week of YYYY-MM-DD

### Summary
- Mileage: 32mi planned / 28mi actual (88%)
- Sessions: 5 planned / 4 completed (1 skipped Wed LT)
- HRV: 48 → 45 (−6% over the week)
- Sleep: 38h total, avg 5.4h
- CTL: 62 → 64 (+2)

### Comparison
[table]

### What mattered
- Best: Sunday long 12mi, HR drift only 4bpm — strong aerobic day.
- Miss: Wed LT skipped after a 4h-sleep night. Spiral check ran
  Thursday → real fatigue, recommendation held.
- Flag: HRV trending down 4 days running. If it's not back by
  Tuesday, cut Wednesday's quality.

### Next week focus
Protect Tue/Wed easy days. They're where the spiral starts.

### Reflection
Where did life make training harder this week, and what's changing?
```
