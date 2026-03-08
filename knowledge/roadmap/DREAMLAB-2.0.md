# DreamLab Roadmap

**Last Updated**: March 2026

---

## 🚀 Update 1: Knowledge Base Wiki (NEXT)

**Status**: Ready to Build  
**Trigger**: User says "build the wiki page"

### Goal
Create a public-facing page that shows the **entire structure** of DreamLab's training methodology knowledge base. A functional wiki/index so friends can see how the system works.

### Features

1. **Methodology Index**
   - List all training methodologies (Pfitz, SWAP, Daniels, 80/20)
   - Show completion percentage for each
   - Mark which are "live" vs "coming soon"

2. **Plan Breakdown**
   - Pfitz Base Building (60mpw) — ✅ Complete
   - SWAP Base Building (12 weeks) — ✅ Complete
   - SWAP 50mi Ultra — 🔄 In Progress
   - Pfitz 22/66 Ultra (Saddles 50) — ✅ Complete
   - Pfitz Race Plans (Marathon/HM/10K) — 📅 Planned
   - Daniels VDOT — 📅 Planned
   - 80/20 Polarized — 📅 Planned

3. **Intervals.icu Syntax Guide**
   - Document the workout format
   - Show examples of HR zones, duration, etc.

4. **Strength Training**
   - Runner-specific routines
   - Integration recommendations

### UI Mockup

```
┌─────────────────────────────────────────────────────────────────┐
│ DreamLab Knowledge Base                                         │
│ How this training plan generator actually works                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ TRAINING METHODOLOGIES                                          │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ 🏃 Pfitzinger (HR-Based)                         [90%] ████ │ │
│ │ ✅ 22/66 Ultra Race Plan (Saddles 50) — Live               │ │
│ │                                                             │ │
│ │ Base Building Plans                                         │ │
│ │   ✅ 60mpw (10 weeks) — Live                                │ │
│ │   📅 30-90mpw scaling — Coming soon                         │ │
│ │   📅 Variable duration (6-16 weeks) — Coming soon           │ │
│ │                                                             │ │
│ │ Race Plans                                                  │ │
│ │   📅 Marathon — Planned                                     │ │
│ │   📅 Half Marathon — Planned                                │ │
│ │   📅 10K/5K — Planned                                       │ │
│ │                                                             │ │
│ │ Intensity: % of Max HR                                      │ │
│ │ Zones: Recovery, GA, Endurance, LT, VO2max                  │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ 🏔️ SWAP Running (Ultra-Focused)                  [75%] ███  │ │
│ │                                                             │ │
│ │ Base Building                                               │ │
│ │   ✅ 12-week Intermediate/Advanced — Live                   │ │
│ │   📅 Mileage scaling — Coming soon                          │ │
│ │                                                             │ │
│ │ Ultra Training                                              │ │
│ │   🔄 50-Mile (12 weeks) — In Progress                       │ │
│ │   📅 100K — Planned                                         │ │
│ │   📅 100-Mile — Planned                                     │ │
│ │                                                             │ │
│ │ Intensity: RPE + HR zones                                   │ │
│ │ Features: Vert targets, M-effort, hill repeats              │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ 📊 Daniels (VDOT-Based)                          [10%] █    │ │
│ │                                                             │ │
│ │ Status: Documentation only, not yet implemented             │ │
│ │ Coming: VDOT calculator, pace-based workouts                │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │ 
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ ⚡ 80/20 Polarized                               [10%] █    │ │
│ │                                                             │ │
│ │ Status: Documentation only, not yet implemented             │ │
│ │ Coming: Polarized training structure                        │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│                                                                 │
│ STRENGTH TRAINING                                               │
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ 💪 Runner Strength Protocol                     [100%] █████│ │
│ │                                                             │ │
│ │ ✅ Single-leg focused routine                               │ │
│ │ ✅ Integration with running plans                           │ │
│ │ ✅ Progression guidelines                                   │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│                                                                 │
│ INTERVALS.ICU INTEGRATION                                       │
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ 📝 Workout Syntax                               [100%] █████│ │
│ │                                                             │ │
│ │ Supported formats:                                          │ │
│ │   • Duration: 5m, 30s, 1h30m                                │ │
│ │   • Distance: 8mi, 5km                                      │ │
│ │   • HR Zones: Z1-Z7 HR, 70-81% HR, 80% LTHR                 │ │
│ │   • Repeats: 8x, Intervals 8x                               │ │
│ │   • Sections: Warmup, Cooldown, Tempo, Hills, Strides       │ │
│ │                                                             │ │
│ │ Activity types: Run, TrailRun, Ride, etc.                   │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Route
`/knowledge` or `/wiki`

### Implementation
- Read from `/knowledge/` markdown files
- Parse completion status from docs
- Display in clean, scannable format
- Link to detailed methodology pages (future)

---

## 🚀 Update 2: Live Plan Generators

**Status**: Ready to Build  
**Trigger**: User says "update the webapp generators"

### Goal
Update the web app's plan generation to use the **current, tested methodologies** from the knowledge base.

### Plans to Make Live

| Plan | Status | Notes |
|------|--------|-------|
| **Pfitz Base 60mpw** | Ready | Uses `% HR`, exact 10-week structure |
| **SWAP Base 12-week** | Ready | Hills fast, strides, M-effort, vert targets |
| **Strength (Runners)** | Ready | Can add to any plan |

### Changes Required

1. **Pfitz Generator** (`/src/lib/planEngine/methodologies/pfitz.ts`)
   - Use `% HR` format (not Z-zones)
   - Follow exact 60mpw structure from `PFITZ-BASE-60.md`
   - Include strides within total mileage
   - LT runs: warmup + tempo + cooldown = total distance

2. **SWAP Base Generator** (new file)
   - Create `/src/lib/planEngine/methodologies/swapBase.ts`
   - Follow `SWAP-BASE-12.md` exactly
   - Include vert targets in descriptions
   - Hills fast, strides embedded in runs
   - M-effort long runs

3. **Strength Add-On**
   - Option to add strength training to any plan
   - Uses `RUNNERS.md` protocol
   - Schedules on appropriate days

4. **Form Updates**
   - Add SWAP Base Building option
   - Add "Include Strength Training" checkbox
   - Show plan preview before sync

### Definition of Done
- [ ] Pfitz Base 60mpw generates correctly with `% HR`
- [ ] SWAP Base 12-week generates with vert targets
- [ ] Strength training can be added as overlay
- [ ] Plans sync to Intervals.icu correctly

---

## 🔮 Update 3: Athlete Profiles & Saved Plans (LATER)

**Status**: Planned  
**Trigger**: User says "build the profile system"

### Goal
Transform DreamLab from "generate and forget" to a **personal training companion**.

### Phase 3A: Athlete Profile Settings

**Features:**
- Settings page (`/settings`)
- Persistent athlete data storage

**Data to Collect:**

| Field | Required | Used For |
|-------|----------|----------|
| Max HR | Yes | Pfitz `% HR` workouts |
| Threshold HR (LTHR) | Optional | `% LTHR` format |
| Threshold Pace | Optional | Tempo distance calculations |
| Intervals.icu Athlete ID | Optional | One-click sync |
| Intervals.icu API Key | Optional | One-click sync |
| Preferred Units | Yes | mi/km |
| Default Rest Days | Optional | Pre-fill form |

**Storage:** Start with localStorage, migrate to SQLite/backend later.

### Phase 3B: Parameterized Generators

Allow custom inputs for plan generation:

**Pfitz Base Building:**
- Peak Weekly Miles (25-100mi, type-in)
- Duration (6/8/10/12/16 weeks)
- Start Date

**SWAP Base Building:**
- Target Peak (conservative/moderate/aggressive)
- Duration (8/10/12 weeks)
- Include Vert Targets (yes/no)

### Phase 3C: Saved Plans Dashboard

**Features:**
- Save generated plans to profile
- View/Edit/Duplicate/Delete
- One-click Intervals.icu sync
- Export (CSV, ICS, JSON)

**UI:**
```
┌─────────────────────────────────────────────────────────────┐
│ My Plans                                         [+ New Plan]
├─────────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ 🏃 Pfitz Base Building 60mpw                            │ │
│ │ Feb 10 - Apr 19, 2026 • 10 weeks • 494 miles            │ │
│ │ [View] [Edit] [Sync] [Duplicate] [Delete]               │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Definition of Done
- [ ] User can save Max HR, LTHR, Threshold Pace
- [ ] User can save Intervals.icu credentials
- [ ] Pfitz Base generates for any peak mileage
- [ ] User can save, view, sync, delete plans
- [ ] User can export plans

---

## 🌟 Future Ideas (Someday)

### Plan Sequences
Chain plans together:
```
Pfitz Base → SWAP Base → SWAP 50mi → Taper
```

### Sharing
- Shareable plan links
- Community templates
- Import shared plans

### Training History
- Track completed vs planned
- Compare actual performance
- Intervals.icu activity integration

### OAuth Integration
- Connect to Intervals.icu via OAuth
- Auto-pull athlete zones
- Two-way sync

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | Jan 2026 | Initial webapp with basic plan generation |
| 1.1 | Feb 2026 | Knowledge base structure, Pfitz/SWAP documented |
| 1.2 | Mar 2026 | Training plan page (/2026-training-plan), Pfitz 22/66 Saddles 50 plan, custom domain (vertigorunning.com) |
| 2.0 | TBD | Wiki page, updated generators |
| 3.0 | TBD | Athlete profiles, saved plans |
