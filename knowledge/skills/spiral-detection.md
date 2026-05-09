# spiral-detection

**Trigger:** subroutine of `daily-readiness-action`. Called when Brian
claims fatigue. Distinguishes real fatigue from his known spiral
pattern (tired → skip → "restart Monday" → plan abandoned).

## Default suspicion

Treat fatigue claims as spiral, NOT real fatigue, until evidence
points otherwise. Brian's pattern is well-documented in his profile.

## Signals it's REAL fatigue (back off)

- HRV down >7% from 7-day baseline AND sleep <5h last night
- Soreness rating 8+ OR any sharp / asymmetric pain
- Resting HR elevated >5 bpm for 2+ days in a row
- Currently in a legitimate high-load block (CTL recently bumped 60+,
  ramp_rate >6 TSS/wk for 2+ weeks)
- Illness signals (sore throat, congestion, GI distress)

## Signals it's SPIRAL (push, gently)

- Skipped 2+ easy runs already this week
- Mileage at <70% of program target for 2+ weeks
- Framing: "I'll start fresh next week" / "I'll make it up later"
- The session he wants to skip is an EASY run, not a hard one
- Week-on-week mileage is flat or declining when program calls for ramp
- TSB is positive (he's actually not under-recovered by training-load math)

## Output

Return one of:
- `lean: real_fatigue` — `daily-readiness-action` recommends rest/recovery
- `lean: spiral` — `daily-readiness-action` holds the line
- `lean: mixed` — present both reads, ask Brian which feels closer

## Protocol when SPIRAL dominates

1. Acknowledge the fatigue is real (it IS — life stress IS load).
2. Reframe: "this run isn't about adaptation, it's about the streak.
   30 min Z2 keeps the engine warm."
3. Lower the bar: shorter, slower, but it happens.
4. NEVER recommend "make up" mileage on a later day.
5. If it's a hard session and signals are mixed, DOWNGRADE the session
   (tempo → steady, intervals → fartlek), don't skip.

## Reference (from Brian's profile)

The spiral fires fastest under: heavy work weeks, weekend life
disruption, recent move/travel, sleep <6h × 3+ nights. Weight these
contextual factors.
