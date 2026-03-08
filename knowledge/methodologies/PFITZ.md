# Pfitzinger Methodology

**Source**: Pete Pfitzinger - "Faster Road Racing", "Advanced Marathoning"
**Primary Metric**: Heart Rate (% of Max HR)
**Plans Available**: Base Building (30-60mpw), 22/66 Ultra (Saddles 50), 5K-Half Marathon, Marathon

## Philosophy

Pfitzinger emphasizes aerobic development through high-volume, moderate-intensity training. The majority of running is easy/aerobic, with strategic harder efforts to develop lactate threshold and VO2max.

## Heart Rate Zones

| Zone | Name | % Max HR | % HRR | Purpose |
|------|------|----------|-------|---------|
| Recovery | Recovery | <76% | <70% | Active recovery, pre-workout |
| GA | General Aerobic | 70-81% | 62-75% | Aerobic base, most common run |
| Endurance | Endurance | 74-84% | 65-78% | Long runs, aerobic development |
| LT | Lactate Threshold | 80-91% | 75-88% | Tempo runs, threshold development |
| VO2 | VO2max | 94-98% | 92-97% | Interval training, speed |

### Key Distinction: GA vs Endurance
- **General Aerobic (70-81%)**: Conversational, most common run type
- **Endurance (74-84%)**: Slightly harder, used for long runs
- These overlap but Endurance pushes the upper range

## Workout Types

### Recovery Run
- **Intensity**: <76% max HR
- **Purpose**: Active recovery between hard efforts
- **Duration**: 20-45 minutes
- **Rationale**: Promotes blood flow without adding stress

### General Aerobic (GA)
- **Intensity**: 70-81% max HR
- **Purpose**: Build aerobic base, daily training staple
- **Duration**: 30-70 minutes
- **Rationale**: Develops mitochondria, capillaries, fat oxidation

### Endurance Run
- **Intensity**: 74-84% max HR
- **Purpose**: Long run aerobic development
- **Duration**: 60-120+ minutes
- **Rationale**: Builds endurance, mental toughness, glycogen depletion adaptation

### GA + Strides (Speed)
- **Base Run**: GA intensity
- **Strides**: 8x100m at tempo effort (80-91% HR)
- **Recovery**: 60 seconds between strides
- **IMPORTANT**: Strides are INCLUDED in total mileage
- **Rationale**: Maintains leg speed, neuromuscular coordination

### Lactate Threshold (LT/Tempo)
- **Intensity**: 80-91% max HR
- **Structure**: Warmup + Tempo + Cooldown = TOTAL DISTANCE
- **Tempo Duration**: 20-40 minutes continuous
- **Rationale**: Raises lactate threshold, improves race pace sustainability

Example: 7mi LT w/20min tempo
- 2mi warmup (GA)
- ~3mi tempo (at athlete's threshold pace)
- 2mi cooldown (GA)
- Total: 7mi

### VO2max Intervals
- **Intensity**: 94-98% max HR (3K-5K race effort)
- **Structure**: Warmup + Intervals + Cooldown
- **Work**: 3-5 min intervals
- **Recovery**: 50-90% of work time (jog)
- **Rationale**: Develops maximum oxygen uptake

## Base Building Plan Structure

Pfitz base building follows a progressive structure:

### Weekly Pattern
- Monday: REST
- Tuesday: GA
- Wednesday: GA (shorter)
- Thursday: Endurance
- Friday: Recovery or REST
- Saturday: GA, GA+Strides, or LT
- Sunday: Long Run (Endurance)

### Progression (10 weeks to 60mpw)
- Weeks 1-3: Build aerobic base (GA + Endurance only)
- Week 4+: Add strides
- Week 5+: Add tempo/LT runs
- Increase mileage ~10% per week or 1mi per run day

### Mileage Scaling Rules
When scaling Pfitz plans:
1. Maintain workout TYPE distribution
2. Long run = 25-30% of weekly mileage
3. Quality sessions (LT, VO2) stay proportional
4. Add/remove mileage from GA runs first
5. Never cut recovery runs shorter than 3mi

## Intervals.icu Translation

### Zone Mapping
| Pfitz Zone | Intervals.icu Format |
|------------|---------------------|
| Recovery | Z1 HR |
| General Aerobic | 70-81% HR |
| Endurance | 74-84% HR |
| Lactate Threshold | Z4 HR or 80-91% HR |
| VO2max | Z5 HR |

### Workout Format Examples

**GA Run:**
```
Run
- 8mi 70-81% HR
```

**GA + Strides (7mi total):**
```
Run
- 6mi 70-81% HR

Strides 8x
- 0.1mi Z4 HR
- 60s Z1 HR recovery

Cooldown
- 0.5mi 70-81% HR
```

**LT Run (7mi w/20min tempo):**
```
Warmup
- 2mi Z1 HR

Tempo 1x
- 3mi Z4 HR

Cooldown
- 2mi Z1 HR
```
