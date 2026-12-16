"use client";

import Image from "next/image";
import {
  AnimatePresence,
  LazyMotion,
  domAnimation,
  m,
  useInView,
  useReducedMotion,
} from "framer-motion";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

/**
 * The Vertigo face, live. The watch body is a render (public/watch/body.webp, screen left blank) and the screen
 * is real HTML on the face's own 454×454 grid, positions and fonts taken from the Figma frame "Vertigo / fr965".
 * The chips (WatchPicker) and the face share state: switch a field on and its row types in, off and it slides out.
 * The face has room for five rows; switching on a sixth drops the oldest.
 */

export type FieldKey =
  | "today"
  | "tomorrow"
  | "weekly"
  | "load"
  | "rhr"
  | "hrv"
  | "race"
  | "vo2"
  | "sleep"
  | "battery";

export const FIELDS: { key: FieldKey; label: string }[] = [
  { key: "today", label: "Today's run" },
  { key: "tomorrow", label: "Tomorrow" },
  { key: "weekly", label: "Weekly miles vs plan" },
  { key: "load", label: "Training load" },
  { key: "hrv", label: "HRV" },
  { key: "rhr", label: "Resting HR" },
  { key: "race", label: "Race countdown" },
  { key: "vo2", label: "VO2 max trend" },
  { key: "sleep", label: "Sleep" },
  { key: "battery", label: "Body Battery" },
];

const ROW_TEXT: Record<FieldKey, [string, string]> = {
  today: ["TODAY", "6mi END"],
  tomorrow: ["TOMORROW", "6mi EZ"],
  weekly: ["WEEKLY MI.", "34.6/35"],
  load: ["LOAD", "21"],
  rhr: ["RHR", "51"],
  hrv: ["HRV", "66/BAL"],
  race: ["RACE", "38 DAYS"],
  vo2: ["VO2 MAX", "54 +1"],
  sleep: ["SLEEP", "7H 42"],
  battery: ["BODY BAT.", "78"],
};

const DEFAULT_ON: FieldKey[] = [
  "today",
  "tomorrow",
  "weekly",
  "load",
  "rhr",
  "hrv",
];
const MAX_ROWS = 5;

type Row = { id: string; parts: [string, string][] }; // one or two label/value pairs

/** Fields in display order → rows. Load and RHR share a row when both are on, like the Figma face. */
function toRows(on: FieldKey[]): Row[] {
  const order = FIELDS.map((f) => f.key).filter((k) => on.includes(k));
  const rows: Row[] = [];
  for (const k of order) {
    if (k === "rhr" && on.includes("load")) continue;
    if (k === "load" && on.includes("rhr"))
      rows.push({ id: "load+rhr", parts: [ROW_TEXT.load, ROW_TEXT.rhr] });
    else rows.push({ id: k, parts: [ROW_TEXT[k]] });
  }
  return rows;
}

/* ── shared state ── */

type Ctx = { on: FieldKey[]; toggle: (k: FieldKey) => void };
const WatchCtx = createContext<Ctx | null>(null);

export function WatchFieldsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [on, setOn] = useState<FieldKey[]>(DEFAULT_ON); // in the order they were switched on
  const toggle = useCallback((k: FieldKey) => {
    setOn((cur) => {
      if (cur.includes(k)) return cur.filter((x) => x !== k);
      const next = [...cur, k];
      while (toRows(next).length > MAX_ROWS) next.shift();
      return next;
    });
  }, []);
  const value = useMemo(() => ({ on, toggle }), [on, toggle]);
  return <WatchCtx.Provider value={value}>{children}</WatchCtx.Provider>;
}

export function useWatchFields() {
  const ctx = useContext(WatchCtx);
  if (!ctx) throw new Error("useWatchFields needs <WatchFieldsProvider>");
  return ctx;
}

/* ── clock ── */

const subscribeClock = (cb: () => void) => {
  const id = setInterval(cb, 1000);
  return () => clearInterval(id);
};
const minuteKey = () => Math.floor(Date.now() / 60000);
const SERVER_MINUTE = -1;

function useClock() {
  const key = useSyncExternalStore(
    subscribeClock,
    minuteKey,
    () => SERVER_MINUTE,
  );
  if (key === SERVER_MINUTE)
    return { time: "10:42", weekday: "WEDNESDAY", date: "OCT. 15" };
  const d = new Date(key * 60000);
  const h = d.getHours() % 12 || 12;
  return {
    time: `${h}:${String(d.getMinutes()).padStart(2, "0")}`,
    weekday: d.toLocaleDateString("en-US", { weekday: "long" }).toUpperCase(),
    date: `${d.toLocaleDateString("en-US", { month: "short" }).toUpperCase()}. ${d.getDate()}`,
  };
}

/* ── pieces ── */

const GREY = "#6f6f6f";
const mono: React.CSSProperties = {
  fontFamily: "var(--font-mono)",
  fontWeight: 500,
  fontSize: 28,
  lineHeight: "37px",
  color: GREY,
  whiteSpace: "pre",
};
const ROW_TOP = 214;
const ROW_STEP = 24.25;

/** Types its text in, one character at a time, the first time it mounts. */
function Typed({
  text,
  delay = 0,
  instant,
}: {
  text: string;
  delay?: number;
  instant: boolean;
}) {
  const [n, setN] = useState(instant ? text.length : 0);
  useEffect(() => {
    if (instant || n >= text.length) return;
    const t = setTimeout(() => setN((x) => x + 1), n === 0 ? delay : 28);
    return () => clearTimeout(t);
  }, [n, text, delay, instant]);
  return <>{text.slice(0, n)}</>;
}

function Arc({ a1, a2, color }: { a1: number; a2: number; color: string }) {
  const r = 214,
    c = 227,
    rad = (a: number) => (a * Math.PI) / 180;
  const p = (a: number) =>
    `${(c + r * Math.cos(rad(a))).toFixed(2)} ${(c + r * Math.sin(rad(a))).toFixed(2)}`;
  return (
    <path
      d={`M ${p(a1)} A ${r} ${r} 0 0 1 ${p(a2)}`}
      stroke={color}
      strokeWidth={6}
      fill="none"
    />
  );
}
const SEGMENTS: [number, number][] = [
  [-126, -114],
  [-111, -99],
  [-96, -84],
  [-81, -69],
  [-66, -54],
];

/* ── the watch ── */

// Where the 454px screen sits inside body.webp (969×1346), from the facemaker mockup geometry.
const SCREEN = { left: 13.395, top: 23.536, size: 74.964 };

export function LiveWatch({ className = "" }: { className?: string }) {
  const { on } = useWatchFields();
  const reduce = useReducedMotion() ?? false;
  const clock = useClock();
  const root = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const seen = useInView(root, { once: true, amount: 0.4 });
  const [scale, setScale] = useState(0.75);
  const rows = toRows(on);
  const [booted, setBooted] = useState(false); // rows present at first reveal type in together; later ones on their own

  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / 454));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || booted) return;
    const t = setTimeout(() => setBooted(true), 1600);
    return () => clearTimeout(t);
  }, [seen, booted]);

  const live = seen || reduce;
  const doneVisible = live && on.includes("today");

  return (
    <LazyMotion features={domAnimation}>
      <div ref={root} className={`relative aspect-[969/1346] ${className}`}>
        <Image
          src="/watch/body.webp"
          alt=""
          fill
          sizes="(min-width: 1024px) 460px, 320px"
          className="object-contain"
          priority={false}
        />
        <div
          ref={screen}
          className="absolute overflow-hidden rounded-full bg-black"
          style={{
            left: `${SCREEN.left}%`,
            top: `${SCREEN.top}%`,
            width: `${SCREEN.size}%`,
            aspectRatio: "1",
          }}
          role="img"
          aria-label={`Vertigo watch face showing ${rows.map((r) => r.parts.map((p) => p.join(" ")).join(", ")).join("; ")}`}
        >
          <div
            className="absolute left-0 top-0 h-[454px] w-[454px] origin-top-left"
            style={{ transform: `scale(${scale})` }}
            aria-hidden
          >
            {/* battery arc: segments light up on reveal */}
            <svg className="absolute inset-0" width={454} height={454}>
              {SEGMENTS.map(([a, b], i) => (
                <m.g
                  key={i}
                  initial={false}
                  animate={{ opacity: live ? 1 : 0.25 }}
                  transition={{
                    duration: 0.2,
                    delay: reduce ? 0 : 0.2 + i * 0.12,
                  }}
                >
                  <Arc a1={a} a2={b} color={i < 4 ? GREY : "#242424"} />
                </m.g>
              ))}
            </svg>

            <div
              className="absolute left-0 w-[454px] text-center"
              style={{ ...mono, top: 47 }}
            >
              {clock.weekday}
            </div>
            <div
              className="absolute left-0 w-[454px] text-center"
              style={{ ...mono, top: 72 }}
            >
              {clock.date}
            </div>
            <div
              className="absolute left-[47px] w-[361px] text-center"
              style={{
                top: 73,
                fontFamily: "var(--font-display)",
                fontWeight: 900,
                fontSize: 137,
                lineHeight: "176px",
                letterSpacing: "-0.04em",
                color: GREY,
              }}
            >
              {clock.time.split(":")[0]}
              {/* colon blinks on/off once a second, like a digital clock */}
              <span className="[animation:vg-colon_1s_linear_infinite] motion-reduce:[animation:none]">:</span>
              {clock.time.split(":")[1]}
            </div>

            {/* rows */}
            <AnimatePresence initial={false}>
              {rows.map((row, i) => (
                <m.div
                  key={row.id}
                  className="absolute left-[47px] w-[356px]"
                  initial={reduce ? false : { opacity: 0, x: -10 }}
                  animate={{
                    opacity: live ? 1 : 0,
                    x: 0,
                    top: ROW_TOP + i * ROW_STEP,
                  }}
                  exit={
                    reduce
                      ? { opacity: 0 }
                      : { opacity: 0, x: 14, transition: { duration: 0.22 } }
                  }
                  transition={{
                    duration: 0.35,
                    ease: [0.2, 0.8, 0.2, 1],
                    top: { type: "spring", stiffness: 260, damping: 30 },
                  }}
                  style={{ top: ROW_TOP + i * ROW_STEP, height: 37 }}
                >
                  {row.parts.length === 2 ? (
                    <>
                      <span className="absolute left-0" style={mono}>
                        {live && (
                          <Typed
                            text={row.parts[0][0]}
                            instant={reduce}
                            delay={booted ? 0 : i * 140}
                          />
                        )}
                      </span>
                      <span className="absolute right-[223px]" style={mono}>
                        {live && (
                          <Typed
                            text={row.parts[0][1]}
                            instant={reduce}
                            delay={(booted ? 0 : i * 140) + 120}
                          />
                        )}
                      </span>
                      <span className="absolute left-[242px]" style={mono}>
                        {live && (
                          <Typed
                            text={row.parts[1][0]}
                            instant={reduce}
                            delay={(booted ? 0 : i * 140) + 60}
                          />
                        )}
                      </span>
                      <span className="absolute right-0" style={mono}>
                        {live && (
                          <Typed
                            text={row.parts[1][1]}
                            instant={reduce}
                            delay={(booted ? 0 : i * 140) + 180}
                          />
                        )}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="absolute left-0" style={mono}>
                        {live && (
                          <Typed
                            text={row.parts[0][0]}
                            instant={reduce}
                            delay={booted ? 0 : i * 140}
                          />
                        )}
                      </span>
                      {row.id === "today" && (
                        <m.span
                          className="absolute left-[101px]"
                          style={{ ...mono, color: "#f09360" }}
                          initial={false}
                          animate={{
                            opacity: doneVisible ? 1 : 0,
                            scale: doneVisible ? 1 : 1.8,
                          }}
                          transition={{
                            duration: 0.3,
                            delay: reduce ? 0 : booted ? 0.3 : 1.9,
                            ease: [0.34, 1.5, 0.64, 1],
                          }}
                        >
                          ×
                        </m.span>
                      )}
                      <span className="absolute right-0" style={mono}>
                        {live && (
                          <Typed
                            text={row.parts[0][1]}
                            instant={reduce}
                            delay={(booted ? 0 : i * 140) + 160}
                          />
                        )}
                      </span>
                    </>
                  )}
                </m.div>
              ))}
            </AnimatePresence>

            <Image
              src="/watch/illus.webp"
              alt=""
              width={281}
              height={84}
              className="absolute max-w-none"
              style={{ left: 80.19, top: 328.57, width: 281.17, height: 84.04 }}
            />
            <div
              className="absolute left-[249px] w-[58px] text-center"
              style={{ ...mono, top: 398 }}
            >
              71º
            </div>
          </div>
          {/* glass */}
          <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(120%_60%_at_50%_0%,rgba(255,255,255,0.08),transparent_60%)]" />
        </div>
      </div>
    </LazyMotion>
  );
}
