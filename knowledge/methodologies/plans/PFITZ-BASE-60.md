# Pfitz Base Building: Up to 60 Miles (97 km) per Week

**Source**: Pete Pfitzinger - "Faster Road Racing"
**Duration**: 10 weeks
**Peak Volume**: 60 miles (97 km)

## Weekly Schedule

| Week | Mon | Tue | Wed | Thu | Fri | Sat | Sun | Total |
|------|-----|-----|-----|-----|-----|-----|-----|-------|
| 1 | Rest/XT | GA 8mi | GA 4mi | End 9mi | Rest/XT | GA 6mi | End 11mi | **38mi** |
| 2 | Rest/XT | GA 8mi | GA 4mi | End 10mi | Rest/XT | GA 7mi | End 12mi | **41mi** |
| 3 | Rest/XT | GA 8mi | GA 4mi | End 10mi | Rest/XT | GA 7mi | End 12mi | **41mi** |
| 4 | Rest/XT | GA 8mi | GA 4mi | End 10mi | Rec 4mi | GA+Speed 7mi (8×100m) | End 13mi | **46mi** |
| 5 | Rest/XT | GA 9mi | GA 5mi | End 11mi | Rec 4mi | LT 7mi (20min tempo) | End 13mi | **49mi** |
| 6 | Rest/XT | GA 9mi | GA 5mi | End 11mi | Rec 4mi | GA+Speed 7mi (8×100m) | End 13mi | **49mi** |
| 7 | Rest/XT | GA 10mi | GA 5mi | End 12mi | Rec 4mi | LT 8mi (22min tempo) | End 14mi | **53mi** |
| 8 | Rest/XT | GA 10mi | GA 6mi | End 12mi | Rec 5mi | GA+Speed 9mi (10×100m) | End 14mi | **56mi** |
| 9 | Rest/XT | GA 10mi | GA 6mi | End 12mi | Rec 5mi | LT 9mi (24min tempo) | End 14mi | **56mi** |
| 10 | Rest/XT | GA 11mi | GA 7mi | End 12mi | Rec 6mi | GA+Speed 10mi (10×100m) | End 14mi | **60mi** |

## Key Notes

### Weekly Pattern
- **Monday**: Always Rest or Cross-Training
- **Tuesday**: General Aerobic (longest weekday GA)
- **Wednesday**: General Aerobic (shorter)
- **Thursday**: Endurance
- **Friday**: Rest/XT (weeks 1-3) → Recovery (weeks 4+)
- **Saturday**: GA → GA+Speed or LT (alternating from week 4)
- **Sunday**: Endurance (Long Run)

### Progression
- **Weeks 1-3**: Pure aerobic base (no strides, no tempo, Friday rest)
- **Week 4**: Add strides (8×100m), Friday becomes Recovery run
- **Week 5**: Add LT runs (20min tempo)
- **Weeks 5-10**: Alternate LT and GA+Speed on Saturdays
- **Weeks 8-10**: Increase strides to 10×100m

### Strides
- **Weeks 4-7**: 8 × 100m strides
- **Weeks 8-10**: 10 × 100m strides
- Strides are INCLUDED in total mileage
- Run at LT effort (80-91% Max HR)
- 60 second recovery jog between each

### LT Runs
- Total distance INCLUDES warmup + tempo + cooldown
- **Week 5**: 7mi total, 20min tempo
- **Week 7**: 8mi total, 22min tempo
- **Week 9**: 9mi total, 24min tempo
- Tempo at 80-91% Max HR

## Intensity Zones (% Max HR)

| Zone | Pfitz Name | % Max HR | Purpose |
|------|------------|----------|---------|
| Recovery | Recovery | 70-76% | Easy, pre/post workout |
| GA | General Aerobic | 70-81% | Aerobic base, conversational |
| End | Endurance | 74-84% | Long runs, sustained effort |
| LT | Lactate Threshold | 80-91% | Tempo runs |

## Intervals.icu Format

### GA Run
```
Run
- {miles}mi 70-81% HR
```

### Endurance Run
```
Run
- {miles}mi 74-84% HR
```

### Recovery Run
```
Run
- {miles}mi 70-76% HR
```

### GA + Speed (Strides)
```
Run
- {main_miles}mi 70-81% HR

Strides {N}x
- 0.1mi 80-91% HR
- 60s 70-76% HR recovery

Cooldown
- 0.5mi 70-81% HR
```

### LT Run (e.g., 7mi w/20min tempo)
```
Warmup
- 2mi 70-76% HR

Tempo 1x
- {tempo_min}m 80-91% HR

Cooldown
- {cooldown_miles}mi 70-76% HR
```

## Scaling

This plan can be scaled to different peak volumes:
- **45mpw**: Multiply all distances by 0.75
- **50mpw**: Multiply all distances by 0.83
- **55mpw**: Multiply all distances by 0.92

Maintain the same workout structure and progression timing.
