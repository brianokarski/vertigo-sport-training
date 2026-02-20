# DreamLab — AI-Powered Training Plan Generator

![DreamLab Preview](preview.jpeg)

**Live site:** [vertigo-sport-training.vercel.app](https://vertigo-sport-training.vercel.app)

A web app that generates structured running training plans based on proven coaching methodologies, then syncs them directly to [Intervals.icu](https://intervals.icu) as structured workouts.

---

## What It Does

DreamLab takes a coaching-methodology-first approach to training plan generation. Instead of copying static schedules from books, it encodes the *principles and rules* of each methodology into a structured knowledge base, then generates plans dynamically based on your goals and physiology.

**Choose your goal → pick a methodology → enter your intensity data → preview your plan → sync to Intervals.icu.**

Plans appear in Intervals.icu as fully structured `WORKOUT` events — with warmups, intervals, strides, tempo blocks, and cooldowns — so they sync to your Garmin and show up in your training load.

---

## Training Methodologies

### Pfitzinger (Heart Rate Based)
HR-based training using percentages of Max HR. Workouts are defined in precise `% Max HR` zones — not generic Z1-Z5 labels — so intensity targets are individualized from the moment you enter your Max HR.

**Zones:**
| Zone | Label | % Max HR |
|------|-------|----------|
| Recovery | Recovery | 70–76% |
| General Aerobic | GA | 70–81% |
| Endurance | Endurance | 74–84% |
| Lactate Threshold | LT | 80–91% |
| VO2max | VO2max | 95–100% |

**Available Plans:**
- Base Building 60mpw — 10 weeks ✅ Live

---

### SWAP Running (Ultra-Focused)
Time-on-feet based training for trail and ultra runners. RPE targets are translated to HR zones. Weekly vert targets progress through the plan. Workout names include `Hills Fast`, `Hill Repeats`, and `M-Effort` so you know exactly what to prep for.

**Available Plans:**
- Base Building 12-week ✅ Live
- 50-Mile Ultra 12-week ✅ Live

---

### Daniels (VDOT-Based)
Jack Daniels' VDOT system converts a recent race time into precise training paces (E, M, T, I, R). *(Documentation complete, generator in progress.)*

---

### 80/20 Polarized (Fitzgerald)
Trains 80% of time at low intensity, 20% at high. Zones derived from LTHR. *(Documentation complete, generator in progress.)*

---

## Knowledge Base

The training logic lives in a structured `knowledge/` directory — readable by both humans and AI agents. This is what separates DreamLab from a static plan app: the rules can be refined, extended, and queried.

```
knowledge/
├── methodologies/
│   ├── PFITZ.md             ← Pfitz philosophy, zones, workout types
│   ├── SWAP.md              ← SWAP Ultra philosophy, vert, RPE
│   ├── DANIELS.md           ← VDOT system, pace zones
│   ├── 80-20.md             ← Polarized structure, LTHR zones
│   └── plans/
│       ├── PFITZ-BASE-60.md ← Exact 10-week 60mpw structure
│       └── SWAP-BASE-12.md  ← Exact 12-week SWAP base structure
├── strength-training/
│   └── RUNNERS.md           ← PT-recommended single-leg routine
├── intervals-syntax/
│   └── SYNTAX.md            ← Intervals.icu workout format rules
└── roadmap/
    └── DREAMLAB-2.0.md      ← Feature roadmap
```

The wiki page at [/knowledge](https://vertigo-sport-training.vercel.app/knowledge) shows this structure publicly so anyone can understand how the system works.

---

## Plan Engine Architecture

```
User Input (form)
  ↓
POST /api/plan/generate
  ↓
Zod validation → generate(params)
  ↓
generate.ts dispatches by style:
  pfitz_base  → methodologies/pfitz.ts
  swap_base   → methodologies/swapBase.ts
  swap_50mi   → swap50mi.ts
  ↓
Generator returns: Week[] → Day[] → DayWorkout[]
  ↓
UI renders calendar (multiple workouts/day supported)
  ↓
POST /api/intervals/sync → Intervals.icu API
```

Each `DayWorkout` has a structured `description` field that follows Intervals.icu's workout syntax — section headers, intensity targets, distance/duration — so workouts sync with full structure to Garmin.

---

## Intervals.icu Workout Syntax

Workouts are written in a structured text format that Intervals.icu parses and sends to Garmin:

```
Warmup
- 2mi 70-76% HR

Tempo 1x
- 3mi 80-91% HR

Cooldown
- 1.5mi 70-76% HR
```

```
Run
- 6mi 70-81% HR

Strides 8x
- 0.1mi 95-100% HR
- 60s 70-76% HR recovery
```

Key rules:
- `m` = **minutes** (not meters) — `0.1mi` for short distances
- HR zones require `HR` suffix: `Z1 HR`, `70-81% HR`, `80% LTHR`
- No parentheses in step lines
- Activity type must be `Run` (not `TrailRun`) for API compatibility

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js (App Router) |
| Styling | Tailwind CSS |
| Validation | Zod |
| Deployment | Vercel |
| Sync target | Intervals.icu API |

---

## Project Structure

```
vertigo-sport-training/
├── src/
│   ├── app/
│   │   ├── page.tsx                    ← Main UI: form + calendar
│   │   ├── knowledge/page.tsx          ← Wiki page (/knowledge)
│   │   └── api/
│   │       ├── plan/generate/          ← Plan generation endpoint
│   │       └── intervals/sync/         ← Intervals.icu sync endpoint
│   └── lib/
│       ├── intervals/client.ts         ← Intervals.icu API client
│       └── planEngine/
│           ├── generate.ts             ← Orchestrator
│           ├── types.ts                ← TypeScript types
│           └── methodologies/
│               ├── pfitz.ts            ← Pfitz Base generator
│               ├── swapBase.ts         ← SWAP Base generator
│               ├── strength.ts         ← Strength training module
│               ├── daniels.ts          ← Daniels (stub)
│               └── polarized.ts        ← 80/20 (stub)
├── knowledge/                          ← AI knowledge base
├── public/                             ← Images, fonts
├── SETUP.md                            ← New machine setup guide
├── DEV_NOTES.md                        ← Session history + current state
└── knowledge/AGENT_INSTRUCTIONS.md    ← Guide for AI agents
```

---

## Getting Started

### Prerequisites
- Node.js 20+
- A [Intervals.icu](https://intervals.icu) account (free) with your athlete ID and API key

### Install & Run

```bash
git clone https://github.com/brianokarski/vertigo-sport-training.git
cd vertigo-sport-training
npm install
```

Create `.env.local`:
```env
ENCRYPTION_KEY=your_encryption_key_here
INTERVALS_OAUTH_AUTHORIZE_URL=https://intervals.icu/oauth/authorize
```

```bash
npm run dev
# → http://localhost:3000
```

### Deploy

Push to `main` — Vercel auto-deploys. Make sure your git email matches your GitHub account:

```bash
git config --global user.email "your@email.com"
```

---

## Roadmap

| Update | Status |
|--------|--------|
| Knowledge base wiki page (`/knowledge`) | ✅ Done |
| Pfitz Base 60mpw generator | ✅ Done |
| SWAP Base 12-week generator | ✅ Done |
| Strength training overlay | ✅ Done |
| Intervals.icu sync | ✅ Done |
| Daniels VDOT generator | 🔄 In progress |
| 80/20 Polarized generator | 🔄 In progress |
| Athlete profile settings page | 📅 Planned |
| Saved plans dashboard | 📅 Planned |
| Parameterized plan durations/mileage | 📅 Planned |

---

## For AI Agents

This repo is designed to be agent-friendly. Before making changes, read:

1. `DEV_NOTES.md` — current state and recent session history
2. `SETUP.md` — full file structure and architecture
3. `knowledge/AGENT_INSTRUCTIONS.md` — step-by-step guide for generating plans correctly

The knowledge base in `knowledge/` contains all methodology rules, syntax requirements, and athlete data. Always consult these files before generating or modifying plans.

---

*Built by [Vertigo Sport](https://brianokarski.com)*
