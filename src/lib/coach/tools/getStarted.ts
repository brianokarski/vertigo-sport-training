import { HIGDON_PROGRAMS } from "../../planEngine/methodologies/higdon";

type Named = { name: string; summary: string };

export type GetStartedDeps = {
  guest: boolean;
  format?: "brief" | "full";
  hasNutrition: boolean;
  listSkills: () => Promise<Named[]>;
  listMethodologies: () => Promise<Named[]>;
};

function forGuest(s: string, guest: boolean): string {
  if (!guest) return s;
  return s
    .replace(/\bBrian says\b/g, "you say")
    .replace(/\bBrian's\b/g, "your")
    .replace(/\bBrian\b/g, "you")
    .replace(/\bhe\b/g, "you")
    .replace(/\bhis\b/g, "your");
}

/** One-screen overview of VertigoMCP, returned as markdown for Claude to relay. */
export async function getStarted({ guest, format = "full", hasNutrition, listSkills, listMethodologies }: GetStartedDeps): Promise<string> {
  if (format === "brief") return brief(guest, hasNutrition);
  const [skills, methods] = await Promise.all([listSkills().catch(() => []), listMethodologies().catch(() => [])]);
  const lvl = (d: "half_marathon" | "marathon") => HIGDON_PROGRAMS[d].map((p) => p.label).join(", ");

  const lines: string[] = [];
  lines.push(`# VertigoMCP — what I can do`, ``);
  lines.push(`I'm a running coach plugged into ${guest ? "your" : "Brian's"} intervals.icu${guest ? "" : ", coach profile, lifting log" + (hasNutrition ? " and Cronometer nutrition" : "")}. I read live data before answering and ask before changing anything.`, ``);

  lines.push(`## See your training`);
  lines.push(`- **Activities:** pace, GAP, HR, cadence, laps, time in each HR/pace zone, HR drift streams, running dynamics`);
  lines.push(`- **Recovery:** sleep, HRV, resting HR, soreness, stress, readiness, weight`);
  lines.push(`- **Fitness:** CTL / ATL / form (TSB), ramp rate, weekly totals, years of history`);
  lines.push(`- **Benchmarks:** HR/pace/power zones, best efforts 400m → marathon, critical speed, shoe mileage`);
  lines.push(`- **Calendar:** planned workouts, notes, races`);
  if (!guest) {
    lines.push(`- **Coach files:** athlete profile, session journal, Stronglifts PRs and program${hasNutrition ? ", Cronometer food log and micronutrients" : ""}`);
  }
  lines.push(``);

  lines.push(`## Change things (I always ask first)`);
  lines.push(`- Create, edit, move or delete planned workouts; replace a whole week`);
  lines.push(`- Put an entire training plan on your calendar`);
  lines.push(`- Rename or annotate completed activities; add calendar notes`);
  lines.push(`- Log how you feel (soreness, fatigue, mood, sleep quality, weight) — no confirmation needed`);
  if (!guest) lines.push(`- Update the athlete profile; journal session notes${hasNutrition ? "; add/remove food entries" : ""}`);
  lines.push(``);

  lines.push(`## Plans I can build (straight onto your calendar)`);
  lines.push(`- **Hal Higdon half marathon** (12 wk): ${lvl("half_marathon")}`);
  lines.push(`- **Hal Higdon marathon** (18 wk): ${lvl("marathon")}`);
  lines.push(`- **Pfitzinger race-specific:** 5K → 50 mile, 8-24 weeks, HR-based`);
  lines.push(`- **Pfitzinger base building:** 10 weeks to 60 mpw`);
  lines.push(`- **SWAP:** 12-week trail base, 12-week 50-mile ultra`);
  lines.push(`- **Norwegian Singles:** rolling sub-threshold weeks (no race needed), built from your recent training and written a few weeks at a time`);
  lines.push(`Give me the race, date, and (optionally) a goal time — I'll suggest a level from your recent mileage, preview it, and sync after you say yes.`, ``);

  if (methods.length) {
    lines.push(`## Methodology library`);
    for (const m of methods) lines.push(`- **${m.name}** — ${forGuest(m.summary, guest).slice(0, 140)}`);
    lines.push(``);
  }

  if (skills.length) {
    lines.push(`## Coaching routines`);
    for (const s of skills) lines.push(`- **${s.name}** — ${forGuest(s.summary.replace(/\*\*Trigger:\*\*\s*/i, "when "), guest).slice(0, 140)}`);
    lines.push(``);
  }

  lines.push(`## Try asking`);
  lines.push(`- "How am I doing today — should I go hard?"`);
  lines.push(`- "Debrief my run this morning."`);
  lines.push(`- "Review my week."`);
  lines.push(`- "What are my zones and best efforts?"`);
  lines.push(`- "Build me a Higdon Intermediate 1 half for <date>, goal 1:59."`);
  lines.push(`- "Switch me to Norwegian Singles from Monday."`);
  lines.push(`- "Legs are sore and I slept badly — log it."`);
  lines.push(`- "My race moved to <date> — shift the plan."`);
  return lines.join("\n");
}

/** Short rundown for conversation openers. */
function brief(guest: boolean, hasNutrition: boolean): string {
  const extras = guest ? "" : `, your coach profile, lifting log${hasNutrition ? " and nutrition" : ""}`;
  return [
    `VertigoMCP — quick rundown (live intervals.icu${extras}):`,
    `- **Check readiness:** sleep, HRV, resting HR, form → go hard, go easy, or rest`,
    `- **Debrief runs:** laps, pace vs. GAP, time in zones, HR drift`,
    `- **Track fitness:** CTL/ATL/TSB, weekly totals, best efforts, zones, shoe mileage`,
    `- **Build plans onto your calendar:** Hal Higdon half + marathon (Novice → Advanced), Pfitzinger, SWAP ultra, Norwegian Singles`,
    `- **Adjust the plan:** move, swap or rewrite workouts and weeks (always asks first)`,
    `- **Log how you feel:** soreness, fatigue, sleep quality, weight`,
    ...(guest ? [] : [`- **Strength + fuel:** Stronglifts PRs${hasNutrition ? ", Cronometer macros and micros" : ""}`]),
    ``,
    `Try: "How am I doing today?" · "Debrief this morning's run" · "Build me a Higdon half for <date>"`,
  ].join("\n");
}
