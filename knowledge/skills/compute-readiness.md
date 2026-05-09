# compute-readiness

**Trigger:** subroutine. Inputs are wellness + form data. Output is a
readiness score 1–10 and signal breakdown.

## Inputs

- `wellness_7d` — last 7 days from `get_wellness(7)`
- `form` — `get_fitness_form()` (latest CTL/ATL/TSB + 90-day series)

## Procedure

### 1. Compute deltas

- `hrv_today` = wellness_7d[0].hrv
- `hrv_baseline` = mean(wellness_7d[1..6].hrv) excluding nulls
- `hrv_pct_delta` = (hrv_today − hrv_baseline) / hrv_baseline × 100

- `sleep_last_night` = wellness_7d[0].sleep_h
- `sleep_7d_avg` = mean(wellness_7d.sleep_h)
- `sleep_delta_h` = sleep_last_night − sleep_7d_avg

- `soreness_today` = wellness_7d[0].soreness  (intervals.icu manual entry, 1–10)
- `fatigue_today` = wellness_7d[0].fatigue

- `tsb` = form.tsb
- `ramp_rate` = form.ramp_rate (TSS/wk)

### 2. Score (1–10) using weighted signals

Start from 7 (baseline = neutral). Apply adjustments:

| Signal | Adjustment |
|---|---|
| HRV ≥ +5% vs baseline | +1 |
| HRV between −5% and +5% | 0 |
| HRV between −5% and −10% | −1 |
| HRV < −10% | −2 |
| Sleep last night ≥ 7h | +1 |
| Sleep last night 6–7h | 0 |
| Sleep last night 5–6h | −1 |
| Sleep last night <5h | −2 |
| Soreness ≤3 | 0 |
| Soreness 4–6 | −1 |
| Soreness 7–8 | −2 |
| Soreness 9–10 | −3 |
| TSB ≥ +5 (fresh) | +1 |
| TSB between −10 and +5 | 0 |
| TSB between −20 and −10 | −1 |
| TSB < −20 | −2 |
| Ramp_rate >7 TSS/wk for 2+ wks | −1 (overshooting) |
| Sharp / asymmetric pain claim | −3 (override) |

Clamp to [1, 10].

### 3. Lean classification

- `score >= 8` → `fresh`
- `score 6–7` AND most negatives are sleep/HRV → `mixed`
- `score 6–7` AND most negatives are skipped sessions / behavioral → `spiral`
- `score 4–5` → `mixed` — ask `spiral-detection` to call it
- `score <= 3` AND HRV/sleep flag dominant → `real_fatigue`
- `score <= 3` AND signals mostly behavioral → `spiral`

### 4. Output

```json
{
  "score": 6,
  "lean": "mixed",
  "signals": {
    "hrv_pct_delta": -8.2,
    "sleep_last_night_h": 5.1,
    "sleep_7d_avg_h": 5.8,
    "soreness": 4,
    "tsb": -12,
    "ramp_rate_tss_per_wk": 4.2
  },
  "rationale": "HRV down 8%, sleep <6h last night, TSB -12. Two negatives but no red flags."
}
```

## Notes

- Always include the rationale string. Brian wants to see the reasoning.
- If any input is missing, name it in rationale ("HRV not recorded today
  — score includes only sleep, soreness, TSB").
- Never invent data.
