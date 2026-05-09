# training-load-analysis

**Trigger:** "How's my form" / "am I overreaching" / "should I push
harder this block" / any CTL/ATL/TSB question.

## Procedure

### 1. Pull data

- `get_fitness_form()` → ctl, atl, tsb, ramp_rate, series_90d
- `get_athlete_profile()` → current plan phase (if recorded)

### 2. Interpret with these heuristics

**TSB (Training Stress Balance / Form)**

| TSB | Read |
|---|---|
| > +10 | Detrained / fresh — race or push hard |
| +5 to +10 | Fresh — peaking territory |
| −10 to +5 | Productive training |
| −20 to −10 | Functional overreach — sustainable for ~2 weeks |
| < −20 | Non-functional overreach — fatigue accumulating |

**Ramp rate (weekly CTL change)**

| Ramp rate (TSS/wk) | Read |
|---|---|
| < 2 | Maintenance / recovery |
| 2–4 | Sustainable build |
| 4–6 | Aggressive build |
| 6–8 | Risky for >2 weeks |
| > 8 | Injury / illness territory |

**CTL trajectory (90-day)**

Inspect `series_90d`:
- Steady climb → on a build cycle
- Recent plateau → maintenance / unintentional stall
- Recent drop > 10% → reduced volume (intentional or not)
- Sawtooth → inconsistent execution (probable spiral pattern)

### 3. Add Brian-specific context

Cross-reference with profile:
- What phase does the plan say he's in?
- Does the actual data match? (If plan says "build" but ramp is flat:
  the build isn't happening.)
- Is the gap between aspirational plan and execution showing in TSB
  staying near 0 instead of going negative as a build would suggest?

### 4. Output

```
**Read:**
CTL 65, ATL 70, TSB −5. Ramp 4.2 TSS/wk, build pace consistent
last 3 weeks.

**Trajectory:**
90-day CTL climbed 50→65 — that's a real build. But the plan called
for 80 by now, so you're 19% behind plan target.

**Read this for the program:**
- Form is fine (TSB −5 is productive).
- Ramp is sustainable (4.2 is in range).
- The gap to plan target says: plan target is wrong, OR more time is
  needed. NOT: push harder.

**Suggestion:**
Don't try to catch up by ramping faster. Catching up at 7+ TSS/wk
risks injury. Either accept later peak, or run plan-reconciliation
to lower the target.
```

### 5. Don't recommend "push harder" lightly

If TSB is fine but Brian feels behind plan, the answer is almost
never "ramp faster." It's "accept the current rate or revise the plan."
