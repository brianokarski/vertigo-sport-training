# Developer Notes - Current Session Summary

**Last Updated:** 2026-01-25  
**Current Git Commit:** 1b7e85d (Style Rest or Cross Train days as grey boxes with blue text)

---

## Recent Changes (This Session)

### SWAP 50mi Plan Polish
1. **Rest Days:** Removed explicit "Rest Day" workout objects - now render as grey boxes automatically
2. **Rest or Cross Train:** Styled as grey boxes with blue (#0000ff) text to distinguish from pure rest days
3. **Text Cleanup:** Removed all exclamation marks from SWAP descriptions
4. **Naming:** 
   - Changed "Mtn Legs" → "Hill Strength"
   - Changed "Supercompensation Workout" (was "Supercomp Workout")
5. **Removed:** Post-Race Recovery day from Week 12
6. **Week 8:** Race simulation labeled as "20-Mile Race Simulation" (not "RACE DAY")

### UI/UX Improvements Earlier in Session
- Goal-first approach (Base Building vs Race Training)
- Race type as button grid (not dropdown)
- Methodology helper ("Not Sure?" section)
- SWAP plan UI controls (disabled/greyed when prescriptive)
- Chart phase brackets with proper alignment
- Taper visualization improvements
- "DreamLab" branding
- Vertigo Sport logo in header

---

## Code Organization

### Main Files Modified Recently

**`src/lib/planEngine/swap50mi.ts`**
- Generates the 12-week SWAP 50mi ultra plan
- All explicit Rest Day entries removed (return empty arrays for those days)
- "Rest or Cross Train" entries kept as recovery workouts
- Uses aggressiveness to scale mileage within ranges

**`src/app/page.tsx`** 
- Main UI component
- Added special rendering for "Rest or Cross Train" (grey bg, blue text)
- Goal selection, race type buttons, methodology helper
- Calendar rendering logic at lines ~1180-1270

**`src/lib/planEngine/generate.ts`**
- Main plan generation for Pfitz and Daniels
- Calls `generateSwap50miPlan` when `style === "swap_50mi"`
- Taper logic, phase assignment, base building vs race training

**`src/lib/planEngine/types.ts`**
- TypeScript types
- `PlanStyle` includes "swap_50mi"
- `PlanParams` has `goal` field

**`src/app/api/plan/generate/route.ts`**
- Zod schema validation
- Includes "swap_50mi" in style enum

---

## Environment Setup

### Required Environment Variables
```
ENCRYPTION_KEY=<get from Vercel>
INTERVALS_OAUTH_AUTHORIZE_URL=https://intervals.icu/oauth/authorize
```

### Git Configuration (IMPORTANT!)
```bash
git config --global user.email "studio@brianokarski.com"
git config --global user.name "Brian Okarski"
```
**Note:** Email MUST match GitHub account for Vercel auto-deploy to work!

---

## TODOs (From Previous Session - NOT Started)

These were created for a plan editing feature but NOT implemented:

```json
[
  {"id":"editable-state","content":"Add editablePlan state and modification tracking to page.tsx","status":"pending"},
  {"id":"week-editor-ui","content":"Create WeekEditor component with day swap/edit interface","status":"pending"},
  {"id":"training-rules","content":"Implement training rule validators in rebalance.ts","status":"pending"},
  {"id":"rebalance-algo","content":"Build suggestion engine for common scenarios (swap, conflict, unavailable)","status":"pending"},
  {"id":"visual-indicators","content":"Add Edit Week buttons, modification badges, and diff view to calendar","status":"pending"}
]
```

**Status:** These are ideas for future features (editable workouts, smart rebalancing). NOT in progress.

---

## Important Design Decisions

### Calendar Day Rendering Logic
1. **No workout object** → Grey box, "Rest" in black
2. **"Rest or Cross Train" workout** → Grey box, "Rest or Cross Train" in blue (#0000ff)
3. **"BASE COMPLETE" workout** → Green box with celebration message
4. **Race Day** → Red box with "GOOD LUCK / HAVE FUN / DON'T DIE"
5. **Regular workout** → White box with workout details

### SWAP 50mi Prescriptive Behavior
- Forces 12-week duration
- Disables: Rest Days selection, Long Run Day, Trail preference, Peak MPW input
- Shows explanatory notes for disabled fields
- Uses aggressiveness to scale within flexible mileage ranges

### Race Day Message (Hard Rule)
All plans use consistent race day message:
```
GOOD LUCK
HAVE FUN
DON'T DIE
```
No emojis, no variations.

### Filename Format
Downloads formatted as:
```
VERTIGO-SPORT-Training-Plan-{RaceType}-{Weeks}wks-YYYY-MM-DD_to_YYYY-MM-DD.ics
```

---

## Testing Checklist for New Machine

- [ ] Clone repo and run `npm install`
- [ ] Set up `.env.local` with environment variables
- [ ] Run `npm run dev` and access http://localhost:3000
- [ ] Test Base Building plan generation (Pfitz)
- [ ] Test Race Training plan generation (Daniels)
- [ ] Test SWAP 50mi plan (must select Race Training + Ultra 50mi)
- [ ] Verify Rest days show as grey boxes
- [ ] Verify Rest or Cross Train shows in blue
- [ ] Check chart phase brackets align correctly
- [ ] Test .ics download
- [ ] Test Intervals.icu sync (requires valid credentials)
- [ ] Make a small change and push to verify Vercel auto-deploy

---

## Next Potential Features (Not Started)

1. **PDF Export** - Mentioned but not implemented
2. **80/20 Fitzgerald Method** - Placeholder exists, no logic
3. **Editable Plans** - TODOs exist for week editing/rebalancing
4. **Strava Integration** - Discussed but deferred
5. **More Race Types** - Could add 50K, 100K, 100mi
6. **Custom Plans** - User-defined durations and phases

---

## Deployment Info

- **Platform:** Vercel
- **Branch:** `main` auto-deploys to production
- **Live URL:** https://vertigo-sport-training.vercel.app
- **Preview URLs:** Generated for all commits

### Force Vercel Redeploy
If needed, can redeploy from: https://vercel.com/brian-okarskis-projects/vertigo-sport-training/deployments

---

## Common Commands

```bash
# Development
npm run dev

# Build (test production build locally)
npm run build

# Git workflow
git add -A
git commit -m "Your message"
git push origin main

# Kill dev server if stuck
lsof -ti:3000 | xargs kill -9
```

---

## Files to Review First on New Machine

1. `SETUP.md` - Setup instructions (this file's companion)
2. `src/app/page.tsx` - Main UI (1500+ lines)
3. `src/lib/planEngine/generate.ts` - Core logic
4. `src/lib/planEngine/swap50mi.ts` - SWAP plan
5. `.env.local` - Create this with environment variables

---

## Known Working State

Everything is functional and deployed as of commit `1b7e85d`:
- ✅ All plan types generate correctly
- ✅ Calendar renders properly
- ✅ Chart shows phases with brackets
- ✅ Downloads work
- ✅ Intervals.icu sync works
- ✅ SWAP 50mi plan displays correctly with grey/blue rest days
- ✅ No linter errors
- ✅ No TypeScript errors
- ✅ Vercel deployment successful

---

**Ready to continue on new machine! Just clone, install, and run.**
