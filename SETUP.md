# DreamLab — Setup Guide

## Quick Start on New Machine

### 1. Clone the Repository
```bash
git clone https://github.com/brianokarski/vertigo-sport-training.git
cd vertigo-sport-training
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Set Up Environment Variables
Create a `.env.local` file in the root directory:

```env
ENCRYPTION_KEY=your_encryption_key_here
INTERVALS_OAUTH_AUTHORIZE_URL=https://intervals.icu/oauth/authorize
```

**Get the actual `ENCRYPTION_KEY` from Vercel:**
- Go to: https://vercel.com/brian-okarskis-projects/vertigo-sport-training/settings/environment-variables

### 4. Run Development Server
```bash
npm run dev
```

App will be available at: http://localhost:3000

### 5. Deploy to Vercel
The `main` branch auto-deploys to Vercel on push.

```bash
git add .
git commit -m "Your commit message"
git push origin main
```

Live URL: https://vertigo-sport-training.vercel.app

---

## Git Configuration (CRITICAL)

```bash
git config --global user.name "Brian Okarski"
git config --global user.email "studio@brianokarski.com"
```

**The email MUST match the GitHub account email (`studio@brianokarski.com`) or Vercel won't auto-deploy.**

Authentication is handled via GitHub CLI (`gh`). If prompted:
```bash
gh auth login
# Choose: GitHub.com → HTTPS → Login with a web browser
```

---

## Project Structure

```
vertigo-sport-training/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Main UI — plan generator form + calendar
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   ├── knowledge/
│   │   │   └── page.tsx                # Wiki page — /knowledge route
│   │   └── api/
│   │       ├── plan/generate/          # POST: generate plan from params
│   │       └── intervals/sync/         # POST: push plan to Intervals.icu
│   └── lib/
│       ├── intervals/
│       │   └── client.ts               # Intervals.icu API client
│       ├── planEngine/
│       │   ├── generate.ts             # Main orchestrator (dispatches to methodology generators)
│       │   ├── types.ts                # TypeScript types: PlanParams, WorkoutType, etc.
│       │   ├── styles.ts               # Style/label utilities
│       │   ├── utils.ts                # Date helpers, mileage math
│       │   ├── swap50mi.ts             # SWAP 50mi ultra plan (legacy generator)
│       │   └── methodologies/
│       │       ├── pfitz.ts            # Pfitz Base Building 60mpw generator
│       │       ├── swapBase.ts         # SWAP Base Building 12-week generator
│       │       ├── strength.ts         # Strength training add-on module
│       │       ├── daniels.ts          # Daniels (stub/partial)
│       │       ├── polarized.ts        # 80/20 polarized (stub)
│       │       └── swap.ts             # SWAP race plan (stub)
│       ├── http/                       # HTTP utilities
│       └── storage/                    # Local storage helpers
├── knowledge/                          # AI knowledge base (see below)
├── public/
│   └── images/
│       ├── 1.jpg                       # Hero background — main page
│       ├── 2.jpg                       # Hero background — knowledge page
│       └── vertigo-sport-logo.png
├── data/                               # Local SQLite DB (gitignored)
├── SETUP.md                            # This file
├── DEV_NOTES.md                        # Session history + state
├── README.md
└── .env.local                          # Not in repo — create manually
```

---

## Knowledge Base Structure

```
knowledge/
├── README.md                           # Architecture overview
├── AGENT_INSTRUCTIONS.md               # Instructions for AI agents
├── methodologies/
│   ├── PFITZ.md                        # Pfitzinger methodology
│   ├── SWAP.md                         # SWAP Ultra methodology
│   ├── DANIELS.md                      # Jack Daniels VDOT methodology
│   ├── 80-20.md                        # 80/20 Polarized methodology
│   └── plans/
│       ├── PFITZ-BASE-60.md            # Exact 10-week 60mpw Pfitz plan
│       └── SWAP-BASE-12.md             # Exact 12-week SWAP base plan
├── strength-training/
│   └── RUNNERS.md                      # PT-recommended single-leg routine
├── intervals-syntax/
│   └── SYNTAX.md                       # Intervals.icu workout format rules
├── athlete-profiles/                   # GITIGNORED — personal data
│   └── brian-okarski.md                # HR zones, paces, Max HR, LTHR
└── roadmap/
    └── DREAMLAB-2.0.md                 # Feature roadmap (Update 1, 2, 3...)
```

**Note:** `knowledge/athlete-profiles/` is gitignored. You'll need to recreate `brian-okarski.md` locally from memory or Intervals.icu:
- Max HR: 185 bpm
- Threshold HR (LTHR): 175 bpm
- Threshold Pace: 6:45/mi

---

## Key Technologies

- **Framework:** Next.js (App Router)
- **Styling:** Tailwind CSS
- **Validation:** Zod
- **Deployment:** Vercel (auto-deploy from `main`)
- **Version Control:** GitHub

---

## Current Live Features (as of Feb 2026)

### Plan Generator (`/`)
- Goal selection: Base Building vs Race Training
- Race type: 5K, 10K, Half, Marathon, Ultra 50mi, Ultra 50k
- Methodology selection (with conditional intensity inputs):
  - **Pfitz** → inputs Max HR → calculates % HR zones
  - **Daniels** → inputs VDOT
  - **80/20** → inputs LTHR
  - **SWAP** → inputs Max HR (same as Pfitz)
- Plan duration options change per methodology/plan
- "Include Strength Training" toggle with days/week selector
- Calendar view with multiple workouts per day
- Mileage progression chart
- BASE COMPLETE banner at end of base plans
- Intervals.icu sync (enter athlete ID + API key)

### Knowledge Wiki (`/knowledge`)
- Shows all methodologies with completion %
- Intervals.icu syntax guide
- Strength training protocol
- Same design system as main page
- Background image: `public/images/2.jpg`

---

## Live Plan Generators

| Plan | Style Key | File | Status |
|------|-----------|------|--------|
| Pfitz Base 60mpw | `pfitz_base` | `methodologies/pfitz.ts` | ✅ Live |
| SWAP Base 12-week | `swap_base` | `methodologies/swapBase.ts` | ✅ Live |
| SWAP 50mi Ultra | `swap_50mi` | `swap50mi.ts` | ✅ Live |
| Pfitz Race Plans | `pfitz_race` | `methodologies/pfitz.ts` | 🔄 Partial |
| Daniels | `daniels_base` | `methodologies/daniels.ts` | 📅 Stub |
| 80/20 Polarized | `polarized` | `methodologies/polarized.ts` | 📅 Stub |

---

## Intervals.icu Integration

**Athlete info (Brian):**
- Athlete ID: `i424446`
- API Key: stored in `.env.local` or entered in UI

**Key rules for Intervals.icu workout syntax:**
- Use `HR` suffix for heart rate zones: `Z1 HR`, `70-81% HR`
- `m` = **minutes** (not meters). For meters, convert: `100m → 0.1mi`
- Valid section headers: `Warmup`, `Run`, `Tempo Nx`, `Strides Nx`, `Intervals Nx`, `Cooldown`
- No parentheses in step definitions
- Activity type: `Run` only (TrailRun caused API errors — use `(Trail)` in name instead)

---

## Troubleshooting

### Vercel not deploying
- Check git email: `git config user.email` → must be `studio@brianokarski.com`
- Force redeploy: https://vercel.com/brian-okarskis-projects/vertigo-sport-training/deployments

### "Failed to generate plan" error
- Check browser console for Zod validation errors
- Verify all required intensity inputs are filled per methodology

### Port 3000 already in use
```bash
lsof -ti:3000 | xargs kill -9
npm run dev
```

### TypeScript build errors on push
Run locally first:
```bash
npm run build
```
Fix any errors before pushing — Vercel will fail if TypeScript errors exist.

---

## New Machine Testing Checklist

- [ ] Clone repo, `npm install`
- [ ] Create `.env.local` with `ENCRYPTION_KEY` from Vercel
- [ ] Run `npm run dev`, verify http://localhost:3000
- [ ] Generate Pfitz Base plan, verify calendar renders correctly
- [ ] Generate SWAP Base plan, verify vert targets in descriptions
- [ ] Toggle "Include Strength Training", verify amber boxes appear on calendar
- [ ] Verify BASE COMPLETE banner appears at bottom of base plans
- [ ] Check `/knowledge` page loads correctly with 2.jpg background
- [ ] Run `npm run build` and confirm zero TypeScript errors
- [ ] Make a small change, push to `main`, confirm Vercel deploys

---

## Deployment Info

- **Platform:** Vercel
- **Branch:** `main` auto-deploys to production
- **Live URL:** https://vertigo-sport-training.vercel.app
- **Vercel Dashboard:** https://vercel.com/brian-okarskis-projects/vertigo-sport-training
- **GitHub Repo:** https://github.com/brianokarski/vertigo-sport-training
