"use client";

import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { BrowserFrame } from "./BrowserFrame";

/**
 * Hero product: the plan builder, as real HTML. Native size 1120×520.
 * On load: methodology highlight slides Pfitz → Daniels → Higdon, the level highlight steps
 * Novice 1 → Novice 2 → Intermediate 1, mileage bars grow left→right (40ms stagger), the red
 * race bar lands last, then "Generate" presses itself.
 */

const METHODS = [
  { name: "Pfitz", sub: "Heart rate", w: 91 },
  { name: "Daniels", sub: "VDOT pace", w: 85 },
  { name: "Higdon", sub: "Novice → Advanced", w: 134 },
  { name: "SWAP", sub: "Trail ultra", w: 97 },
];
const METHOD_LEFT = METHODS.map((_, i) => METHODS.slice(0, i).reduce((x, mm) => x + mm.w + 8, 0));

const LEVELS = [
  { name: "Novice 1", meta: "4 run · 10mi", desc: "First half marathon." },
  { name: "Novice 2", meta: "4 run · 12mi", desc: "Adds race-pace Wednesdays." },
  { name: "Intermediate 1", meta: "5 run · 12mi", desc: "Pace runs Wed + Sat." },
  { name: "Intermediate 2", meta: "5 run · 12mi", desc: "400s + tempo, 3 tune-ups." },
];
// Highlight path through the 2×2 grid: Novice 1 → Novice 2 → Intermediate 1
const LEVEL_POS = [
  { x: 0, y: 0 },
  { x: 276, y: 0 },
  { x: 0, y: 62 },
];

const BARS = [21, 25, 23, 28, 30, 27, 33, 37, 29, 41, 38, 26];
const PX_PER_MI = 130 / 41;
const barColor = (i: number) => (i === 11 ? "bg-[#dc2626]" : i === 5 || i === 8 ? "bg-[#a3a3a3]" : "bg-neutral-950");

const WEEK2 = [
  ["Mon", "Cross Train · 30 min"],
  ["Wed", "Pace Run · 4mi @ 9:05"],
  ["Sat", "Pace Run · 3mi @ 9:05"],
  ["Sun", "Long Run · 5mi easy"],
];

const ease = [0.2, 0.8, 0.2, 1] as const;

export default function BuilderMock() {
  const reduce = useReducedMotion();
  // step: 0 Pfitz/N1 · 1 Daniels · 2 Higdon · 3 Novice 2 · 4 Intermediate 1 · 5 bars · 6 press · 7 rest
  const [timelineStep, setStep] = useState(0);
  const step = reduce ? 7 : timelineStep;

  useEffect(() => {
    if (reduce) return;
    const at = [450, 800, 1200, 1550, 1800, 2900, 3150];
    const timers = at.map((ms, i) => setTimeout(() => setStep(i + 1), ms));
    return () => timers.forEach(clearTimeout);
  }, [reduce]);

  const method = Math.min(step, 2);
  const level = step < 3 ? 0 : step === 3 ? 1 : 2;
  const grown = step >= 5;
  const pressed = step === 6;
  const instant = reduce ? { duration: 0 } : undefined;

  return (
    <LazyMotion features={domAnimation}>
      <BrowserFrame className="shadow-[0_40px_90px_-20px_rgba(0,0,0,0.16),0_8px_24px_rgba(0,0,0,0.04)]">
        <div className="grid h-[479px] grid-cols-[602px_1fr]">
          {/* ── Left: inputs ── */}
          <div className="px-[29px] pt-[30px]">
            <div className="label-uppercase !text-neutral-600">Training methodology</div>
            <div className="relative mt-[16px] flex h-[47px] gap-[8px]">
              <m.div
                aria-hidden
                className="absolute inset-y-0 bg-neutral-950"
                initial={false}
                animate={{ left: METHOD_LEFT[method], width: METHODS[method].w }}
                transition={instant ?? { type: "spring", stiffness: 380, damping: 34 }}
              />
              {METHODS.map((mm, i) => (
                <div
                  key={mm.name}
                  style={{ width: mm.w }}
                  className={`relative whitespace-nowrap border px-[14px] pt-[9px] transition-colors duration-200 ${
                    i === method ? "border-transparent text-white" : "border-neutral-200 text-neutral-900"
                  }`}
                >
                  <div className="heading-lg text-[13px] leading-[16px]">{mm.name}</div>
                  <div className={`mt-[3px] font-mono text-[8px] uppercase tracking-[0.08em] ${i === method ? "text-white/80" : "text-neutral-500"}`}>
                    {mm.sub}
                  </div>
                </div>
              ))}
            </div>

            <div className="label-uppercase mt-[22px] !text-neutral-600">Program level</div>
            <div className="relative mt-[16px] grid grid-cols-2 gap-[8px]">
              <m.div
                aria-hidden
                className="absolute left-0 top-0 z-10 h-[54px] w-[268px] border-[1.5px] border-neutral-950"
                initial={false}
                animate={LEVEL_POS[level]}
                transition={instant ?? { type: "spring", stiffness: 420, damping: 36 }}
              />
              {LEVELS.map((l, i) => (
                <div
                  key={l.name}
                  className={`relative h-[54px] border border-neutral-200 px-[11px] pt-[11px] transition-colors duration-300 ${
                    (i === 0 && level === 0) || (i === 1 && level === 1) || (i === 2 && level === 2) ? "bg-neutral-50" : "bg-white"
                  }`}
                >
                  <div className="heading-lg text-[12px] leading-[15px]">{l.name}</div>
                  <div className="mt-[4px] text-[11px] text-neutral-600">{l.desc}</div>
                  <div className="absolute right-[11px] top-[12px] font-mono text-[8px] uppercase tracking-[0.08em] text-neutral-400">{l.meta}</div>
                </div>
              ))}
            </div>

            <div className="label-uppercase mt-[22px] !text-neutral-600">Goal half time</div>
            <div className="mt-[16px] flex gap-[8px]">
              <div className="flex h-[38px] w-[110px] items-center justify-center border border-dashed border-neutral-300 text-[13px] text-neutral-700">
                1:59:00
              </div>
              {[
                ["Race", "9:05/mi"],
                ["10K", "8:41/mi"],
                ["5K", "8:20/mi"],
              ].map(([k, v]) => (
                <div key={k} className="flex h-[38px] w-[77px] flex-col items-center justify-center border border-neutral-200">
                  <div className="font-mono text-[7px] uppercase tracking-[0.08em] text-neutral-500">{k}</div>
                  <div className="heading-lg mt-[2px] text-[12px] leading-none">{v}</div>
                </div>
              ))}
            </div>

            <m.div
              className="mt-[18px] flex h-[45px] items-center justify-center bg-neutral-950 heading-lg text-[14px] text-white"
              initial={false}
              animate={{ scale: pressed ? 0.985 : 1, opacity: pressed ? 0.88 : 1 }}
              transition={instant ?? { duration: 0.12 }}
            >
              Generate Run Plan
            </m.div>
          </div>

          {/* ── Right: preview ── */}
          <div className="border-l border-neutral-200 bg-[#fafafa] px-[29px] pt-[30px]">
            <div className="label-uppercase !text-neutral-600">Preview · 12 weeks · 326 mi</div>
            <div className="heading-lg mt-[16px] h-[26px] text-[22px] leading-[26px]">
              <m.span
                key={LEVELS[level].name}
                className="inline-block"
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease }}
              >
                {LEVELS[level].name}
              </m.span>
            </div>

            <div className="mt-[26px] flex h-[132px] items-end gap-[7px]">
              {BARS.map((mi, i) => (
                <m.div
                  key={i}
                  className={`w-[26px] origin-bottom ${barColor(i)}`}
                  style={{ height: mi * PX_PER_MI }}
                  initial={false}
                  animate={{ scaleY: grown ? 1 : 0 }}
                  transition={
                    instant ?? {
                      duration: i === 11 ? 0.55 : 0.5,
                      delay: grown ? i * 0.04 + (i === 11 ? 0.3 : 0) : 0,
                      ease: i === 11 ? [0.34, 1.4, 0.64, 1] : ease,
                    }
                  }
                />
              ))}
            </div>
            <div className="mt-[6px] flex gap-[7px]">
              {BARS.map((_, i) => (
                <div key={i} className="w-[26px] text-center font-mono text-[7px] uppercase text-neutral-500">
                  W{i + 1}
                </div>
              ))}
            </div>

            <div className="mt-[16px] flex gap-[14px] font-mono text-[8px] uppercase tracking-[0.08em] text-neutral-500">
              <span className="flex items-center gap-[5px]">
                <span className="h-[7px] w-[7px] bg-neutral-950" /> Training
              </span>
              <span className="flex items-center gap-[5px]">
                <span className="h-[7px] w-[7px] bg-[#a3a3a3]" /> Tune-up race
              </span>
              <span className="flex items-center gap-[5px]">
                <span className="h-[7px] w-[7px] bg-[#dc2626]" /> Race day
              </span>
            </div>

            <div className="mt-[14px] w-[461px] border border-neutral-200 bg-white px-[12px] pb-[12px] pt-[11px]">
              <div className="font-mono text-[8px] uppercase tracking-[0.08em] text-neutral-500">Week 2</div>
              <div className="mt-[6px] flex flex-col gap-[6px]">
                {WEEK2.map(([d, t]) => (
                  <div key={d} className="flex items-baseline">
                    <span className="w-[26px] font-mono text-[7px] uppercase tracking-[0.08em] text-neutral-400">{d}</span>
                    <span className="heading-lg text-[11.5px] leading-[14px]">{t}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </BrowserFrame>
    </LazyMotion>
  );
}
