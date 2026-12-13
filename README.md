# Vertigo Sport — DreamLab + VertigoMCP

![Vertigo Sport](preview.jpeg)

**Live:** [vertigorunning.com](https://www.vertigorunning.com) · [Connect Claude](https://www.vertigorunning.com/connect) · [Knowledge Base](https://www.vertigorunning.com/knowledge) · [Sample Plan](https://www.vertigorunning.com/2026-training-plan)

Running training built on proven coaching methodologies, synced to [Intervals.icu](https://intervals.icu) as structured workouts that land on your Garmin.

Three parts, one codebase:

| | What it is |
|---|---|
| **DreamLab** | Web plan generator. Pick a race, a methodology and a level → preview → sync the whole plan to Intervals.icu (or download `.ics` / CSV). |
| **VertigoMCP** | An MCP server that plugs Intervals.icu into Claude (web, desktop, phone). Reads your training, coaches from it, builds and edits plans on your calendar. Friends can connect their own account at `/connect`. |
| **Knowledge base** | `knowledge/` — methodology docs, coaching skills, workout syntax. The single source of truth for both the generator and the coach. |

---

## Training methodologies

| Methodology | Plans | Intensity | Status |
|---|---|---|---|
| **Hal Higdon** | Half (12 wk): Novice 1/2, Intermediate 1/2, Advanced · Marathon (18 wk): Novice 1/2, Intermediate 1/2, Advanced 1/2 | Easy 65-75% max HR; race / 10K / 5K pace from a goal time (HR fallback) | ✅ Live |
| **Pfitzinger** | Base Building 60mpw (10 wk) · Race-specific 5K → 50mi (8-24 wk) | % Max HR (Recovery, GA, Endurance, LT, VO2max) | ✅ Live |
| **SWAP** (Koop) | Trail Base 12 wk · 50-Mile Ultra 12 wk | % Max HR, vert progression | ✅ Live |
| **Daniels** | Foundation · 2Q race plans | VDOT paces (E, M, T, I, R) | ✅ Live |
| **Norwegian Singles** | 5K → Marathon sub-threshold | LT1 / LT2 HR | 🔄 Spec approved |
| **80/20** (Fitzgerald) | — | % LTHR | 📅 Planned |

Optional strength overlay (runner-specific single-leg routine) on any plan. Methodology details live in `knowledge/methodologies/*.md` and on the [Knowledge Base](https://www.vertigorunning.com/knowledge) page.

---

## VertigoMCP

A remote MCP server at `/api/mcp` (Streamable HTTP, stateless — fits Vercel serverless).

### Connecting

| Who | How |
|---|---|
| **Owner (Brian)** | Claude → Settings → Connectors → Add custom connector → `https://www.vertigorunning.com/api/mcp?mcp_secret=<MCP_SHARED_SECRET>` (or `Authorization: Bearer <secret>`). Full toolset incl. Dropbox profile, lifting, nutrition. |
| **Anyone with Intervals.icu** | Paste their API key at [`/connect`](https://www.vertigorunning.com/connect) → get a personal link `…/api/mcp?token=vg1.…`. The key is AES-256-GCM encrypted into the link (key derived from `MCP_SHARED_SECRET`); nothing is stored. Intervals.icu + knowledge tools only. Revoke by regenerating the Intervals.icu key; rotating `MCP_SHARED_SECRET` revokes every guest link. |

Then start a chat and say "hey" — VertigoMCP opens with a live snapshot (sleep, HRV, resting HR, form, next workout) and a rundown of what it can do.

### What it can do

**Read (Intervals.icu):** activities with laps, time in HR/pace/GAP zones, HR-drift streams, running dynamics · every wellness field (sleep, HRV, RHR, soreness, readiness, steps…) · CTL/ATL/TSB up to 10 years · readable zone tables for every sport · best efforts 400m → marathon + critical speed · weekly summaries · gear/shoe mileage · planned workouts, notes, races.

**Write (always confirmed in chat first):** create / edit / delete / replace-week workouts · sync an entire generated plan · edit completed activities · calendar notes · log wellness (soreness, fatigue, mood, sleep quality, weight).

**Plans:** `list_plan_options` → `generate_training_plan` (preview) → `propose_sync_plan` (writes; skips past dates; only ever touches workouts it created). Uses the same plan engine as the site.

**Knowledge:** methodologies, coaching skills (readiness, spiral detection, workout debrief, weekly review, training-load analysis, plan reconciliation, build-training-plan), Intervals.icu syntax, runner strength.

**Owner-only:** athlete profile + session notes (Dropbox `/Coach`), Stronglifts history and PRs, Cronometer food log / macros / micronutrients.

**Built-in behaviour:** server `instructions` carry the coach persona (`knowledge/persona/coach.md`) for the owner and a generic coach brief for guests; `get_started` returns the capability overview (brief / full). Writes are audit-logged to Dropbox (owner).

---

## Architecture

```
DreamLab (/)                          VertigoMCP (/api/mcp)
  form → POST /api/plan/generate        Claude ↔ MCP tools (tools-registry.ts)
          │                                │            │
          ▼                                ▼            ▼
      planEngine/generate.ts  ◄──── tools/plans.ts   tools/intervals.ts, writeTools/*
        higdon · pfitz · swapBase · swap50mi · generic (Daniels, Pfitz race)
          │                                │
          ▼                                ▼
      intervals/syncPlan.ts  ─────────►  Intervals.icu API (intervals/client.ts)
      (stable external ids iplan:<planId>:<date>; Run / Workout / WeightTraining)
```

Every `DayWorkout.description` is Intervals.icu structured-workout text, so workouts sync with warmups, sets and targets intact.

### Intervals.icu workout syntax (key rules)

```
Warmup
- 15m 65-75% HR

Main Set 6x
- 0.8km 7:15-7:21/mi Pace
- 0.4km 60-70% HR

Cooldown
- 10m 60-70% HR
```

- `m` = **minutes**. Use `km` / `mi` for distance (`0.4km`, not `400m`); hours as `1h45m`.
- `% HR` = % of max HR, `% LTHR` = % of threshold HR; zones need the suffix (`Z2 HR`).
- Pace targets: `7:30/mi Pace` or a range `7:25-7:35/mi Pace`.
- Full reference: `knowledge/intervals-syntax/SYNTAX.md`.

---

## Project structure

```
src/
├── app/
│   ├── page.tsx                 DreamLab generator + calendar
│   ├── connect/page.tsx         Connect Claude (guest connector links)
│   ├── knowledge/page.tsx       Knowledge Base
│   ├── 2026-training-plan/      Sample plan (Pfitz base → Saddles 50)
│   └── api/
│       ├── plan/generate/       POST plan params → GeneratedPlan
│       ├── intervals/sync/      POST plan → Intervals.icu
│       ├── connect/             POST API key → personal MCP link
│       ├── mcp/                 VertigoMCP endpoint
│       └── oauth/               Intervals.icu OAuth (experimental, unused by UI)
├── lib/
│   ├── planEngine/              generate.ts, types.ts, methodologies/{higdon,pfitz,swapBase,strength,…}
│   ├── intervals/               client.ts (API), syncPlan.ts (plan → calendar)
│   ├── coach/                   MCP: tools-registry, instructions, guestToken, env, dropbox, auditLog
│   │   ├── tools/               intervals, plans, getStarted, docs, lifts, cronometer
│   │   └── writeTools/          calendar, notes, wellness, profile
│   └── cronometer/              Cronometer client
└── data/training-plans/         Sample plan data
knowledge/
├── methodologies/               HIGDON, PFITZ, SWAP, DANIELS, 80-20 (+ plans/)
├── skills/                      Coaching procedures (VertigoMCP)
├── persona/coach.md             Coach persona (owner)
├── intervals-syntax/SYNTAX.md
└── strength-training/RUNNERS.md
```

---

## Development

```bash
git clone https://github.com/brianokarski/vertigo-sport-training.git
cd vertigo-sport-training
npm install
cp env.example .env.local   # fill in values (see below)
npm run dev                 # http://localhost:3000
npm test                    # vitest
```

### Environment variables

| Variable | Needed for |
|---|---|
| `INTERVALS_API_KEY`, `INTERVALS_ATHLETE_ID` | VertigoMCP owner connection (your Intervals.icu account) |
| `MCP_SHARED_SECRET` | VertigoMCP owner auth + guest-link encryption key |
| `DROPBOX_APP_KEY`, `DROPBOX_APP_SECRET`, `DROPBOX_REFRESH_TOKEN` | Owner coach files (profile, lifting CSVs, session notes, audit log) |
| `DROPBOX_COACH_ROOT` | Optional, default `/Coach` |
| `CRONOMETER_USERNAME`, `CRONOMETER_PASSWORD` | Optional — enables nutrition tools |
| `INTERVALS_API_BASE_URL` | Optional, default `https://intervals.icu/api/v1` |
| `APP_BASE_URL`, `TOKEN_ENCRYPTION_KEY_BASE64`, `INTERVALS_OAUTH_*` | Only for the experimental OAuth routes |

The DreamLab generator itself needs no env vars — users paste their own Intervals.icu athlete ID + API key to sync.

### Deploy

Push to `main` → Vercel auto-deploys (production domain `www.vertigorunning.com`). Env vars live in the Vercel project settings. The git commit email must match the GitHub account or Vercel won't deploy.

---

## Roadmap

| | Status |
|---|---|
| Pfitz, SWAP, Daniels, Hal Higdon generators | ✅ |
| Intervals.icu sync (plans, cross-training, strength) | ✅ |
| VertigoMCP coach + friend connector links | ✅ |
| Norwegian Singles | 🔄 Spec approved |
| Parameterized Pfitz base (30-90 mpw, 6-16 wk) | 📅 |
| 80/20 generator | 📅 |
| "Log in with Intervals.icu" (OAuth) for VertigoMCP | 📅 |
| Athlete profiles & saved plans on the site | 📅 |

---

## For AI agents

Read before changing things:

1. `knowledge/AGENT_INSTRUCTIONS.md` — how plans are generated correctly
2. `knowledge/intervals-syntax/SYNTAX.md` — workout text rules (`m` is minutes!)
3. `knowledge/methodologies/` — methodology rules; `knowledge/skills/` — coach procedures
4. `DEV_NOTES.md` — recent session history

Run `npm test` before pushing. Plan engine changes need tests in `src/lib/planEngine/methodologies/*.test.ts`.

---

*Built by [Vertigo Sport](https://brianokarski.com) · Hal Higdon programs from [halhigdon.com](https://www.halhigdon.com/training/) · Pfitzinger, Daniels, SWAP and Fitzgerald methods credited to their authors.*
