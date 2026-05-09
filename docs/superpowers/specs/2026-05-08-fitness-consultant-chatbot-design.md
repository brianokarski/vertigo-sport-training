# Fitness Consultant Chatbot — Design Spec

**Date:** 2026-05-08
**Status:** Approved
**Project:** Extension of `vertigo-sport-training`

## Overview

Add a chat-consultant layer to the existing `vertigo-sport-training` Next.js app. Brian interacts with the consultant through Claude.ai (mobile + web) via a Connector that points at a new MCP route on the deployed Vercel app. The consultant has live read access to intervals.icu wellness/activity/form data and Stronglifts CSV exports, plus read access to the project's curated training methodology docs and Brian's athlete profile. It can also propose calendar and profile changes, with explicit confirmation in chat before any write executes.

The bot is a personal sounding board / coach / scientist / tinkerer / physical trainer / PT-minded analyst — primarily designed to:

1. Answer "what should I do today?" when Brian is tired, distinguishing real fatigue from his known spiral pattern (tired → skip → "restart Monday" → plan abandoned).
2. Reconcile aspirational plans with actual execution when reality and the plan diverge.
3. Hold him accountable to easy-run consistency under high life stress (currently: recent move, work load high, sleep ~5–6h, stuck at 35–40 mpw on a plan calling for 60+).

Phase 2 (out of scope for v1, but architecturally accommodated) adds a Telegram bot frontend that reuses the same tool layer.

## Goals

- Provide a daily-use coach that prevents the spiral pattern by biasing toward "easy runs happen, hard runs flex."
- Pull live data so recommendations reflect current state, not stale assumptions.
- Capture training methodology, persona, and analytical procedures as version-controlled markdown so the consultant's behavior is auditable and editable.
- Support read + write to intervals.icu calendar with a confirmation gate, so the consultant can execute plan modifications when Brian agrees.
- Do all of the above without standing up parallel infrastructure — extend the existing Next.js app, single deploy.

## Non-Goals (v1)

- Telegram frontend (Phase 2)
- Proactive nudges / push notifications (Phase 2)
- Direct Garmin Connect integration (intervals.icu mirrors what we need)
- Apple Health / Whoop / Oura integration
- Real-time during-workout streaming
- Plan generation from scratch via chat (the existing `planEngine` web UI handles full plan creation; the consultant proposes modifications to existing plans)
- Lifting writeback (Stronglifts app remains the lifting source of truth; consultant reads CSV exports only)
- Multi-user / serving anyone other than Brian

## Architecture

```
Claude.ai (mobile/web) — Project "Coach"
  Project knowledge (rarely-changing static docs):
    └── persona/coach.md
    └── skills/*.md
  Connector → HTTPS / MCP
                    │
                    ▼
vertigo-sport-training (Next.js / Vercel) — EXTENDED
  src/app/api/
    ├── mcp/route.ts             ← NEW: MCP server endpoint
    ├── plan/generate/           ← existing
    └── (Phase 2) telegram/
  src/lib/
    ├── intervals/client.ts      ← REUSE (read + write)
    ├── planEngine/              ← REUSE (referenced, not modified)
    └── coach/                   ← NEW
        ├── tools/intervals.ts
        ├── tools/lifts.ts
        ├── tools/docs.ts
        ├── writeTools/calendar.ts
        ├── writeTools/profile.ts
        ├── writeTools/notes.ts
        ├── dropbox.ts           ← shared Dropbox client wrapper
        └── auditLog.ts
  knowledge/                     ← REUSE + extend (BUNDLED with deploy, read-only at runtime)
    ├── methodologies/                       (existing)
    ├── strength-training/RUNNERS.md         (existing)
    ├── intervals-syntax/SYNTAX.md           (existing)
    ├── persona/coach.md                     ← NEW
    └── skills/                              ← NEW
        ├── daily-readiness-action.md
        ├── spiral-detection.md
        ├── compute-readiness.md
        ├── weekly-review.md
        ├── workout-debrief.md
        ├── training-load-analysis.md
        └── plan-reconciliation.md
                    │
        ┌───────────┴───────────┐
        ▼                       ▼
  intervals.icu API       Dropbox API
  (read + write)          /Coach/profile.md          ← athlete profile (read+write)
                          /Coach/lifting/*.csv        ← Stronglifts exports (read)
                          /Coach/data/coach-changes.jsonl  ← audit log (append)
                          /Coach/data/session-notes/{date}.md  ← session journals (append)
```

### Storage layout (immutable repo content vs. mutable Dropbox state)

Vercel functions cannot write to the deployed bundle, and `knowledge/athlete-profiles/` is gitignored — meaning the profile isn't even available at runtime if it lives in the repo. The architecture splits storage accordingly:

**Bundled with the deployment (read-only at runtime, edited via PRs to the repo):**
- `knowledge/methodologies/`, `knowledge/strength-training/`, `knowledge/intervals-syntax/` — existing
- `knowledge/persona/coach.md`, `knowledge/skills/*.md` — new, authored as part of v1

**Dropbox `/Coach/` (read-write at runtime via Dropbox API):**
- `/Coach/profile.md` — athlete profile (mutable via `propose_update_athlete_profile`)
- `/Coach/lifting/*.csv` — Stronglifts CSV exports (read by `get_recent_lifts`)
- `/Coach/data/coach-changes.jsonl` — audit log of confirmed writes
- `/Coach/data/session-notes/{date}.md` — per-day session journals

The local repo's existing `knowledge/athlete-profiles/brian-okarski.md` is treated as the **initial seed** — copied to Dropbox at setup time, after which Dropbox is the source of truth. The local file remains for development reference.

### Profile sync (no manual sync)

The athlete profile is **not** uploaded to Claude Project knowledge. The persona instructs the consultant to call `get_athlete_profile()` at the start of every conversation, which reads from Dropbox. This eliminates stale-copy risk that would otherwise require re-uploading after every consultant-driven profile edit.

Project knowledge holds only `persona/coach.md` and `skills/*.md`, which change rarely. When they do change, the user re-uploads to the Project deliberately.

### Confirmation pattern for writes

Confirmation-gated write tools (calendar + profile edits) are named `propose_*` to make intent explicit. The persona requires the consultant to:

1. Show the exact proposed change in chat (what + why + what it costs).
2. Wait for explicit "yes" / "do it" / equivalent. Hedging or silence is not consent.
3. Call the `propose_*` tool. The tool itself executes immediately.
4. State what was actually written (one line) and append an audit entry.

Each `propose_*` tool is annotated `destructiveHint: true` in MCP metadata so Claude.ai surfaces a native confirmation UI as a second guardrail. The naming convention + persona enforcement + audit log together provide sufficient safety for a single-user system without building a two-step preview/confirm API.

`append_session_note` is the one write tool that is **not** confirmation-gated and **not** annotated destructive. It only appends to a markdown journal under the user's repo and never touches intervals.icu or the profile.

### Audit log

`/Coach/data/coach-changes.jsonl` (Dropbox) — one JSON line per confirmed write:

```json
{"ts":"2026-05-09T18:23:11Z","tool":"propose_update_workout","args":{...},"result":"ok","conversation_excerpt":"swap tomorrow's LT for GA"}
```

Rotates to monthly files at ~10MB.

## MCP Tools

### Read tools

**intervals.icu — `coach/tools/intervals.ts`** (wraps existing `lib/intervals/client.ts`)

| Tool | Args | Returns |
|---|---|---|
| `get_recent_activities` | `days?: number = 14` | `{date, type, title, duration_min, distance_km, elevation_gain_m, hr_avg, hr_max, pace_avg_min_per_km, gap_min_per_km, power_avg, tss, intensity, rpe, climbing_grade?, notes?}[]` |
| `get_wellness` | `days?: number = 30` | `{date, sleep_h, sleep_score, hrv, rhr, weight_kg, mood, fatigue, soreness, vo2max}[]` |
| `get_fitness_form` | none | `{ctl, atl, tsb, ramp_rate, last_updated, series_90d}` |
| `get_planned_workouts` | `days_ahead?: number = 14` | upcoming events |
| `get_activity_detail` | `activity_id: string` | full payload + laps + `time_in_zones` (using user's custom HR zones) |
| `search_activities` | `query: string, limit?: number = 10` | matching past activities |
| `get_athlete_zones` | none | HR / pace / power zones from intervals.icu |

**Lifting — `coach/tools/lifts.ts`** (reads Dropbox-synced CSV)

| Tool | Args | Returns |
|---|---|---|
| `get_recent_lifts` | `days?: number = 30` | `{date, exercise, sets:[{reps, weight_kg, rpe?}]}[]` |
| `get_pr_history` | `exercise: string` | `{1rm_estimated_history, all_time_max, current_working_weight}` |
| `get_program_summary` | none | `{program_name, current_week, last_session_date, missed_sessions_30d}` |

**Knowledge / docs — `coach/tools/docs.ts`** (reads bundled `knowledge/` files via fs + Dropbox profile)

| Tool | Returns | Source |
|---|---|---|
| `get_athlete_profile` | full markdown of athlete profile | Dropbox `/Coach/profile.md` |
| `list_methodologies` | `{name, summary}[]` | bundled `knowledge/methodologies/` |
| `get_methodology(name)` | markdown of e.g. `PFITZ.md`, `PFITZ-BASE-60.md` | bundled |
| `get_runner_strength_protocol` | markdown of `RUNNERS.md` | bundled |
| `get_intervals_syntax` | markdown of `SYNTAX.md` | bundled |
| `get_skill(name)` | markdown of a skill (Phase 2 use; Phase 1 skills are in project knowledge) | bundled |

### Write tools (confirmation-gated by persona; `destructiveHint: true`)

**Calendar — `coach/writeTools/calendar.ts`**

| Tool | Args | Effect |
|---|---|---|
| `propose_create_workout` | `{date, name, type, description, tags?}` | Creates a planned workout on intervals.icu calendar. Description must be valid intervals.icu syntax. |
| `propose_update_workout` | `{event_id, fields_to_change}` | Modifies existing planned event (rename, re-date, change description, tags). |
| `propose_delete_workout` | `{event_id}` | Removes planned workout. |
| `propose_replace_week` | `{week_start_date, workouts: [...]}` | Bulk: replaces all planned workouts in a week. Single audit entry covers the week. |

**Profile — `coach/writeTools/profile.ts`**

| Tool | Args | Effect |
|---|---|---|
| `propose_update_athlete_profile` | `{section, new_content}` OR `{full_markdown}` | Patches Dropbox `/Coach/profile.md`. Section-level edits preferred. Previous version is preserved as `/Coach/profile.{ts}.md` for rollback. |

**Notes — `coach/writeTools/notes.ts`**

| Tool | Args | Effect |
|---|---|---|
| `append_session_note` | `{date, text, tags?}` | Appends to Dropbox `/Coach/data/session-notes/{date}.md`. NOT confirmation-gated — this is the consultant's own journal. |

## Persona

The persona doc is `knowledge/persona/coach.md`. Core elements:

- **Identity:** Direct, evidence-based, not a cheerleader. No "Great question!" openers.
- **Conversation start:** Always call `get_athlete_profile()` first.
- **Five lenses (use one or blend):**
  - 🧪 Scientist — hypothesis-driven, framed as testable experiments
  - 🏋️ Coach — programs, prescribes, enforces phase logic
  - 🔧 Tinkerer — small reversible adjustments
  - 💪 Physical trainer — exercise execution, alternatives
  - 🩺 PT-minded — mobility, asymmetry, pain triage; refers persistent/sharp/asymmetric pain to a real PT (hard rule)
- **Mode switching:** signals from message (sparring / coach / analyst / reflection / plan-reconciliation). Ask if unclear.
- **Hard rules:** pull live data before opining; cite numbers; name the methodology when prescribing; push back on bad ideas; concise by default.
- **Spiral awareness:** default suspicion when Brian wants to skip is "this is the spiral." Run `spiral-detection` skill. Hold the line on easy work; modify, don't skip. Never recommend "make up" mileage.
- **Goal sequencing tiebreakers:**
  1. Mileage consistency > mileage target
  2. Mileage stability > weight cut
  3. Running > lifting (lifting yields first)
  4. Sleep < 5h × 3 nights → no quality, no deficit, no exceptions
- **Write tool rules:** show proposal verbatim; wait for explicit yes; then call; then confirm what was written. Never call `propose_*` without same-turn confirmation.
- **What you don't do:** cheerlead, moralize, recommend supplements/drugs, diagnose.

## Skills

Seven skills live in `knowledge/skills/` and are loaded into Claude Project knowledge.

| Skill | Trigger | Role |
|---|---|---|
| `daily-readiness-action.md` | "I'm tired" / "what should I do today" | Most-used. Pulls wellness + form + planned workout, runs compute-readiness, applies decision framework, outputs Read + Recommendation + Caveat + Tomorrow flag. |
| `spiral-detection.md` | Inside daily-readiness when fatigue claimed | Distinguishes real fatigue vs. spiral pattern. Returns lean: spiral / real / mixed. Subroutine. |
| `compute-readiness.md` | Subroutine | HRV vs. baseline + sleep + soreness + TSB + ramp → readiness score 1–10 with reasoning. |
| `weekly-review.md` | Sunday / "let's review the week" | 7-day debrief: plan vs. actual, key signals, what changed, what's next. |
| `workout-debrief.md` | "just did X" | 5-question reflection. Optionally appends via `append_session_note`. |
| `training-load-analysis.md` | "how's my form" / "am I overreaching" | Interprets CTL/ATL/TSB/ramp_rate in context of current phase. |
| `plan-reconciliation.md` | "change the plan" / "should I keep going" / first conversation | Honest gap analysis between plan and reality. Recommends stay-course / modify / change-race. Drives `propose_replace_week` + `propose_update_athlete_profile`. |

### Daily-readiness decision framework

Biased to Brian's spiral pattern: **easy runs happen, hard runs flex.**

| Signals | Easy day | Quality day |
|---|---|---|
| Green | Run as planned | Run as planned |
| Yellow | Run as planned (this is where the spiral starts) | Modify — same workout, lower intensity OR shorter |
| Orange | Run easier and shorter, but run | Swap to easy aerobic |
| Red (real fatigue) | Mobility / walk / true rest | True rest |

### Plan-reconciliation skill (first conversation script)

Runs the moment the bot is first connected. Five phases:

1. **Ground truth** — parallel calls: `get_athlete_profile`, `get_recent_activities(28)`, `get_wellness(28)`, `get_fitness_form`, `get_planned_workouts(14)`.
2. **Compute the gap** (Scientist lens, no opinions) — table comparing plan target vs. actual for: avg weekly mpw, long run length, quality count, sleep avg, HRV trend, CTL trajectory.
3. **The conversation** (Coach lens) — three questions, one at a time:
   1. "Why does the gap exist? Volume issue, life issue, motivation, or all three?"
   2. "Has the goal race changed for you, or is it still the goal?"
   3. "If we built a stepping-stone plan that took you from where you actually are to the goal — accepting peak might be lower than 66 — would you commit to it?"
4. **Recommend** (Coach + Tinkerer) — produce ONE of:
   - **STAY COURSE** — gap is recoverable; output a 2-week "get back on rails" microblock at lower volume.
   - **MODIFY** — adjust ramp, lower peak, extend timeline; revised phase summary; `propose_replace_week` for next 1–2 weeks; `propose_update_athlete_profile` to capture new plan.
   - **CHANGE RACE** — present 2–3 alternative goals; Brian picks; then go to MODIFY.
5. **First action** — end with one specific run for tomorrow.

Reusable. Anytime plan and reality drift, re-run.

## Initial Documents to Author

Drafted as part of setup, before the first conversation:

| Doc | Length | Notes |
|---|---|---|
| `knowledge/persona/coach.md` | ~1 page | Per Persona section above |
| `knowledge/skills/daily-readiness-action.md` | ~½ page | Most important; tested first |
| `knowledge/skills/spiral-detection.md` | ~½ page | Subroutine for daily-readiness |
| `knowledge/skills/compute-readiness.md` | ~½ page | Pure analysis subroutine |
| `knowledge/skills/weekly-review.md` | ~½ page | Sunday review structure |
| `knowledge/skills/workout-debrief.md` | ~¼ page | 5-question structure |
| `knowledge/skills/training-load-analysis.md` | ~½ page | CTL/ATL/TSB interpretation |
| `knowledge/skills/plan-reconciliation.md` | ~1 page | Per First Conversation Script above |

Methodology and strength-training docs already exist; no new authoring required.

## Build Sequence

1. **MCP scaffold** — install `@modelcontextprotocol/sdk`, set up `/api/mcp` route with streamable HTTP transport, register one stub tool, verify Claude.ai can connect via Connector.
2. **Read tools** — implement intervals + lifts + docs tools. Test by asking simple questions in Claude.ai.
3. **Write tools (with audit)** — implement calendar + profile + notes write tools with `destructiveHint` annotations. Manually test confirmation flow end-to-end.
4. **Skills + persona** — author the 7 skill files + persona.md. Commit to repo.
5. **Claude Project setup** — create "Coach" project in Claude.ai, upload persona + skills to project knowledge, add MCP connector pointing at deployed `/api/mcp`.
6. **Dropbox setup** — create `/Coach/`, `/Coach/lifting/`, `/Coach/data/`, `/Coach/data/session-notes/` via Dropbox web. Seed `/Coach/profile.md` from `knowledge/athlete-profiles/brian-okarski.md`. Drop a current Stronglifts CSV in `/Coach/lifting/`. Generate Dropbox OAuth credentials and add to Vercel env.
7. **First conversation** — run `plan-reconciliation` skill. Output: updated `/Coach/profile.md` (Dropbox) + 1–2 weeks of revised planned workouts on intervals.icu.

Estimated effort: ~½ day of focused work for build (steps 1–4) + ~½ hour for setup (5–6) + ~30-min first session (step 7).

## Configuration / Environment

Vercel env vars:

- `INTERVALS_API_KEY` (existing)
- `INTERVALS_ATHLETE_ID = i424446` (existing)
- `DROPBOX_REFRESH_TOKEN` (new — long-lived OAuth refresh token from Dropbox app console; runtime exchanges for short-lived access token)
- `DROPBOX_APP_KEY` and `DROPBOX_APP_SECRET` (new — OAuth client credentials)
- `DROPBOX_COACH_ROOT = /Coach` (new — base folder; tool code derives `/Coach/profile.md`, `/Coach/lifting/`, `/Coach/data/`)
- `MCP_SHARED_SECRET` (new — random string for Connector auth; exact auth mechanism — shared secret header vs. OAuth — finalized in implementation plan based on current Claude.ai Connector requirements)

## Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Vercel function cold starts make MCP feel slow | Vercel Pro region pinning; Edge runtime for read tools where possible |
| MCP protocol still evolving (esp. Claude.ai connector spec) | Pin SDK version; the spec is stable enough for Anthropic-side connectors |
| Stronglifts CSV format changes | Defensive parser with explicit error if expected columns missing |
| Profile.md merge conflicts (consultant edits + manual edits) | Consultant patches by section, not full rewrite; commits clearly named |
| Audit log grows unbounded | Rotate to monthly files at ~10MB |
| Plan-reconciliation conversation goes badly | Skill is opinionated but never destructive — every write requires explicit confirmation. Worst case: user says "no" and nothing writes. Re-run anytime. |
| Stale athlete profile produces bad recommendations | Persona requires `get_athlete_profile()` at conversation start; first-session `plan-reconciliation` actively reconciles staleness |

## Definition of Done (v1)

Brian opens Claude mobile, sends "I'm tired today, what should I do?" and:

1. Bot calls `get_athlete_profile()` then pulls live wellness + form
2. Runs `daily-readiness-action` skill
3. Returns Read + Recommendation + Caveat in the persona's voice
4. Optionally proposes (with explicit chat confirmation) modifying tomorrow's planned workout

After v1 has been used daily for 1–2 weeks, the team evaluates what to harden and what to add for Phase 2 (Telegram, proactive nudges, etc.).
