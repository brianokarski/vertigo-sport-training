"use client";

import { AnimatePresence, LazyMotion, domAnimation, m } from "framer-motion";
import { METHODS, SCENES, ease, useBuilderDemo } from "./BuilderMock";

/**
 * The plan builder at phone width: same live demo as the desktop mock (shared state via useBuilderDemo),
 * restacked into one column so the whole thing fits on screen at real size. Inputs on top, plan below.
 */
const MAX_BAR_PX = 92;
const mono = "font-mono uppercase tracking-[0.08em]";

export default function BuilderMockMobile() {
  const { reduce, root, scene, level, setLevel, grown, pressed, press, goTo, userPick, s, bars, maxMi, totalMi, color } = useBuilderDemo();
  const swap = reduce ? { duration: 0 } : { duration: 0.28, ease };
  const lvl = s.levels[level];
  const fadeKey = `${scene}-${level}`;

  return (
    <LazyMotion features={domAnimation}>
      <div ref={root} className="overflow-hidden rounded-[8px] border border-neutral-200 bg-white text-neutral-900">
        {/* url bar */}
        <div className="flex h-[30px] items-center gap-[10px] bg-[#f6f6f6] px-[12px]">
          <span className="flex gap-[5px]">
            <span className="h-[7px] w-[7px] rounded-full bg-[#d9d9d9]" />
            <span className="h-[7px] w-[7px] rounded-full bg-[#d9d9d9]" />
            <span className="h-[7px] w-[7px] rounded-full bg-[#d9d9d9]" />
          </span>
          <span className="flex h-[19px] flex-1 items-center justify-center rounded-[4px] border border-neutral-200 bg-white font-mono text-[9px] text-neutral-500">
            vertigorunning.com/build
          </span>
        </div>

        <div className="px-[16px] pb-[16px] pt-[16px]">
          {/* methodology */}
          <div className={`${mono} text-[9px] text-neutral-600`}>Training methodology</div>
          <div className="mt-[9px] grid grid-cols-4 gap-[5px]">
            {METHODS.map((mm, i) => {
              const on = i === s.method;
              return (
                <button
                  key={mm.name}
                  type="button"
                  onClick={() => userPick(() => goTo(SCENES.findIndex((x) => x.method === i)))}
                  className={`relative h-[40px] border px-[7px] text-left transition-colors duration-200 ${
                    on ? "border-neutral-950 bg-neutral-950 text-white" : "border-neutral-200"
                  }`}
                >
                  <div className="heading-lg text-[12px] leading-[14px]">{mm.name}</div>
                  <div className={`${mono} mt-[3px] truncate text-[6.5px] ${on ? "text-white/75" : "text-neutral-500"}`}>{mm.sub.replace("Novice → Advanced", "Nov → Adv")}</div>
                </button>
              );
            })}
          </div>

          {/* level: one card + steppers */}
          <div className="mt-[14px] flex items-center justify-between">
            <span className={`${mono} text-[9px] text-neutral-600`}>Program level</span>
            <span className="flex gap-[4px]">
              {s.levels.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={s.levels[i].name}
                  onClick={() =>
                    userPick(() => {
                      setLevel(i);
                      setTimeout(press, 250);
                    })
                  }
                  className={`h-[6px] w-[14px] transition-colors duration-300 ${i === level ? "bg-neutral-950" : "bg-neutral-200"}`}
                />
              ))}
            </span>
          </div>
          <div className="relative mt-[9px] h-[52px] overflow-hidden border-[1.5px] border-neutral-950 bg-neutral-50">
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={fadeKey}
                className="absolute inset-0 px-[11px] pt-[9px]"
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -8 }}
                transition={swap}
              >
                <div className="heading-lg text-[13px] leading-[16px]">{lvl.name}</div>
                <div className="mt-[3px] text-[11.5px] text-neutral-600">{lvl.desc}</div>
                <div className={`${mono} absolute right-[11px] top-[11px] text-[7.5px] text-neutral-400`}>{lvl.meta}</div>
              </m.div>
            </AnimatePresence>
          </div>

          {/* intensity */}
          <div className={`${mono} mt-[14px] h-[11px] text-[9px] text-neutral-600`}>
            <AnimatePresence mode="wait" initial={false}>
              <m.span key={scene} className="inline-block" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} transition={swap}>
                {s.intensity.label}
              </m.span>
            </AnimatePresence>
          </div>
          <div className="mt-[9px] grid grid-cols-4 gap-[5px]">
            <div className="flex h-[36px] items-center justify-center overflow-hidden border border-dashed border-neutral-300 text-[12px] text-neutral-700">
              <AnimatePresence mode="wait" initial={false}>
                <m.span key={scene} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -6 }} transition={swap}>
                  {s.intensity.input}
                </m.span>
              </AnimatePresence>
            </div>
            {s.intensity.boxes.map(([k, v], i) => (
              <div key={i} className="flex h-[36px] flex-col items-center justify-center overflow-hidden border border-neutral-200">
                <AnimatePresence mode="wait" initial={false}>
                  <m.div
                    key={`${scene}-${i}`}
                    className="flex flex-col items-center"
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -6 }}
                    transition={{ ...swap, delay: reduce ? 0 : 0.05 + i * 0.05 }}
                  >
                    <div className={`${mono} text-[6.5px] text-neutral-500`}>{k}</div>
                    <div className="heading-lg mt-[2px] text-[11px] leading-none">{v}</div>
                  </m.div>
                </AnimatePresence>
              </div>
            ))}
          </div>

          <m.div
            className="mt-[12px] flex h-[40px] items-center justify-center bg-neutral-950 heading-lg text-[13px] text-white"
            initial={false}
            animate={{ scale: pressed ? 0.985 : 1, opacity: pressed ? 0.85 : 1 }}
            transition={{ duration: 0.12 }}
          >
            Generate Run Plan
          </m.div>
        </div>

        {/* the plan it made */}
        <div className="border-t border-neutral-200 bg-[#fafafa] px-[16px] pb-[16px] pt-[14px]">
          <div className={`${mono} h-[11px] overflow-hidden text-[8.5px] text-neutral-600`}>
            <AnimatePresence mode="wait" initial={false}>
              <m.span key={fadeKey} className="inline-block" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} transition={swap}>
                {s.label} · 12 weeks · {totalMi} mi
              </m.span>
            </AnimatePresence>
          </div>
          <div className="mt-[14px] flex h-[94px] items-end gap-[4px]">
            {bars.map((mi, i) => (
              <m.div
                key={i}
                className="flex-1"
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
          <div className="mt-[5px] flex gap-[4px]">
            {bars.map((_, i) => (
              <div key={i} className={`${mono} flex-1 text-center text-[6.5px] tracking-normal text-neutral-500`}>
                W{i + 1}
              </div>
            ))}
          </div>
        </div>
      </div>
    </LazyMotion>
  );
}
