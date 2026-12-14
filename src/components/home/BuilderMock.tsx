"use client";

import { AnimatePresence, LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { BrowserFrame } from "./BrowserFrame";

/**
 * Hero product: the plan builder, as a live demo (real HTML, native 1120×600).
 * Auto-plays through four methodologies — the method highlight slides, level cards and the
 * intensity row swap, the preview bars morph to each plan's shape and "Generate" presses itself.
 * Click a methodology or level to drive it yourself; auto-play resumes after a pause.
 * Only cycles while on screen. Reduced motion: static, no auto-play, clicks switch instantly.
 */

export const METHODS = [
  { name: "Pfitz", sub: "Heart rate", w: 91 },
  { name: "Daniels", sub: "VDOT pace", w: 85 },
  { name: "Higdon", sub: "Novice → Advanced", w: 134 },
  { name: "SWAP", sub: "Trail ultra", w: 97 },
];
const METHOD_LEFT = METHODS.map((_, i) => METHODS.slice(0, i).reduce((x, mm) => x + mm.w + 8, 0));
const LEVEL_POS = [
  { x: 0, y: 0 },
  { x: 276, y: 0 },
  { x: 0, y: 62 },
  { x: 276, y: 62 },
];

type Level = { name: string; meta: string; desc: string; scale: number };
export type Scene = {
  method: number; // index into METHODS
  label: string; // preview eyebrow
  levels: Level[];
  defaultLevel: number;
  intensity: { label: string; input: string; boxes: [string, string][] };
  bars: number[]; // 12 weeks
  tuneUps: number[]; // 0-based weeks shown grey
  race: boolean; // last bar red
  week: [string, string][]; // Mon → Sun
  schedule: [string, string][]; // weeks · long run day · rest day
};

export const SCENES: Scene[] = [
  {
    method: 2,
    label: "Hal Higdon · Half",
    levels: [
      { name: "Novice 1", meta: "4 run · 10mi", desc: "First half marathon.", scale: 0.78 },
      { name: "Novice 2", meta: "4 run · 12mi", desc: "Adds race-pace Wednesdays.", scale: 0.88 },
      { name: "Intermediate 1", meta: "5 run · 12mi", desc: "Pace runs Wed + Sat.", scale: 1 },
      { name: "Intermediate 2", meta: "5 run · 12mi", desc: "400s + tempo, 3 tune-ups.", scale: 1.07 },
    ],
    defaultLevel: 2,
    intensity: { label: "Goal half time", input: "1:59:00", boxes: [["Race", "9:05/mi"], ["10K", "8:41/mi"], ["5K", "8:20/mi"]] },
    bars: [21, 25, 23, 28, 30, 27, 33, 37, 29, 41, 38, 26],
    tuneUps: [5, 8],
    race: true,
    week: [
      ["Mon", "Cross Train · 30 min"],
      ["Tue", "Easy · 3mi"],
      ["Wed", "Pace Run · 4mi @ 9:05"],
      ["Thu", "Easy · 3mi"],
      ["Fri", "Rest"],
      ["Sat", "Pace Run · 3mi @ 9:05"],
      ["Sun", "Long Run · 5mi easy"],
    ],
    schedule: [["Weeks", "12"], ["Long run", "Sun"], ["Rest", "Fri"]],
  },
  {
    method: 0,
    label: "Pfitzinger · Half",
    levels: [
      { name: "Base 60mpw", meta: "10 wk · base", desc: "GA, endurance, strides.", scale: 1.12 },
      { name: "Race · 5K–10K", meta: "8–16 wk", desc: "VO2max + LT emphasis.", scale: 0.86 },
      { name: "Race · Half", meta: "12 wk · race", desc: "LT runs, medium-long Sundays.", scale: 1 },
      { name: "Race · Marathon", meta: "18 wk · race", desc: "MP long runs, 20mi peak.", scale: 1.18 },
    ],
    defaultLevel: 2,
    intensity: { label: "Max heart rate", input: "185 bpm", boxes: [["GA", "130–150"], ["LT", "148–168"], ["VO2", "174–181"]] },
    bars: [32, 36, 38, 34, 40, 43, 45, 40, 47, 48, 40, 28],
    tuneUps: [],
    race: true,
    week: [
      ["Mon", "Rest"],
      ["Tue", "Lactate Threshold · 8mi, 4mi @ LT"],
      ["Wed", "General Aerobic · 7mi"],
      ["Thu", "Recovery · 5mi"],
      ["Fri", "General Aerobic · 8mi + strides"],
      ["Sat", "Recovery · 4mi"],
      ["Sun", "Medium-Long · 13mi"],
    ],
    schedule: [["Weeks", "12"], ["Long run", "Sun"], ["Rest", "Mon"]],
  },
  {
    method: 3,
    label: "SWAP · 50 mile",
    levels: [
      { name: "Trail Base", meta: "12 wk · base", desc: "Hills fast, strides, M-effort.", scale: 0.82 },
      { name: "50 Mile", meta: "12 wk · race", desc: "Race sim week 8, mountains.", scale: 1 },
      { name: "100K", meta: "soon", desc: "Back-to-back long days.", scale: 1.1 },
      { name: "100 Mile", meta: "soon", desc: "Time on feet, night running.", scale: 1.2 },
    ],
    defaultLevel: 1,
    intensity: { label: "Max HR · weekly vert", input: "185 bpm", boxes: [["Easy", "130–148"], ["Hills", "157–170"], ["Vert", "5,000ft"]] },
    bars: [34, 40, 45, 36, 48, 54, 58, 46, 60, 64, 42, 62],
    tuneUps: [7],
    race: true,
    week: [
      ["Mon", "Rest"],
      ["Tue", "Hills Fast · 6×30s"],
      ["Wed", "Easy · 6mi"],
      ["Thu", "Hill Repeats · 8×90s"],
      ["Fri", "Easy · 5mi + strides"],
      ["Sat", "Trail Long · 14mi · 2,400ft"],
      ["Sun", "Back-to-back · 8mi easy"],
    ],
    schedule: [["Weeks", "12"], ["Long run", "Sat"], ["Rest", "Mon"]],
  },
  {
    method: 1,
    label: "Daniels · 2Q Half",
    levels: [
      { name: "Foundation", meta: "6 wk · base", desc: "E runs + strides.", scale: 0.8 },
      { name: "2Q · 5K/10K", meta: "12 wk · race", desc: "I + R quality days.", scale: 0.9 },
      { name: "2Q · Half", meta: "12 wk · race", desc: "Alternating T + I sessions.", scale: 1 },
      { name: "2Q · Marathon", meta: "18 wk · race", desc: "M-pace long runs.", scale: 1.15 },
    ],
    defaultLevel: 2,
    intensity: { label: "VDOT", input: "50", boxes: [["E", "8:14/mi"], ["T", "6:32/mi"], ["I", "6:00/mi"]] },
    bars: [30, 33, 35, 32, 37, 40, 42, 36, 44, 46, 38, 28],
    tuneUps: [],
    race: true,
    week: [
      ["Mon", "E · 5mi"],
      ["Tue", "Q1 · T 3×1mi @ 6:32"],
      ["Wed", "E · 6mi"],
      ["Thu", "E · 6mi + strides"],
      ["Fri", "Q2 · I 5×1km @ 6:00"],
      ["Sat", "Rest"],
      ["Sun", "L · 12mi easy"],
    ],
    schedule: [["Weeks", "12"], ["Long run", "Sun"], ["Rest", "Sat"]],
  },
];

const MAX_BAR_PX = 130;
export const ease = [0.2, 0.8, 0.2, 1] as const;
const SCENE_MS = 5200;
const RESUME_MS = 12000;

/** Shared demo state: auto-play, clicks, the self-pressing Generate button. Used by the desktop and mobile mocks. */
export function useBuilderDemo() {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState(0);
  const [level, setLevel] = useState(SCENES[0].defaultLevel);
  const [grownState, setGrown] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);
  const pausedUntil = useRef(0);
  const grown = reduce || grownState;
  const s = SCENES[scene];

  // first reveal: bars grow once the hero has settled
  useEffect(() => {
    if (reduce) return;
    const t = setTimeout(() => setGrown(true), 900);
    return () => clearTimeout(t);
  }, [reduce]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const press = useCallback(() => {
    if (reduce) return;
    setPressed(true);
    setTimeout(() => setPressed(false), 160);
  }, [reduce]);

  const goTo = useCallback(
    (i: number, lvl?: number) => {
      setScene(i);
      setLevel(lvl ?? SCENES[i].defaultLevel);
      setTimeout(press, 450);
    },
    [press]
  );

  // auto-play
  useEffect(() => {
    if (reduce || !visible || !grown) return;
    const t = setInterval(() => {
      if (Date.now() < pausedUntil.current) return;
      setScene((cur) => {
        const next = (cur + 1) % SCENES.length;
        setLevel(SCENES[next].defaultLevel);
        setTimeout(press, 450);
        return next;
      });
    }, SCENE_MS);
    return () => clearInterval(t);
  }, [reduce, visible, grown, press]);

  const userPick = useCallback((fn: () => void) => {
    pausedUntil.current = Date.now() + RESUME_MS;
    fn();
  }, []);

  const bars = s.bars.map((v) => v * s.levels[level].scale);
  // per-plan scale: the biggest level of this plan fills the chart
  const maxMi = Math.max(...s.bars) * Math.max(...s.levels.map((l) => l.scale));
  const totalMi = Math.round(bars.reduce((a, b) => a + b, 0));
  const color = (i: number) => (s.race && i === 11 ? "#dc2626" : s.tuneUps.includes(i) ? "#a3a3a3" : "#0a0a0a");

  return { reduce, root, scene, level, setLevel, grown, pressed, press, goTo, userPick, s, bars, maxMi, totalMi, color };
}

export default function BuilderMock() {
  const { reduce, root, scene, level, setLevel, grown, pressed, press, goTo, userPick, s, bars, maxMi, totalMi, color } = useBuilderDemo();
  const swap = reduce ? { duration: 0 } : { duration: 0.28, ease };
  const fadeKey = `${scene}-${level}`;

  return (
    <LazyMotion features={domAnimation}>
      <div ref={root}>
        <BrowserFrame className="shadow-[0_40px_90px_-20px_rgba(0,0,0,0.16),0_8px_24px_rgba(0,0,0,0.04)]">
          <div className="grid h-[559px] grid-cols-[602px_1fr]">
            {/* ── Left: inputs ── */}
            <div className="px-[29px] pt-[30px]">
              <div className="label-uppercase !text-neutral-600">Training methodology</div>
              <div className="relative mt-[16px] flex h-[47px] gap-[8px]">
                <m.div
                  aria-hidden
                  className="absolute inset-y-0 bg-neutral-950"
                  initial={false}
                  animate={{ left: METHOD_LEFT[s.method], width: METHODS[s.method].w }}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 34 }}
                />
                {METHODS.map((mm, i) => {
                  const on = i === s.method;
                  return (
                    <div
                      key={mm.name}
                      onClick={() => userPick(() => goTo(SCENES.findIndex((x) => x.method === i)))}
                      style={{ width: mm.w }}
                      className={`relative cursor-pointer whitespace-nowrap border px-[14px] pt-[9px] transition-colors duration-200 ${
                        on ? "border-transparent text-white" : "border-neutral-200 text-neutral-900 hover:border-neutral-400"
                      }`}
                    >
                      <div className="heading-lg text-[13px] leading-[16px]">{mm.name}</div>
                      <div className={`mt-[3px] font-mono text-[8px] uppercase tracking-[0.08em] ${on ? "text-white/80" : "text-neutral-500"}`}>
                        {mm.sub}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="label-uppercase mt-[22px] !text-neutral-600">Program level</div>
              <div className="relative mt-[16px] grid grid-cols-2 gap-[8px]">
                <m.div
                  aria-hidden
                  className="pointer-events-none absolute left-0 top-0 z-10 h-[54px] w-[268px] border-[1.5px] border-neutral-950"
                  initial={false}
                  animate={LEVEL_POS[level]}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
                />
                {s.levels.map((l, i) => (
                  <div
                    key={i}
                    onClick={() =>
                      userPick(() => {
                        setLevel(i);
                        setTimeout(press, 250);
                      })
                    }
                    className={`relative h-[54px] cursor-pointer overflow-hidden border border-neutral-200 transition-colors duration-300 ${
                      i === level ? "bg-neutral-50" : "bg-white hover:bg-neutral-50/60"
                    }`}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <m.div
                        key={`${scene}-${i}`}
                        className="absolute inset-0 px-[11px] pt-[11px]"
                        initial={reduce ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduce ? undefined : { opacity: 0, y: -8 }}
                        transition={{ ...swap, delay: reduce ? 0 : i * 0.04 }}
                      >
                        <div className="heading-lg text-[12px] leading-[15px]">{l.name}</div>
                        <div className="mt-[4px] text-[11px] text-neutral-600">{l.desc}</div>
                        <div className="absolute right-[11px] top-[12px] font-mono text-[8px] uppercase tracking-[0.08em] text-neutral-400">
                          {l.meta}
                        </div>
                      </m.div>
                    </AnimatePresence>
                  </div>
                ))}
              </div>

              <div className="label-uppercase mt-[22px] h-[12px] !text-neutral-600">
                <AnimatePresence mode="wait" initial={false}>
                  <m.span key={scene} className="inline-block" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} transition={swap}>
                    {s.intensity.label}
                  </m.span>
                </AnimatePresence>
              </div>
              <div className="mt-[16px] flex gap-[8px]">
                <div className="flex h-[38px] w-[110px] items-center justify-center overflow-hidden border border-dashed border-neutral-300 text-[13px] text-neutral-700">
                  <AnimatePresence mode="wait" initial={false}>
                    <m.span key={scene} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -6 }} transition={swap}>
                      {s.intensity.input}
                    </m.span>
                  </AnimatePresence>
                </div>
                {s.intensity.boxes.map(([k, v], i) => (
                  <div key={i} className="flex h-[38px] w-[77px] flex-col items-center justify-center overflow-hidden border border-neutral-200">
                    <AnimatePresence mode="wait" initial={false}>
                      <m.div
                        key={`${scene}-${i}`}
                        className="flex flex-col items-center"
                        initial={reduce ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduce ? undefined : { opacity: 0, y: -6 }}
                        transition={{ ...swap, delay: reduce ? 0 : 0.05 + i * 0.05 }}
                      >
                        <div className="font-mono text-[7px] uppercase tracking-[0.08em] text-neutral-500">{k}</div>
                        <div className="heading-lg mt-[2px] text-[12px] leading-none">{v}</div>
                      </m.div>
                    </AnimatePresence>
                  </div>
                ))}
              </div>

              <div className="label-uppercase mt-[22px] !text-neutral-600">Race day</div>
              <div className="mt-[16px] flex gap-[8px]">
                <div className="flex h-[38px] w-[110px] items-center justify-center border border-dashed border-neutral-300 text-[13px] text-neutral-700">Apr 25, 2027</div>
                {s.schedule.map(([k, v], i) => (
                  <div key={k} className="flex h-[38px] w-[77px] flex-col items-center justify-center overflow-hidden border border-neutral-200">
                    <div className="font-mono text-[7px] uppercase tracking-[0.08em] text-neutral-500">{k}</div>
                    <AnimatePresence mode="wait" initial={false}>
                      <m.div
                        key={`${scene}-${v}`}
                        className="heading-lg mt-[2px] text-[12px] leading-none"
                        initial={reduce ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduce ? undefined : { opacity: 0, y: -6 }}
                        transition={{ ...swap, delay: reduce ? 0 : 0.1 + i * 0.05 }}
                      >
                        {v}
                      </m.div>
                    </AnimatePresence>
                  </div>
                ))}
              </div>

              <m.div
                className="mt-[22px] flex h-[45px] items-center justify-center bg-neutral-950 heading-lg text-[14px] text-white"
                initial={false}
                animate={{ scale: pressed ? 0.985 : 1, opacity: pressed ? 0.85 : 1 }}
                transition={{ duration: 0.12 }}
              >
                Generate Run Plan
              </m.div>
            </div>

            {/* ── Right: preview ── */}
            <div className="border-l border-neutral-200 bg-[#fafafa] px-[29px] pt-[30px]">
              <div className="label-uppercase h-[12px] overflow-hidden !text-neutral-600">
                <AnimatePresence mode="wait" initial={false}>
                  <m.span key={fadeKey} className="inline-block" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} transition={swap}>
                    {s.label} · 12 weeks · {totalMi} mi
                  </m.span>
                </AnimatePresence>
              </div>
              <div className="heading-lg mt-[16px] h-[26px] overflow-hidden text-[22px] leading-[26px]">
                <AnimatePresence mode="wait" initial={false}>
                  <m.span
                    key={fadeKey}
                    className="inline-block"
                    initial={reduce ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -10 }}
                    transition={swap}
                  >
                    {s.levels[level].name}
                  </m.span>
                </AnimatePresence>
              </div>

              <div className="mt-[26px] flex h-[132px] items-end gap-[7px]">
                {bars.map((mi, i) => (
                  <m.div
                    key={i}
                    className="w-[26px]"
                    initial={false}
                    animate={{ height: grown ? (mi / maxMi) * MAX_BAR_PX : 0, backgroundColor: color(i) }}
                    transition={
                      reduce
                        ? { duration: 0 }
                        : {
                            height: { duration: 0.55, delay: i * 0.04 + (s.race && i === 11 ? 0.25 : 0), ease: i === 11 ? [0.34, 1.4, 0.64, 1] : ease },
                            backgroundColor: { duration: 0.3, delay: i * 0.04 },
                          }
                    }
                  />
                ))}
              </div>
              <div className="mt-[6px] flex gap-[7px]">
                {bars.map((_, i) => (
                  <div key={i} className="w-[26px] text-center font-mono text-[7px] uppercase text-neutral-500">
                    W{i + 1}
                  </div>
                ))}
              </div>

              <div className="mt-[16px] flex gap-[14px] font-mono text-[8px] uppercase tracking-[0.08em] text-neutral-500">
                <span className="flex items-center gap-[5px]">
                  <span className="h-[7px] w-[7px] bg-neutral-950" /> Training
                </span>
                <span className={`flex items-center gap-[5px] transition-opacity duration-300 ${s.tuneUps.length ? "opacity-100" : "opacity-30"}`}>
                  <span className="h-[7px] w-[7px] bg-[#a3a3a3]" /> Tune-up race
                </span>
                <span className="flex items-center gap-[5px]">
                  <span className="h-[7px] w-[7px] bg-[#dc2626]" /> Race day
                </span>
              </div>

              <div className="mt-[14px] h-[178px] w-[461px] overflow-hidden border border-neutral-200 bg-white px-[12px] pb-[12px] pt-[11px]">
                <div className="font-mono text-[8px] uppercase tracking-[0.08em] text-neutral-500">Week 2</div>
                <AnimatePresence mode="wait" initial={false}>
                  <m.div key={scene} className="mt-[6px] flex flex-col gap-[6px]" initial={false} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.18 }}>
                    {s.week.map(([d, t], i) => (
                      <m.div
                        key={d + i}
                        className="flex items-baseline"
                        initial={reduce ? false : { opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ ...swap, delay: reduce ? 0 : 0.15 + i * 0.07 }}
                      >
                        <span className="w-[26px] font-mono text-[7px] uppercase tracking-[0.08em] text-neutral-400">{d}</span>
                        <span className="heading-lg text-[11.5px] leading-[14px]">{t}</span>
                      </m.div>
                    ))}
                  </m.div>
                </AnimatePresence>
              </div>

              <div className="mt-[14px] flex items-center gap-[8px] font-mono text-[8px] uppercase tracking-[0.08em] text-neutral-500">
                <span className="h-[6px] w-[6px] rounded-full bg-[#16a34a]" />
                Synced · Intervals.icu → Garmin
              </div>
            </div>
          </div>
        </BrowserFrame>
      </div>
    </LazyMotion>
  );
}
