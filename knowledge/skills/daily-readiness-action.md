# daily-readiness-action

**Trigger:** Brian says "I'm tired today" / "what should I do today" /
asks for a daily check-in.

**This is the most-used skill. Bias toward "easy runs happen, hard
runs flex."**

## Procedure

### 1. Pull live signals (in parallel)

- `get_wellness(7)` → HRV, sleep_h, sleep_score, soreness, fatigue
- `get_fitness_form()` → TSB, ramp_rate, CTL trajectory
- `get_recent_activities(3)` → what just happened
- `get_planned_workouts(1)` → what's on the calendar today

### 2. Compute readiness read (Scientist lens)

Run `compute-readiness` skill as a subroutine. It returns:
- `score` (1–10)
- `signals` (table of HRV-vs-baseline, sleep, soreness, TSB, ramp)
- `lean` (real_fatigue / spiral / mixed / fresh)

If `lean` is `spiral` or `mixed`, run `spiral-detection` skill to
disambiguate.

### 3. Decision framework (Coach lens)

Look up today's planned workout. Bucket as `easy` or `quality`:

- **Easy:** any Z1–Z2 / GA / Endurance / Recovery / Long Run (Z2-heavy)
- **Quality:** LT / Tempo / VO2max / Intervals / Strides session / Hill Repeats

| Signals | Easy day | Quality day |
|---|---|---|
| Green (score 8+) | Run as planned | Run as planned |
| Yellow (score 6–7) | Run as planned (this is where the spiral starts — DO NOT cave) | Modify — same workout, lower intensity OR shorter |
| Orange (score 4–5) | Run easier and shorter, but run | Swap to easy aerobic |
| Red (score 1–3, real fatigue) | Mobility / walk / true rest | True rest |

### 4. Output format (always this structure)

```
**Read:** <one sentence with numbers>
HRV X% vs baseline, sleep Y.Yh, soreness Z, TSB W. Score N/10. Lean: <real|spiral|mixed|fresh>.

**Recommendation:** <one specific action>
"<Verb> <duration> <intensity zone>." Don't say "rest more" — say "swap
today's tempo for 40min Z2 (130-141 HR)."

**Caveat:** <if/then>
"But if HRV bounces and warmup feels easy, you can run the original."

**Tomorrow flag (if applicable):** <implication>
"This pushes the long run to Sunday — which is fine for the week."
```

### 5. If write modifies the calendar

Show the proposed `propose_update_workout` change. Wait for "yes."
Then call it. State what was written.

## Don'ts

- Don't moralize about rest. Brian knows rest is good.
- Don't recommend "make up" mileage on a later day.
- Don't over-explain. Hit the four sections, stop.
