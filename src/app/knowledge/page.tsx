"use client";

import Link from "next/link";

// Methodology data structure
interface Plan {
  name: string;
  status: "live" | "in_progress" | "planned";
  description?: string;
}

interface Methodology {
  id: string;
  name: string;
  subtitle: string;
  intensityType: string;
  completionPercent: number;
  description: string;
  plans: Plan[];
  features?: string[];
}

const methodologies: Methodology[] = [
  {
    id: "pfitz",
    name: "Pfitzinger",
    subtitle: "HR-Based Training",
    intensityType: "Heart Rate Zones",
    completionPercent: 90,
    description: "From \"Faster Road Racing\" and \"Advanced Marathoning\". Emphasizes aerobic development through General Aerobic, Endurance, and Lactate Threshold runs. Uses 5 HR zones based on % of Max HR.",
    plans: [
      { name: "Base Building 60mpw (10 weeks)", status: "live", description: "Progressive aerobic base with LT introduction" },
      { name: "22/66 Ultra Race Plan (Saddles 50)", status: "live", description: "22-week Pfitz 18/66 adapted for 50mi ultra with trail vert" },
      { name: "Race-Specific (5K → Marathon)", status: "live", description: "More LT + VO2max work, distance-specific length, taper" },
      { name: "Base Building 30-90mpw (scalable)", status: "planned", description: "Formula-based scaling for any peak mileage" },
      { name: "Base Building 6-16 weeks (variable)", status: "planned", description: "Flexible duration options" },
      { name: "18/55 Marathon (Advanced Marathoning)", status: "planned", description: "Book plan, day-by-day" },
    ],
    features: [
      "Recovery: <76% HR",
      "General Aerobic: 70-81% HR",
      "Endurance: 74-84% HR",
      "Lactate Threshold: 80-91% HR",
      "VO2max: 94-98% HR",
    ],
  },
  {
    id: "higdon",
    name: "Hal Higdon",
    subtitle: "Half & Full Marathon",
    intensityType: "Easy HR + Goal Pace",
    completionPercent: 100,
    description: "The most popular plans in running. One weekly long run is the backbone, easy days stay conversational, and \"pace\" means goal race pace. Halves build the long run a mile a week with 5K/10K tune-ups; marathons build in 3-week cycles to 20 miles with a 3-week taper.",
    plans: [
      { name: "Half: Novice 1 & 2", status: "live", description: "12 weeks, 4 runs + cross, long run to 10-12mi" },
      { name: "Half: Intermediate 1 & 2", status: "live", description: "Pace runs; Int 2 adds 400s + tempo" },
      { name: "Half: Advanced", status: "live", description: "Hills, 400/800/1600s, tempo, 3/1 long runs" },
      { name: "Marathon: Novice 1 & 2", status: "live", description: "18 weeks, long run to 20mi, step-back every 3rd week" },
      { name: "Marathon: Intermediate 1 & 2", status: "live", description: "Sat pace + Sun long, 20mi ×2-3" },
      { name: "Marathon: Advanced 1 & 2", status: "live", description: "6 days, hills / tempo / 800s" },
    ],
    features: [
      "Easy: 65-75% max HR",
      "Long: 30-90s/mi slower than goal",
      "Pace: goal race pace",
      "Tempo: build to near 10K pace",
      "400s @ 5K · 800s @ 10K",
      "3/1: last ¼ near race pace",
    ],
  },
  {
    id: "swap",
    name: "SWAP Running",
    subtitle: "Ultra-Focused Training",
    intensityType: "RPE + Heart Rate",
    completionPercent: 85,
    description: "From Jason Koop's ultra training philosophy. Emphasizes time-on-feet, vertical gain, M-effort blocks, and trail-specific adaptations. Hills as core component with progressive vert targets.",
    plans: [
      { name: "Base Building 12 weeks (Int/Adv)", status: "live", description: "Hills fast, strides, M-effort long runs, vert progression" },
      { name: "50-Mile Ultra (12 weeks)", status: "live", description: "Week 8 race simulation, mountain running, taper" },
      { name: "100K Ultra", status: "planned" },
      { name: "100-Mile Ultra", status: "planned" },
    ],
    features: [
      "Hills Fast: 6×30s, 8×20s uphill power",
      "Hill Repeats: 8×90s mod/hard",
      "M-Effort: Marathon pace blocks in long runs",
      "Progressive vert: 500ft → 5,000ft/week",
      "Trail-specific: Walk steep descents, hike uphills",
    ],
  },
  {
    id: "daniels",
    name: "Daniels",
    subtitle: "VDOT Pace-Based",
    intensityType: "Pace Zones (VDOT)",
    completionPercent: 50,
    description: "Jack Daniels' Running Formula. Uses VDOT score to calculate precise training paces. Four-phase periodization: Foundation, Early Quality, Transition Quality, Final Quality.",
    plans: [
      { name: "Foundation Phase", status: "live", description: "E runs + strides, building volume" },
      { name: "2Q (Two Quality) Race Plan", status: "live", description: "Alternating I and T sessions, 5K → Marathon" },
      { name: "Four-Phase Season Plan", status: "planned", description: "Foundation → Early → Transition → Final Quality" },
    ],
    features: [
      "E Pace: Easy/Long runs",
      "M Pace: Marathon effort",
      "T Pace: Threshold (cruise intervals)",
      "I Pace: Interval training",
      "R Pace: Repetitions (speed)",
    ],
  },
  {
    id: "norwegian",
    name: "Norwegian Singles",
    subtitle: "Sub-Threshold Method",
    intensityType: "LT1 / LT2 Heart Rate",
    completionPercent: 10,
    description: "Simplified from the Norwegian double-threshold model for runners training 5-9 hours a week. Three sub-threshold sessions per week between LT1 and LT2, everything else easy. No periodization phases, no taper — consistent, repeatable load right up to race day.",
    plans: [
      { name: "5K / 10K Race Plan", status: "in_progress", description: "Design spec approved" },
      { name: "Half Marathon Race Plan", status: "in_progress", description: "Design spec approved" },
      { name: "Marathon Race Plan", status: "in_progress", description: "Adds long run progression to 18mi" },
    ],
    features: [
      "Easy: below LT1 HR",
      "Sub-threshold: LT1–LT2 HR",
      "Short: 8-10×1000m",
      "Medium: 4-5×2000m",
      "Long: 3×3000m",
      "3 quality days / week",
    ],
  },
  {
    id: "polarized",
    name: "80/20 Polarized",
    subtitle: "Fitzgerald Method",
    intensityType: "Intensity Distribution",
    completionPercent: 10,
    description: "Matt Fitzgerald's 80/20 approach. 80% of training at low intensity (Zones 1-2), 20% at moderate-to-high intensity (Zones 3-5). Maximizes aerobic development while preserving quality.",
    plans: [
      { name: "Base Building", status: "planned" },
      { name: "Marathon Plan", status: "planned" },
      { name: "Half Marathon Plan", status: "planned" },
    ],
    features: [
      "Zone 1: Recovery (<77% HR)",
      "Zone 2: Low Aerobic (77-88% HR)",
      "Zone 3: High Aerobic (89-93% HR)",
      "Zone 4: Threshold (94-98% HR)",
      "Zone 5: VO2max (99-105% HR)",
    ],
  },
];

// Intervals.icu syntax summary
const intervalsSyntax = {
  completionPercent: 100,
  sections: [
    { name: "Duration", examples: ["5m", "30s", "1h30m", "8mi", "5km"] },
    { name: "HR Intensity", examples: ["Z1-Z5 HR", "70-81% HR", "80% LTHR"] },
    { name: "Repeats", examples: ["8x", "Intervals 8x", "Hills 6x"] },
    { name: "Sections", examples: ["Warmup", "Cooldown", "Tempo", "Strides"] },
  ],
  activityTypes: ["Run", "TrailRun", "Ride", "Swim", "Strength"],
};

// Strength training summary
const strengthTraining = {
  completionPercent: 100,
  name: "Runner Strength Protocol",
  description: "PT-recommended single-leg focused routine for runners. Addresses muscular imbalances, improves stability, builds power.",
  exercises: [
    "3×12 Single Leg Squats (45lb)",
    "3×8 Single Leg RDL (45lb)",
    "3×12 Single Leg Calf Raises (45lb)",
    "2×30s Monster Walks",
    "2×30s Glute Stretches",
  ],
};

function ProgressBar({ percent, color = "neutral" }: { percent: number; color?: string }) {
  const bgColor = color === "green" ? "bg-green-500" : color === "amber" ? "bg-amber-500" : "bg-neutral-900";
  return (
    <div className="w-full h-1.5 bg-neutral-200 overflow-hidden">
      <div className={`h-full ${bgColor} transition-all`} style={{ width: `${percent}%` }} />
    </div>
  );
}

function StatusBadge({ status }: { status: "live" | "in_progress" | "planned" }) {
  const styles = {
    live: "bg-green-100 text-green-700 border-green-300",
    in_progress: "bg-amber-100 text-amber-700 border-amber-300",
    planned: "bg-neutral-100 text-neutral-500 border-neutral-300",
  };
  const labels = {
    live: "Live",
    in_progress: "In Progress",
    planned: "Planned",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide border ${styles[status]}`}>
      {status === "live" && <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5" />}
      {status === "in_progress" && <span className="w-1.5 h-1.5 bg-amber-500 rounded-full mr-1.5 animate-pulse" />}
      {labels[status]}
    </span>
  );
}

export default function KnowledgePage() {
  const totalPlans = methodologies.reduce((sum, m) => sum + m.plans.length, 0);
  const livePlans = methodologies.reduce((sum, m) => sum + m.plans.filter(p => p.status === "live").length, 0);
  const inProgressPlans = methodologies.reduce((sum, m) => sum + m.plans.filter(p => p.status === "in_progress").length, 0);

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      {/* Header */}
      <header className="py-6 px-6 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-[22px] tracking-tight text-neutral-900 hover:opacity-70 transition-opacity">
            <span className="heading-lg">VERTIGO</span>
            <span className="inline-block w-4"></span>
            <span style={{ fontFamily: "'Van Dijk', serif", fontWeight: 400, fontStyle: "italic" }}>sport</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/connect"
              className="heading-lg text-[12px] px-4 py-2 border border-neutral-200 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white transition-all"
            >
              Connect Claude
            </Link>
            <Link 
              href="/"
              className="heading-lg text-[12px] px-4 py-2 border border-neutral-200 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white transition-all"
            >
              ← Back to Generator
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Hero */}
        <div className="py-12 mb-12 text-center">
          <h1 className="heading-xl text-4xl md:text-5xl lg:text-6xl mb-4">
            Knowledge Base
          </h1>
          <p className="text-neutral-500 text-lg max-w-3xl mx-auto mb-8">
            How DreamLab works + training plans are structured.<br />
            Methodologies, workout formats, the Claude coach, and what&apos;s next.
          </p>
          
          {/* Quick Stats */}
          <div className="flex justify-center gap-8 text-center">
            <div>
              <div className="heading-lg text-3xl text-neutral-900">{methodologies.length}</div>
              <div className="label-uppercase">Methodologies</div>
            </div>
            <div className="h-12 w-px bg-neutral-200" />
            <div>
              <div className="heading-lg text-3xl text-green-600">{livePlans}</div>
              <div className="label-uppercase">Live Plans</div>
            </div>
            <div className="h-12 w-px bg-neutral-200" />
            <div>
              <div className="heading-lg text-3xl text-amber-600">{inProgressPlans}</div>
              <div className="label-uppercase">In Progress</div>
            </div>
            <div className="h-12 w-px bg-neutral-200" />
            <div>
              <div className="heading-lg text-3xl text-neutral-400">{totalPlans - livePlans - inProgressPlans}</div>
              <div className="label-uppercase">Planned</div>
            </div>
          </div>
        </div>

        <div className="divider mb-12" />

        {/* Training Methodologies */}
        <section className="mb-16">
          <h2 className="heading-lg text-2xl mb-2">Training Methodologies</h2>
          <p className="text-neutral-500 mb-8">Each methodology has its own approach to intensity, periodization, and workout structure.</p>
          
          <div className="grid gap-6">
            {methodologies.map((m) => (
              <div key={m.id} className="border border-neutral-200 hover:border-neutral-400 transition-colors">
                {/* Methodology Header */}
                <div className="p-6 border-b border-neutral-100">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="heading-lg text-xl">{m.name}</h3>
                        <span className="text-neutral-400 text-sm">{m.subtitle}</span>
                      </div>
                      <div className="label-uppercase">{m.intensityType}</div>
                    </div>
                    <div className="text-right">
                      <div className="heading-lg text-2xl">{m.completionPercent}%</div>
                      <div className="label-uppercase">Complete</div>
                    </div>
                  </div>
                  <ProgressBar 
                    percent={m.completionPercent} 
                    color={m.completionPercent >= 70 ? "green" : m.completionPercent >= 30 ? "amber" : "neutral"} 
                  />
                  <p className="text-neutral-600 text-sm mt-4 leading-relaxed">{m.description}</p>
                </div>
                
                {/* Plans Grid */}
                <div className="p-6 bg-neutral-50">
                  <div className="label-uppercase mb-4">Available Plans</div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {m.plans.map((plan, idx) => (
                      <div 
                        key={idx} 
                        className={`p-3 border ${
                          plan.status === "live" 
                            ? "bg-white border-green-200" 
                            : plan.status === "in_progress"
                            ? "bg-white border-amber-200"
                            : "bg-neutral-100 border-neutral-200"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <span className={`text-sm font-medium ${plan.status === "planned" ? "text-neutral-400" : "text-neutral-900"}`}>
                            {plan.name}
                          </span>
                          <StatusBadge status={plan.status} />
                        </div>
                        {plan.description && (
                          <p className="text-[11px] text-neutral-500">{plan.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Features */}
                {m.features && (
                  <div className="p-6 border-t border-neutral-100">
                    <div className="label-uppercase mb-3">Intensity Zones</div>
                    <div className="flex flex-wrap gap-2">
                      {m.features.map((f, idx) => (
                        <span 
                          key={idx} 
                          className="px-2 py-1 text-[11px] bg-neutral-100 text-neutral-600 border border-neutral-200"
                          style={{ fontFamily: 'var(--font-mono)' }}
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <div className="divider mb-12" />

        {/* Intervals.icu Integration */}
        <section className="mb-16">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="heading-lg text-2xl mb-2">Intervals.icu Integration</h2>
              <p className="text-neutral-500">Workout syntax for building structured workouts that sync to Garmin and other devices.</p>
            </div>
            <div className="text-right">
              <div className="heading-lg text-2xl text-green-600">{intervalsSyntax.completionPercent}%</div>
              <div className="label-uppercase">Complete</div>
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Syntax Reference */}
            <div className="border border-neutral-200 p-6">
              <div className="label-uppercase mb-4">Workout Syntax</div>
              <div className="space-y-4">
                {intervalsSyntax.sections.map((section, idx) => (
                  <div key={idx}>
                    <div className="text-sm font-medium text-neutral-900 mb-2">{section.name}</div>
                    <div className="flex flex-wrap gap-2">
                      {section.examples.map((ex, i) => (
                        <code 
                          key={i} 
                          className="px-2 py-1 text-[11px] bg-amber-50 text-amber-700 border border-amber-200"
                          style={{ fontFamily: 'var(--font-mono)' }}
                        >
                          {ex}
                        </code>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Example Workout */}
            <div className="border border-neutral-200 p-6">
              <div className="label-uppercase mb-4">Example: LT Run (7mi, 20min tempo)</div>
              <pre 
                className="text-[12px] bg-neutral-900 text-green-400 p-4 overflow-x-auto leading-relaxed"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
{`Warmup
- 2mi 70-76% HR

Tempo 1x
- 20m 80-91% HR

Cooldown
- 2mi 70-76% HR`}
              </pre>
              <div className="mt-4 text-[11px] text-neutral-500">
                <strong>Activity Types:</strong> {intervalsSyntax.activityTypes.join(", ")}
              </div>
            </div>
          </div>
        </section>

        <div className="divider mb-12" />

        {/* Strength Training */}
        <section className="mb-16">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="heading-lg text-2xl mb-2">Strength Training</h2>
              <p className="text-neutral-500">Complementary strength protocols designed for runners.</p>
            </div>
            <div className="text-right">
              <div className="heading-lg text-2xl text-green-600">{strengthTraining.completionPercent}%</div>
              <div className="label-uppercase">Complete</div>
            </div>
          </div>
          
          <div className="border border-neutral-200">
            <div className="p-6 border-b border-neutral-100">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="heading-lg text-lg">{strengthTraining.name}</h3>
                <StatusBadge status="live" />
              </div>
              <p className="text-neutral-600 text-sm">{strengthTraining.description}</p>
            </div>
            <div className="p-6 bg-neutral-50">
              <div className="label-uppercase mb-3">Exercises</div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-2">
                {strengthTraining.exercises.map((ex, idx) => (
                  <div 
                    key={idx}
                    className="px-3 py-2 text-sm bg-white border border-neutral-200"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {ex}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="divider mb-12" />

        {/* Architecture Overview */}
        <section className="mb-16">
          <h2 className="heading-lg text-2xl mb-2">System Architecture</h2>
          <p className="text-neutral-500 mb-8">How DreamLab structures, generates, and coaches training plans.</p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="border border-neutral-200 p-6">
              <div className="heading-lg text-lg mb-3">1. Knowledge Base</div>
              <p className="text-sm text-neutral-600 mb-4">
                Markdown documentation for each methodology, plan structure, and workout format. 
                Source of truth for all training logic.
              </p>
              <div className="text-[11px] text-neutral-400" style={{ fontFamily: 'var(--font-mono)' }}>
                /knowledge/methodologies/*.md
              </div>
            </div>
            
            <div className="border border-neutral-200 p-6">
              <div className="heading-lg text-lg mb-3">2. Plan Engine</div>
              <p className="text-sm text-neutral-600 mb-4">
                TypeScript modules that translate methodology documentation into structured workout data. 
                Handles periodization, mileage scaling, and intensity mapping.
              </p>
              <div className="text-[11px] text-neutral-400" style={{ fontFamily: 'var(--font-mono)' }}>
                /src/lib/planEngine/*.ts
              </div>
            </div>
            
            <div className="border border-neutral-200 p-6">
              <div className="heading-lg text-lg mb-3">3. Intervals.icu Sync</div>
              <p className="text-sm text-neutral-600 mb-4">
                API client for pushing workouts to Intervals.icu. Formats workouts with correct syntax 
                for Garmin device sync. Supports upsert and replace modes.
              </p>
              <div className="text-[11px] text-neutral-400" style={{ fontFamily: 'var(--font-mono)' }}>
                /src/lib/intervals/client.ts
              </div>
            </div>

            <div className="border border-neutral-200 p-6">
              <div className="heading-lg text-lg mb-3">4. VertigoMCP</div>
              <p className="text-sm text-neutral-600 mb-4">
                MCP server that plugs Intervals.icu into Claude. Reads activities, laps, zones, wellness, and fitness;
                writes workouts, notes, and wellness logs. Anyone can connect their own account.
              </p>
              <Link
                href="/connect"
                className="text-[11px] text-neutral-400 underline hover:text-neutral-900"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                /connect
              </Link>
            </div>
          </div>
        </section>

        <div className="divider mb-12" />

        {/* Roadmap Preview */}
        <section>
          <h2 className="heading-lg text-2xl mb-2">Coming Soon</h2>
          <p className="text-neutral-500 mb-8">Features in development and planned updates.</p>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div className="border border-amber-200 bg-amber-50 p-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                <div className="heading-lg text-lg">Norwegian Singles</div>
              </div>
              <p className="text-sm text-neutral-600 mb-4">
                Sub-threshold race plans for 5K to marathon. LT1 + LT2 heart rate inputs, a 3-week interval rotation,
                and rep counts that scale with peak mileage.
              </p>
              <div className="label-uppercase">Spec Approved</div>
            </div>

            <div className="border border-neutral-200 p-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 bg-neutral-400 rounded-full" />
                <div className="heading-lg text-lg">Parameterized Pfitz Base</div>
              </div>
              <p className="text-sm text-neutral-600 mb-4">
                Custom peak mileage (30-90mpw) and variable duration (6-16 weeks) for Pfitz Base Building.
                Formula-based scaling that keeps the methodology intact.
              </p>
              <div className="label-uppercase">Planned</div>
            </div>
            
            <div className="border border-neutral-200 p-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 bg-neutral-400 rounded-full" />
                <div className="heading-lg text-lg">Athlete Profiles & Saved Plans</div>
              </div>
              <p className="text-sm text-neutral-600 mb-4">
                Save Max HR, LTHR, and Intervals.icu credentials. Store generated plans for later viewing,
                editing, and one-click sync.
              </p>
              <div className="label-uppercase">Future Update</div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer with Brand Banner */}
      <footer className="relative mt-24 h-[400px] w-full overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/2.jpg')" }}
        />
        <div className="relative h-full flex flex-col justify-between py-10">
          <div className="text-center">
            <div className="text-[22px] tracking-tight text-white">
              <span className="heading-lg">VERTIGO</span>
              <span className="inline-block w-4"></span>
              <span style={{ fontFamily: "'Van Dijk', serif", fontWeight: 400, fontStyle: "italic" }}>sport</span>
            </div>
          </div>
          <div className="text-center pb-2">
            <p className="heading-lg text-[12px] text-white">
              P.OSITIVE M.ENTAL A.TTITUDE
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
