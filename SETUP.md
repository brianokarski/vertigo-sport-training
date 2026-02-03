# DreamLab Setup Guide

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
Create a `.env.local` file in the root directory with:

```env
ENCRYPTION_KEY=your_encryption_key_here
INTERVALS_OAUTH_AUTHORIZE_URL=https://intervals.icu/oauth/authorize
```

**Important:** Get the actual `ENCRYPTION_KEY` value from Vercel dashboard:
- Go to: https://vercel.com/brian-okarskis-projects/vertigo-sport-training/settings/environment-variables
- Copy the `ENCRYPTION_KEY` value

### 4. Run Development Server
```bash
npm run dev
```

App will be available at: http://localhost:3000

### 5. Deploy to Vercel
The main branch auto-deploys to Vercel.

```bash
git add .
git commit -m "Your commit message"
git push origin main
```

Live URL: https://vertigo-sport-training.vercel.app

---

## Git Configuration
Make sure your git config matches your GitHub account:

```bash
git config --global user.name "Your Name"
git config --global user.email "studio@brianokarski.com"
```

---

## Project Structure

```
intervals-plan-web-app/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Main UI component
│   │   └── api/
│   │       ├── plan/generate/    # Plan generation API
│   │       └── intervals/sync/   # Intervals.icu sync API
│   └── lib/
│       └── planEngine/
│           ├── generate.ts       # Main plan generation logic (Pfitz, Daniels)
│           ├── swap50mi.ts       # SWAP 50mi ultra plan
│           └── types.ts          # TypeScript types
├── public/                       # Static assets
└── package.json
```

---

## Key Technologies

- **Framework:** Next.js 16 (App Router)
- **Styling:** Tailwind CSS
- **Validation:** Zod
- **Deployment:** Vercel
- **Version Control:** GitHub

---

## Available Training Methodologies

1. **Pfitzinger (Heart Rate Based)**
   - pfitz_base: Base building
   - pfitz_race: Race-specific plans (5K, 10K, Half Marathon, Marathon)

2. **Daniels (VDOT/Pace Based)**
   - daniels_base: Foundation phase
   - daniels_2q: 2Q Quality phase

3. **SWAP 50mi Ultra**
   - swap_50mi: Prescriptive 12-week 50-mile ultra plan
   - Only available for "Race Training" + "Ultra 50mi" selection
   - Uses RPE converted to HR zones

---

## Troubleshooting

### Vercel not deploying latest commit
- Check git email matches GitHub: `studio@brianokarski.com`
- Force redeploy from Vercel dashboard if needed

### "Failed to generate plan" error
- Check browser console for validation errors
- Verify all required fields are filled
- Check API route logs in Vercel

### Port 3000 already in use
```bash
# Find and kill process on port 3000
lsof -ti:3000 | xargs kill -9
# Then restart dev server
npm run dev
```

---

## Current State (2026-01-25)

### ✅ Completed Features
- Goal selection (Base Building vs Race Training)
- Race type selection (5K, 10K, Half, Marathon, Ultra 50mi)
- Three training methodologies (Pfitz HR, Daniels VDOT, SWAP)
- Race date-first planning with auto-calculated start dates
- Dynamic plan duration options (12, 18, 24 weeks)
- Training phase visualization (Base, Build, Peak, Taper, Race)
- Mileage chart with phase brackets
- Calendar view with detailed workouts
- Intervals.icu sync
- Download as .ics calendar file
- SWAP 50mi prescriptive ultra plan with:
  - Rest days (grey boxes)
  - Rest or Cross Train days (grey boxes with blue text)
  - Hill strength workouts
  - Race simulation in Week 8

### 🚧 In Progress / Not Started
- PDF export (planned but not implemented)
- Strava integration (deferred)
- Editable plan features (TODOs exist but not started)
- 80/20 Fitzgerald method (placeholder only)

### Known Issues
None currently!

---

## Contact & Resources

- **GitHub Repo:** https://github.com/brianokarski/vertigo-sport-training
- **Live Site:** https://vertigo-sport-training.vercel.app
- **Vercel Project:** https://vercel.com/brian-okarskis-projects/vertigo-sport-training
