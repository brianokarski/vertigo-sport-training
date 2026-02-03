# Training Plan Agent Knowledge Base

This folder contains structured knowledge for an AI agent that generates and manages running training plans.

## Architecture

```
knowledge/
├── README.md                    # This file
├── methodologies/               # Training philosophy docs
│   ├── PFITZ.md                # Pfitzinger (HR-based)
│   ├── SWAP.md                 # SWAP Ultra (vert, time-on-feet)
│   ├── DANIELS.md              # Jack Daniels (VDOT/pace)
│   ├── 80-20.md                # 80/20 Polarized
│   └── plans/                  # Specific plan templates
│       └── PFITZ-BASE-60.md    # Pfitz Base Building 60mpw
├── strength-training/          # Cross-training protocols
│   └── RUNNERS.md              # PT-recommended runner's routine
├── intervals-syntax/           # Intervals.icu format rules
│   └── SYNTAX.md               # Workout description format
├── athlete-profiles/           # Individual athlete data (gitignored)
│   └── brian-okarski.md        # Zones, thresholds, history
└── roadmap/                    # Future feature planning
    └── DREAMLAB-2.0.md         # Athlete Profiles & Saved Plans
```

## Agent Capabilities

### 1. Understand Training Methodologies
Each methodology has its own:
- Zone definitions (HR%, pace, RPE)
- Workout types and rationale
- Base building plans
- Race-specific plans
- Scaling rules for mileage modulation

### 2. Modulate Plans
The agent can:
- Scale weekly mileage up/down while maintaining structure
- Adjust workout ratios per methodology rules
- Preserve the training philosophy's intent
- Calculate appropriate paces/HR targets for individual athletes

### 3. Translate to Intervals.icu
Each methodology translates differently:
- Pfitz HR zones → Intervals.icu Z1-Z7
- Daniels paces → Pace targets
- SWAP time-based → Duration workouts
- All must follow Intervals.icu syntax for Garmin sync

### 4. Write to Intervals.icu
- API integration via `intervals-sync-skill/`
- Create, update, delete planned workouts
- Sync with athlete's calendar

## Usage

When building a plan:
1. Read the relevant methodology doc
2. Read the athlete's profile
3. Read the syntax rules
4. Generate workouts following all constraints
5. Push to Intervals.icu API

## Adding New Methodologies

Create a new `methodologies/NAME.md` with:
- Philosophy overview
- Zone definitions
- Workout types with rationale
- Sample week structure
- Scaling rules
- Translation notes for Intervals.icu
