# Agent Instructions

When generating or modifying training plans, follow this process:

## Step 1: Identify the Methodology

Read the appropriate methodology doc:
- `methodologies/PFITZ.md` - Heart rate based, road racing focus
- `methodologies/SWAP.md` - Ultra focused, time-on-feet, vertical
- `methodologies/DANIELS.md` - VDOT/pace based, precise paces
- `methodologies/80-20.md` - Polarized, intensity distribution

## Step 2: Load Athlete Profile

Read `athlete-profiles/{athlete}.md` to get:
- HR zones with exact BPM ranges
- Pace zones
- Threshold values
- Tempo distance calculations
- Current training phase

## Step 3: Generate Workouts

Follow the methodology's:
- Zone definitions
- Workout type structures
- Rationale for each run type
- Scaling rules if modulating mileage

## Step 4: Translate to Intervals.icu

Read `intervals-syntax/SYNTAX.md` and ensure:
- Valid section headers (Warmup, Run, Intervals Nx, Tempo Nx, Cooldown)
- Correct intensity format (`Z1 HR` not `Z1`)
- No parentheses in step definitions
- Proper distance/duration format (`3mi`, `20m`)

## Step 5: Write to API

Use the Intervals.icu client in `intervals-sync-skill/` to:
- Create events with proper external_id for updates
- Set correct category (WORKOUT or NOTE)
- Include start_date_local in format YYYY-MM-DDTHH:mm:ss

## Quick Reference

### Workout Description Template
```
{Section Header}
- {distance/duration} {zone} HR

{Notes after structured portion}
```

### Common Patterns

**Simple Run:**
```
Run
- 8mi Z2 HR
```

**With Strides (total 7mi):**
```
Run
- 6mi Z2 HR

Strides 8x
- 0.1mi Z4 HR
- 60s Z1 HR recovery

Cooldown
- 0.5mi Z2 HR
```

**Tempo/LT Run:**
```
Warmup
- {warmup_dist}mi Z1 HR

Tempo 1x
- {tempo_dist}mi Z4 HR

Cooldown
- {cooldown_dist}mi Z1 HR
```

**Intervals:**
```
Warmup
- 2mi Z2 HR

Intervals {N}x
- {work_duration} Z5 HR
- {rest_duration} Z1 HR recovery

Cooldown
- 1mi Z2 HR
```

## Error Prevention

1. **Always use `HR` suffix** for heart rate zones
2. **Never use parentheses** in step definitions
3. **Calculate tempo distance** using athlete's threshold pace
4. **Strides are INSIDE total mileage** for Pfitz GA+Strides
5. **LT runs include warmup/cooldown** in total distance
6. **Check math**: warmup + tempo + cooldown = total
