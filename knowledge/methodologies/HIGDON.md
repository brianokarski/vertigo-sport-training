# Hal Higdon — Half & Full Marathon Programs

The most widely used beginner-to-intermediate plans in running. Simple, consistent, built around one weekly long run. Source: halhigdon.com training programs (Novice 1/2, Intermediate 1/2, Advanced). DreamLab encodes the published schedules and generates them as `methodology: "higdon"`.

## Philosophy

- **The long run is the key.** "You can skip an occasional workout, but do not cheat on the long runs." Everything else in the week supports it.
- **Consistency over heroics.** Most running is easy and conversational. No zones obsession: the programs are distance-based, with "pace" meaning goal race pace.
- **Do more toward the end than the start.** Midweek mileage rises alongside the long run; weekday totals roughly match the weekend long run.
- **Rest is training.** Novice plans rest Monday and Friday, around the long run.
- **Juggle freely.** Swapping days to fit life is fine, as long as hard days don't stack and the long run happens.
- **20 miles is enough.** Higdon sees no benefit in marathon training runs past 20; save energy for quality during the week.

## Levels — who each is for

| Distance | Level | Runner | Runs/wk | Peak long run | What's added |
|---|---|---|---|---|---|
| Half (12 wk) | Novice 1 | First half; can run 3mi | 4 + cross | 10mi | Pure easy running, cross Sat |
| | Novice 2 | Has done a half or runs regularly | 4 + cross | 12mi (Sat) | Race-pace Wednesdays |
| | Intermediate 1 | Wants to race, 5 days/wk | 5 + cross | 12mi | Pace runs Wed + Sat |
| | Intermediate 2 | Wants speed | 5 + cross | 12mi | 400s @ 5K pace ↔ tempo; 3 tune-up races |
| | Advanced | Experienced racer | 6 | 2:00 by time | Hills/400/800/1600, Thu tempo, Sat pace, 3/1 long runs |
| Full (18 wk) | Novice 1 | First marathon; base ~15-25 mpw | 4 + cross | 20mi ×1 (Sat) | Easy running only |
| | Novice 2 | Done one, wants a bit more | 4 + cross | 20mi ×1, 19mi | Marathon-pace Wednesdays |
| | Intermediate 1 | Comfortable running 5 days | 5 + cross | 20mi ×2 | Sat pace + Sun long (back-to-back) |
| | Intermediate 2 | More mileage | 5 + cross | 20mi ×3 | Long run starts at 10mi, midweek to 10mi |
| | Advanced 1 | Hard core, BQ chasers | 6 | 20mi ×3 | One speed day (hill / tempo / 800s rotation) |
| | Advanced 2 | Hardest | 6 | 20mi ×3 | Two speed days every week |

Picking a level: choose by current weekly mileage and how many days the athlete can run. If unsure, go one level down. Novice → Intermediate is about volume; Intermediate 2 / Advanced is about adding speedwork.

## Structural rules (how the plans are built)

### Half marathon (12 weeks)
- Long run builds ~1mi per week: N1 4 → 10, N2/I1 4 → 12, I2 5 → 12; Advanced 90 min → 2:00 by time.
- **Tune-up races replace the long run**: 5K week 6, 10K week 9 (N1, N2, I1); I2/Advanced race every 3rd week (5K wk 3, 10K wk 6, 15K wk 9). Friday before a race = "rest or easy run".
- Midweek easy runs (Tue/Thu) climb 3 → 5mi in 0.5mi steps every 2 weeks.
- Intermediate pace runs alternate weeks on Wednesday (4 → 8mi) and appear most Saturdays (3-5mi).
- Taper: one week. Race week ≈ 4 / 4 pace / 2 / rest / rest / race.

### Marathon (18 weeks)
- **3-week cycles**: two build weeks, then a step-back ("stepback week… to gather strength for the next push"). E.g. Int 2: 10, 11, 8 · 13, 14, 10 · 16, 17, HM · 19, 20, 12 · 20, 12, 20 · 12, 8, race.
- Half-marathon tune-up mid-plan (week 8 Novice 1, week 9 others) replaces the long run.
- Peak: 20mi once (Novice), twice (Int 1), three times (Int 2, Adv), alternating with 12mi weeks.
- Wednesday "sorta-long run" builds 3 → 10mi.
- Intermediate/Advanced: **Saturday pace run + Sunday long run** — running long on tired legs.
- Taper: three weeks (long run 12 → 8 → race).

## Workout definitions → Intervals.icu

| Higdon term | Meaning | DreamLab target |
|---|---|---|
| run | Easy, conversational. "If you can't hold a conversation, you're running too fast." | `65-75% HR` (Higdon's number, % max HR) |
| long run | Comfortable; 30-90 s/mi slower than goal marathon pace. Walk aid stations if you like. | `65-75% HR` |
| pace | Goal **race** pace (half or full). Short warmup first. | goal pace ±5s, else 83-88% HR (half) / 79-84% HR (full) |
| tempo | Continuous: ~⅓ easy, build gradually to near 10K pace two-thirds in, ease off. Times are guidelines. | easy → 10K pace +5-15s → easy |
| 400 / 800 / 1600 | Repeats at 5K / 10K / race pace; jog or walk between. Marathon 800s ≈ Yasso. | Riegel-derived 5K/10K pace ±3s |
| hill | 200-400m hill, run up hard, jog/walk down. | 90s @ 88-95% HR, 2m recovery |
| 3/1 | First ¾ comfortable, last ¼ near race pace. | 75% easy + 25% race pace |
| cross | Easy aerobic cross-training (bike, swim, walk, elliptical) — recovery, not hard. | Intervals type `Workout` |
| rest | Rest. "As important as the runs." | (no event) |

Paces come from a goal finish time via Riegel (T₂ = T₁ × (D₂/D₁)^1.06). Without a goal time every hard target falls back to % max HR. Distances in intervals syntax use `km` for repeats because `m` means minutes.

## Coaching notes

- First-timers don't know marathon pace: long runs by feel, conversational.
- Walking breaks are fine (Higdon recommends walking aid stations).
- Missed a week? Don't cram. Repeat the previous week or resume where the calendar is, skipping the lost long run increase. Never skip the step-back logic to "catch up".
- Missed the long run? Move it, don't drop it; shorten the next one rather than jumping 2+ miles.
- Race moved? Re-generate the plan for the new date and re-sync (`propose_sync_plan` mode replace only touches this plan's workouts).
- Advanced plans assume real experience. If speedwork leaves the athlete flat, drop to the Intermediate equivalent.
- Higdon plans are distance-based; pair with HRV/readiness skills to adjust day-to-day effort.
