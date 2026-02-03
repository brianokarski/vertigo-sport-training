# Intervals.icu Workout Syntax

This document defines the exact syntax for writing structured workouts that Intervals.icu can parse and sync to Garmin.

## Critical Rules

1. **Section headers are REQUIRED** for Garmin to parse workouts
2. **Use `HR` suffix for heart rate zones** - `Z1 HR` not just `Z1`
3. **No parentheses in step definitions** - they break the parser
4. **Distance uses unit suffix** - `3mi` or `5km`
5. **Duration uses `m` for minutes, `s` for seconds** - `20m`, `60s`

## Section Headers

These are the valid section headers that Garmin recognizes:

```
Warmup
Run
Intervals Nx
Tempo Nx
Steady State Nx
Cooldown
```

Where `N` is the number of repetitions (e.g., `Intervals 5x`).

## Step Format

Each step follows this format:
```
- {duration_or_distance} {intensity}
```

### Duration-Based
```
- 20m Z2 HR          # 20 minutes at Zone 2 heart rate
- 60s Z1 HR recovery # 60 seconds recovery
- 3m Z4 HR           # 3 minutes at Zone 4
```

### Distance-Based
```
- 3mi Z2 HR          # 3 miles at Zone 2
- 400m Z5 HR         # 400 meters at Zone 5 (NOTE: meters work for short intervals)
- 0.1mi Z4 HR        # 0.1 miles (for strides)
```

## Intensity Formats

### Heart Rate Zones
```
Z1 HR              # Zone 1 (uses your Intervals.icu zones)
Z2 HR              # Zone 2
Z3 HR              # Zone 3
Z4 HR              # Zone 4
Z5 HR              # Zone 5

Z1-Z2 HR           # Range (Zone 1 to 2)
```

### Heart Rate Percentages
```
70-81% HR          # Percentage of MAX HR
80-91% HR          # Percentage of MAX HR

85% LTHR           # Percentage of THRESHOLD HR (LTHR)
95-100% LTHR       # Range of THRESHOLD HR
```

**Key distinction:**
- `n% HR` = percentage of **Max HR**
- `n% LTHR` = percentage of **Lactate Threshold HR**

### Pace-Based
```
E Pace             # Easy pace (Daniels)
T Pace             # Threshold pace
I Pace             # Interval pace
M Pace             # Marathon pace

7:30/mi Pace       # Specific pace per mile
4:40/km Pace       # Specific pace per km
```

### Power-Based (Cycling/Running Power)
```
Z3 Power           # Power zone 3
200w               # Specific watts
```

## Complete Workout Examples

### Simple Run
```
Run
- 8mi Z2 HR
```

### General Aerobic + Strides (7mi total)
```
Run
- 6mi 70-81% HR

Strides 8x
- 0.1mi Z4 HR
- 60s Z1 HR recovery

Cooldown
- 0.5mi Z2 HR
```

### Lactate Threshold (7mi w/20min tempo)
```
Warmup
- 2mi Z1 HR

Tempo 1x
- 3mi Z4 HR

Cooldown
- 2mi Z1 HR
```

### VO2max Intervals
```
Warmup
- 2mi Z2 HR

Intervals 5x
- 3m Z5 HR
- 3m Z1 HR recovery

Cooldown
- 1mi Z2 HR
```

### Tempo Intervals
```
Warmup
- 15m Z2 HR

Tempo 3x
- 10m Z4 HR
- 3m Z1 HR recovery

Cooldown
- 10m Z2 HR
```

### Steady State Run
```
Warmup
- 15m Z2 HR

Steady State 2x
- 20m Z3 HR
- 5m Z1 HR recovery

Cooldown
- 10m Z2 HR
```

### Long Run with Progression
```
Run
- 90m Z2 HR

Steady State 1x
- 30m Z3 HR

Cooldown
- 10m Z2 HR
```

## Common Mistakes

### WRONG: Missing HR suffix
```
- 3mi Z2              # BAD - will show (0-0w)
- 3mi Z2 HR           # GOOD
```

### WRONG: Parentheses in steps
```
- 3mi Z2 HR (150-160bpm)    # BAD - breaks parser
- 3mi Z2 HR                  # GOOD
```

### WRONG: Invalid section header
```
Main Set              # BAD - not recognized
Run                   # GOOD
```

### WRONG: Inconsistent formatting
```
-3mi Z2 HR            # BAD - no space after dash
- 3mi Z2 HR           # GOOD
```

## Notes Section

You can add notes after the structured portion. These won't be parsed but will display:

```
Warmup
- 2mi Z1 HR

Tempo 1x
- 3mi Z4 HR

Cooldown
- 2mi Z1 HR

Week 5/10 Pfitz Base Building
This is a lactate threshold workout.
Focus on maintaining even effort throughout the tempo portion.
```

## Methodology-Specific Translation

### Pfitz → Intervals.icu
| Pfitz Zone | Format |
|------------|--------|
| Recovery (<76%) | Z1 HR |
| GA (70-81%) | 70-81% HR or Z1-Z2 HR |
| Endurance (74-84%) | 74-84% HR or Z2 HR |
| LT (80-91%) | Z4 HR |
| VO2 (94-98%) | Z5 HR |

### Daniels → Intervals.icu
| Daniels Pace | Format |
|--------------|--------|
| E (Easy) | E Pace or specific pace |
| M (Marathon) | M Pace |
| T (Threshold) | T Pace |
| I (Interval) | I Pace |
| R (Repetition) | R Pace |

### SWAP → Intervals.icu
| SWAP Zone | Format |
|-----------|--------|
| Zone 1 (RPE 1-4) | Z1 HR |
| Zone 2 (RPE 5-6) | Z2 HR |
| Zone 3 (RPE 7-8) | Z3-Z4 HR |
| Zone 4 (RPE 9-10) | Z5 HR |

### 80/20 → Intervals.icu
| 80/20 Zone | Format |
|------------|--------|
| Zone 1 | Z1 HR |
| Zone 2 | Z2 HR |
| Zone 3 (Threshold) | Z4 HR |
| Zone 4 | Z5 HR |
| Zone 5 | Z5-Z6 HR |
