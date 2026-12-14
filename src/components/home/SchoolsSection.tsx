"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

/* ── Plan UI cards shown in the showcase panel ───────────────────────── */

const mono = "font-mono uppercase tracking-[0.08em]";

function Card({ title, value, children }: { title: string; value: string; children: React.ReactNode }) {
  return (
    <div className="w-[300px] border border-neutral-200 bg-white p-[16px] text-neutral-900 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.45)]">
      <div className="flex items-baseline justify-between gap-2">
        <span className={`${mono} text-[8.5px] text-neutral-500`}>{title}</span>
        <span className="heading-lg text-[15px] leading-none">{value}</span>
      </div>
      {children}
    </div>
  );
}

function Session({ name, detail }: { name: string; detail: string }) {
  return (
    <div className="mt-[14px] border-t border-neutral-100 pt-[12px]">
      <div className="heading-lg text-[13px]">{name}</div>
      <div className={`${mono} mt-[5px] text-[8px] text-amber-700`}>{detail}</div>
    </div>
  );
}

function PfitzCard() {
  const zones: [string, string, number, number, boolean?][] = [
    ["Recovery", "70–76%", 0, 30],
    ["GA", "70–81%", 0, 55],
    ["Endurance", "74–84%", 15, 70],
    ["LT", "80–91%", 40, 100, true],
    ["VO2max", "94–98%", 80, 100],
  ];
  return (
    <Card title="% Max HR · 185" value="LT · 8mi">
      <div className="mt-[14px] flex flex-col gap-[8px]">
        {zones.map(([n, pct, a, b, on]) => (
          <div key={n} className="flex items-center gap-[8px]">
            <span className={`${mono} w-[62px] text-[8px] ${on ? "text-neutral-900" : "text-neutral-500"}`}>{n}</span>
            <span className="relative h-[6px] flex-1 bg-neutral-100">
              <span className={`absolute inset-y-0 ${on ? "bg-[#dc2626]" : "bg-neutral-900"}`} style={{ left: `${a}%`, width: `${b - a}%` }} />
            </span>
            <span className={`${mono} w-[42px] text-right text-[8px] ${on ? "text-neutral-900" : "text-neutral-400"}`}>{pct}</span>
          </div>
        ))}
      </div>
      <Session name="Lactate Threshold" detail="2mi warm · 4mi @ 80–91% · 2mi cool" />
    </Card>
  );
}

function DanielsCard() {
  const paces: [string, string, string][] = [
    ["E", "Easy", "8:14"],
    ["M", "Mara", "7:12"],
    ["T", "Thresh", "6:32"],
    ["I", "Int", "6:00"],
    ["R", "Rep", "5:40"],
  ];
  return (
    <Card title="VDOT · from a 20:30 5K" value="50">
      <div className="mt-[14px] grid grid-cols-5 gap-[4px]">
        {paces.map(([k, n, p]) => (
          <div key={k} className={`flex flex-col items-center border py-[9px] ${k === "T" ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-200"}`}>
            <span className="heading-lg text-[14px] leading-none">{k}</span>
            <span className="mt-[6px] text-[11px] font-medium leading-none">{p}</span>
            <span className={`${mono} mt-[5px] text-[6.5px] ${k === "T" ? "text-white/70" : "text-neutral-400"}`}>{n}</span>
          </div>
        ))}
      </div>
      <Session name="Q1 · Cruise intervals" detail="3 × 1mi @ 6:32/mi · 60s jog" />
    </Card>
  );
}

function HigdonCard() {
  const lr = [6, 7, 5, 9, 10, 7, 12, 13, 10, 15, 16, 12, 18, 14, 20, 12, 8, 26];
  const step = [2, 5, 8, 11, 13, 15, 16];
  return (
    <Card title="Long run · 18 weeks" value="20mi peak">
      <div className="mt-[14px] flex h-[84px] items-end gap-[3px]">
        {lr.map((v, i) => (
          <span
            key={i}
            className={`flex-1 ${i === lr.length - 1 ? "bg-[#dc2626]" : v === 20 ? "bg-neutral-900" : step.includes(i) ? "bg-neutral-300" : "bg-neutral-700"}`}
            style={{ height: `${(Math.min(v, 22) / 22) * 100}%` }}
          />
        ))}
      </div>
      <div className="mt-[7px] flex justify-between">
        <span className={`${mono} text-[7.5px] text-neutral-400`}>Step back every 3rd week</span>
        <span className={`${mono} text-[7.5px] text-[#dc2626]`}>Race</span>
      </div>
      <Session name="Sat · Long Run 18mi" detail="Conversational · 30–90s/mi slower than goal" />
    </Card>
  );
}

function EightyTwentyCard() {
  const week = [0, 1, 2, 1, 0, 2, 1];
  return (
    <Card title="Time in zone · this week" value="80 / 20">
      <div className="mt-[14px] flex h-[24px]">
        <span className="flex w-[80%] items-center bg-neutral-900 pl-[8px] text-[11px] font-medium text-white">80% easy</span>
        <span className="flex w-[20%] items-center justify-center bg-[#dc2626] text-[11px] font-medium text-white">20%</span>
      </div>
      <div className="mt-[14px] grid grid-cols-7 gap-[4px]">
        {week.map((k, i) => (
          <div key={i} className="flex flex-col items-center gap-[5px]">
            <span className={`h-[30px] w-full ${k === 0 ? "border border-neutral-200 bg-neutral-50" : k === 1 ? "bg-neutral-900" : "bg-[#dc2626]"}`} />
            <span className={`${mono} text-[7px] text-neutral-400`}>{"MTWTFSS"[i]}</span>
          </div>
        ))}
      </div>
      <Session name="Wed · Intervals" detail="5 × 4min @ 95–100% LTHR" />
    </Card>
  );
}

/* ── Icons (1.5px line, 20px) ─────────────────────────────────────────── */

const ico = "h-[20px] w-[20px] shrink-0";
const Icons = {
  heart: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={ico}>
      <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
      <path d="M5.5 12h3l1.5-2.5 2 5 1.5-2.5h5" />
    </svg>
  ),
  stopwatch: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={ico}>
      <circle cx="12" cy="13.5" r="7" />
      <path d="M12 13.5V9.5M10 3h4M18 7l1.5-1.5" />
    </svg>
  ),
  road: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={ico}>
      <path d="M8 21 10.5 3M16 21 13.5 3M12 7v2M12 12.5v2M12 18v2" />
    </svg>
  ),
  split: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={ico}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4v8l6.8 4.2" />
    </svg>
  ),
};

const SCHOOLS = [
  {
    name: "Pfitzinger",
    short: "Heart rate does the talking.",
    icon: Icons.heart,
    desc: "Heart rate does the talking. General aerobic, endurance and threshold runs in exact % of max HR, from the 5K to the 50-miler.",
    photo: "/2.jpg",
    Card: PfitzCard,
  },
  {
    name: "Daniels",
    short: "Your race times become five paces.",
    icon: Icons.stopwatch,
    desc: "Your race times become five paces. Easy, marathon, threshold, interval, rep. Two quality days a week, nothing wasted.",
    photo: "/4.jpg",
    Card: DanielsCard,
  },
  {
    name: "Hal Higdon",
    short: "The long run is the whole point.",
    icon: Icons.road,
    desc: "The long run is the whole point. It grows every week, steps back every third, and peaks at 20. Novice to Advanced.",
    photo: "/1.jpg",
    Card: HigdonCard,
  },
  {
    name: "80/20",
    short: "Mostly easy. Occasionally brutal.",
    icon: Icons.split,
    desc: "Mostly easy. Occasionally brutal. Eighty percent of the week below threshold, twenty percent well above it.",
    photo: "/3.jpg",
    Card: EightyTwentyCard,
  },
];

const ROTATE_MS = 5500;
const RESUME_MS = 14000;

export function SchoolsSection() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLElement>(null);
  const pausedUntil = useRef(0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || !visible) return;
    const t = setInterval(() => {
      if (Date.now() < pausedUntil.current) return;
      setActive((a) => (a + 1) % SCHOOLS.length);
    }, ROTATE_MS);
    return () => clearInterval(t);
  }, [reduce, visible]);

  const pick = useCallback((i: number) => {
    pausedUntil.current = Date.now() + RESUME_MS;
    setActive(i);
  }, []);

  const s = SCHOOLS[active];
  const fade = reduce ? { duration: 0 } : { duration: 0.45, ease: [0.2, 0.8, 0.2, 1] as const };

  return (
    <LazyMotion features={domAnimation}>
      <section ref={root} className="bg-white px-5 pb-[64px] pt-[56px] md:px-12 md:pb-[130px] md:pt-[140px]">
        <div className="mx-auto max-w-[1344px]">
          <span className="inline-flex border border-neutral-200 bg-neutral-50 px-[10px] py-[6px] font-mono text-[10px] uppercase tracking-[0.08em] text-neutral-600">
            The schools
          </span>
          <div className="mt-[16px] flex items-end justify-between gap-6 md:mt-[28px]">
            <h2 className="heading-xl text-[32px] !leading-[0.95] md:text-[64px]">
              Borrowed from
              <br />
              the greats.
            </h2>
            <Link
              href="/knowledge"
              className="group hidden shrink-0 items-center gap-[8px] border border-neutral-200 px-[18px] py-[12px] heading-lg text-[14px] transition-colors hover:border-neutral-900 hover:bg-neutral-900 hover:text-white md:inline-flex"
            >
              Explore <span className="transition-transform group-hover:translate-x-[3px]">→</span>
            </Link>
          </div>
          <p className="mt-[8px] text-[15px] leading-[22px] text-neutral-500 md:mt-[22px] md:text-[20px] md:leading-[28px]">Pick your poison.</p>

          <div className="mt-[22px] grid grid-cols-1 gap-[28px] md:mt-[64px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-[64px]">
            {/* list */}
            <div className="flex flex-col gap-[4px]">
              {SCHOOLS.map((x, i) => {
                const on = i === active;
                return (
                  <div key={x.name} className={`relative overflow-hidden transition-colors duration-300 ${on ? "bg-neutral-100" : "hover:bg-neutral-50"}`}>
                    <button
                      type="button"
                      onClick={() => pick(i)}
                      aria-expanded={on}
                      className="flex w-full items-center gap-[14px] px-[16px] py-[13px] text-left md:px-[22px] md:py-[20px]"
                    >
                      <span className={on ? "text-neutral-900" : "text-neutral-500"}>{x.icon}</span>
                      <span className={`heading-lg text-[18px] md:text-[22px] ${on ? "text-neutral-900" : "text-neutral-700"}`}>{x.name}</span>
                    </button>
                    <AnimatePresence initial={false}>
                      {on && (
                        <m.div
                          key="d"
                          className="overflow-hidden"
                          initial={reduce ? false : { height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={reduce ? undefined : { height: 0, opacity: 0 }}
                          transition={fade}
                        >
                          <p className="-mt-[4px] px-[16px] pb-[14px] pl-[50px] text-[15px] leading-[22px] text-neutral-600 md:px-[22px] md:pb-[22px] md:pl-[56px] md:text-[16px] md:leading-[25px]">
                            {/* phone: one line; the card under it does the rest */}
                            <span className="lg:hidden">{x.short}</span>
                            <span className="hidden lg:inline">{x.desc}</span>
                          </p>
                          {/* below lg the showcase lives right here, under its school */}
                          <div className="relative flex h-[236px] items-center justify-center overflow-hidden sm:h-[300px] lg:hidden">
                            <Image src={x.photo} alt="" fill sizes="100vw" className="object-cover" />
                            <div className="absolute inset-0 bg-black/15" />
                            <div className="relative origin-center scale-[.86] sm:scale-100">
                              <x.Card />
                            </div>
                          </div>
                        </m.div>
                      )}
                    </AnimatePresence>
                    {/* progress line while auto-rotating */}
                    {on && !reduce && (
                      <m.span
                        key={`p-${active}`}
                        className="absolute bottom-0 left-0 z-10 h-[2px] bg-neutral-900"
                        initial={{ width: "0%" }}
                        animate={{ width: visible ? "100%" : "0%" }}
                        transition={{ duration: ROTATE_MS / 1000, ease: "linear" }}
                      />
                    )}
                  </div>
                );
              })}
              <Link
                href="/knowledge"
                className="mt-[14px] inline-flex w-fit items-center gap-[8px] border border-neutral-200 px-[16px] py-[11px] heading-lg text-[14px] md:hidden"
              >
                Explore →
              </Link>
            </div>

            {/* showcase */}
            <div className="relative hidden h-[520px] overflow-hidden bg-neutral-100 lg:block">
              <AnimatePresence initial={false}>
                <m.div
                  key={s.photo}
                  className="absolute inset-0"
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduce ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.6 }}
                >
                  <Image src={s.photo} alt="" fill sizes="(min-width: 1024px) 640px, 100vw" className="object-cover" />
                  <div className="absolute inset-0 bg-black/15" />
                </m.div>
              </AnimatePresence>
              <div className="absolute inset-0 flex items-center justify-center">
                <AnimatePresence mode="wait" initial={false}>
                  <m.div
                    key={active}
                    className="origin-center scale-[1.3]"
                    initial={reduce ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -12 }}
                    transition={fade}
                  >
                    <s.Card />
                  </m.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>
    </LazyMotion>
  );
}
