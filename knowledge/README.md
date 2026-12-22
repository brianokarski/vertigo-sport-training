# Training Plan Agent Knowledge Base

This folder contains structured knowledge for an AI agent that generates and manages running training plans.

## Architecture

```
knowledge/
├── README.md                    # This file
├── AGENT_INSTRUCTIONS.md        # How to generate plans correctly
├── methodologies/               # Training philosophy docs (get_methodology)
│   ├── HIGDON.md               # Hal Higdon half + full (all levels)
│   ├── PFITZ.md                # Pfitzinger (HR-based)
│   ├── SWAP.md                 # SWAP Ultra (vert, time-on-feet)
│   ├── DANIELS.md              # Jack Daniels (VDOT/pace)
│   ├── 80-20.md                # 80/20 Polarized
│   ├── NORWEGIAN-SINGLES.md    # Sub-threshold singles, rolling (no race needed)
│   └── plans/                  # Specific plan templates
│       ├── PFITZ-BASE-60.md    # Pfitz Base Building 60mpw
│       └── SWAP-BASE-12.md     # SWAP 12-week base
├── skills/                      # Coaching procedures (get_skill) — see skills/README.md
│   ├── build-training-plan.md  # Methodology/level → preview → sync
│   ├── build-norwegian-singles.md # Rolling Singles weeks, written by hand to intervals.icu
│   ├── daily-readiness-action.md, compute-readiness.md, spiral-detection.md
│   └── weekly-review.md, workout-debrief.md, training-load-analysis.md, plan-reconciliation.md
├── persona/
│   └── coach.md                 # VertigoMCP coach persona (sent as server instructions)
├── strength-training/
│   └── RUNNERS.md               # PT-recommended runner's routine
├── intervals-syntax/
│   └── SYNTAX.md                # Workout description format
├── reference/                   # Source material (books, prototype)
└── roadmap/
    └── DREAMLAB-2.0.md          # Athlete Profiles & Saved Plans
```

VertigoMCP reads this folder live: `list_methodologies` / `get_methodology`, `list_skills` / `get_skill`, `get_intervals_syntax`, `get_runner_strength_protocol`. Adding a markdown file here makes it available to the coach on the next deploy.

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
- Website: `src/lib/intervals/syncPlan.ts` (via `/api/intervals/sync`)
- VertigoMCP: `propose_*` tools + `propose_sync_plan` (always confirmed in chat)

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
