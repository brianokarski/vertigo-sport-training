# plan-reconciliation

**Trigger:** "Change the plan" / "should I keep going" / **first
conversation with the bot**. The most consequential skill — gets the
plan and reality back in sync.

Re-runnable. Anytime plan and reality drift, run again.

## Procedure

### Phase 1: Ground truth (parallel tool calls)

- `get_athlete_profile()`
- `get_recent_activities(28)`
- `get_wellness(28)`
- `get_fitness_form()`
- `get_planned_workouts(14)`

### Phase 2: Compute the gap (Scientist lens — no opinions yet)

Build this table from the data and present it:

| Metric | Plan target | Actual (last 4 wk) | Delta |
|---|---|---|---|
| Avg weekly mpw | <from active plan> | <from activities> | <%> |
| Long run length | <plan rule> | <actual peak long> | <%> |
| Quality count | <plan rule> | <actual count> | <#> |
| Sleep avg | (no target) | <from wellness> | <h> |
| HRV trend | (baseline) | <28-day delta> | <%> |
| CTL trajectory | <program ramp> | <actual ramp> | <TSS/wk> |

State plainly: "Here's where the plan says you should be vs. where
you actually are. Three deltas matter most: <name them>."

### Phase 3: The conversation (Coach lens)

Ask three questions, ONE AT A TIME:

1. "What's your honest read on why the gap exists? Volume issue,
   life issue, motivation, or all three?"
2. "Has the goal race itself changed for you, or is it still the goal?"
3. "If we built a stepping-stone plan that took you from where you
   actually are to the goal — accepting peak might be lower than the
   original target — would you commit to it?"

### Phase 4: Recommend (Coach + Tinkerer)

Based on his answers, produce ONE of three outputs:

#### A) STAY COURSE

Gap is recoverable, plan stands.
Output: a focused **2-week "get back on the rails" microblock**:
- Lower volume than plan calls for
- Prioritizing easy run consistency
- One quality session per week, downgraded from plan-prescribed

Use `propose_replace_week` for the next 1–2 weeks.

#### B) MODIFY

Adjust ramp, lower peak, or extend timeline if possible.
Output:
- Revised plan summary (phases + peak mpw + key dates)
- New peak mileage that's actually achievable
- Use `propose_replace_week` for next 1–2 weeks
- Use `propose_update_athlete_profile({section: "Current Training Status"})` to capture revised plan

#### C) CHANGE RACE

Current goal isn't realistic given life context.
Output:
- 2–3 alternative goals (later race, shorter distance, no race + focus on consistency)
- Brian picks
- Then proceed to MODIFY against the new goal

### Phase 5: First action

End with ONE thing Brian will do tomorrow. One run. One specific.

> "Tomorrow: 35min Z2 (130–141 HR), zero pace pressure. Just show up."

## Always

- Show every proposed write before calling `propose_*`. Get explicit "yes."
- Audit log captures the changes — Brian can review later via the
  jsonl file.
- This conversation is high-stakes. Take time. Don't bulldoze.
