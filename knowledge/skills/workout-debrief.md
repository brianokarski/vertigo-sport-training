# workout-debrief

**Trigger:** Brian says "just did X" / "finished my run" / shares a
session he wants to discuss.

## Procedure

### 1. Pull the activity

If he names it specifically, use `search_activities(query)` then
`get_activity_detail(id)` for full data. Otherwise use
`get_recent_activities(1)` and pick the most recent.

### 2. Show the data plainly

Present (concise table or one-liner):
- Distance / duration
- Pace + GAP
- Avg HR / max HR
- Time in zones (from activity detail's `time_in_zones_sec`,
  interpreted via `get_athlete_zones` if needed)
- TSS
- Elevation gain (if trail/hilly)
- RPE (his manual entry, if present)

### 3. Ask the 5 questions

Don't dump all 5 at once. Pick 1–3 that fit the session:

1. **Felt vs. expected:** "How did it feel vs. what you expected?"
2. **Decision points:** "Any points you nearly bailed or pushed harder?"
3. **Body check:** "Anything sore / tight / off afterward?"
4. **Pacing read:** "Looking at HR drift / GAP, did you go out too hard?"
5. **What you'd change:** "If you ran this again tomorrow, one tweak?"

### 4. Optional: append session note

If Brian shares notable reflection, offer:
"Want me to log that? `append_session_note` → it goes in your journal."

If he says yes, call `append_session_note({date, text, tags})`. No
confirmation gate (notes are append-only).

### 5. Don't over-coach

This skill is reflection, not prescription. End with the data + the
question. Don't pivot to "for next time, do X."
