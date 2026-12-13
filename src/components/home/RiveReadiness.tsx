"use client";

import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

/**
 * Readiness card, drawn by Rive: public/rive/readiness.riv (source: rive/readiness/scene.rml).
 * When scrolled into view: Sleep / HRV / RHR / Form count up from zero, the fitness line draws
 * left→right with fatigue following, and the green Go pill blinks once.
 * Fits the width of its parent at a fixed 379:275 aspect ratio (native 379×275).
 *
 * Static SVG fallback: server render, prefers-reduced-motion, or a .riv that fails to load or throws.
 */
export const READINESS_RIV = "/rive/readiness.riv";

const W = 379;
const H = 275;
const COUNT_MS = 900;
const STAGGER_MS = 90;

type Props = { sleep?: string; hrv?: string; rhr?: string; form?: string; className?: string };
type Field = "sleep" | "hrv" | "rhr" | "form";
const FIELDS: Field[] = ["sleep", "hrv", "rhr", "form"];

/* ------------------------------------------------------------ count-up formatting */

type Parsed = { prefix: string; value: number; decimals: number; suffix: string; negative: boolean; minus: string };

/** "8.4h" → 8.4 + "h"; "−13" → −13 (keeps the typographic minus). Non-numeric strings pass through. */
function parse(s: string): Parsed | null {
  const m = /^(\D*?)([−-])?(\d+(?:\.(\d+))?)(.*)$/.exec(s.trim());
  if (!m) return null;
  return { prefix: m[1], negative: !!m[2], minus: m[2] || "−", value: parseFloat(m[3]), decimals: m[4]?.length ?? 0, suffix: m[5] };
}
function format(p: Parsed, t: number) {
  const v = p.value * t;
  const shown = v.toFixed(p.decimals);
  const isZero = Number(shown) === 0;
  return `${p.prefix}${p.negative && !isZero ? p.minus : ""}${shown}${p.suffix}`;
}
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/* ------------------------------------------------------------ environment */

const noop = () => () => {};
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);
function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const useReducedMotion = () =>
  useSyncExternalStore(subscribeReducedMotion, () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => false);

/* ------------------------------------------------------------ static fallback */

const FITNESS = "0,80 21.5,78.5 44,76 64,75 84,73 106.5,72 129,70 149,69.5 169,67.5 191.5,65.5 211.5,64.5 231.5,62.5 254,60.5 274,59.5 296.5,57.5 319,55.5 338,54.5";
const FATIGUE = "0,82 21.5,75.5 43,80 64,70 85.5,74.5 106.5,63.5 126.5,71 148,60 169,66 191.5,53.5 212.5,61.5 234,49.5 255,58 276.5,46 297.5,54.5 319,39.5 338,50.5";

function StaticCard({ values }: { values: Record<Field, string> }) {
  const mono = { fontFamily: "var(--font-mono)" } as const;
  const big = { fontFamily: "var(--font-display)", fontWeight: 900 } as const;
  const cols: [Field, string, number][] = [
    ["sleep", "SLEEP", 20.5],
    ["hrv", "HRV", 135.5],
    ["rhr", "RHR", 226.5],
    ["form", "FORM", 312],
  ];
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="block h-full w-full"
      role="img"
      aria-label={`Today's readiness: sleep ${values.sleep}, HRV ${values.hrv}, resting heart rate ${values.rhr}, form ${values.form}. Go.`}
    >
      <rect x={0.5} y={0.5} width={378} height={274} fill="#fff" stroke="#e5e5e5" />
      <text x={20.5} y={29} fontSize={9} letterSpacing={0.9} fill="#737373" style={mono}>
        TODAY · READINESS
      </text>
      <rect x={319} y={17} width={39} height={18} fill="#f0fdf4" stroke="#bbf7d0" />
      <circle cx={327.5} cy={26} r={2.5} fill="#16a34a" />
      <text x={335} y={29} fontSize={8} letterSpacing={0.8} fill="#15803d" style={mono}>
        GO
      </text>
      {cols.map(([k, label, x]) => (
        <g key={k}>
          <text x={x} y={81} fontSize={27} letterSpacing={-0.4} fill="#0a0a0a" style={big}>
            {values[k]}
          </text>
          <text x={x} y={98.5} fontSize={8} letterSpacing={0.8} fill="#737373" style={mono}>
            {label}
          </text>
        </g>
      ))}
      <rect x={20.5} y={117.5} width={338} height={110} fill="#fafafa" />
      <g transform="translate(20.5 117.5)" fill="none" strokeLinejoin="round">
        <polyline points={FATIGUE} stroke="#a3a3a3" strokeWidth={1.5} />
        <polyline points={FITNESS} stroke="#0a0a0a" strokeWidth={2.25} />
      </g>
      <rect x={20.5} y={247.5} width={10} height={2} fill="#0a0a0a" />
      <text x={36} y={251.5} fontSize={8} letterSpacing={0.8} fill="#737373" style={mono}>
        FITNESS 55
      </text>
      <rect x={103.5} y={247.5} width={10} height={2} fill="#a3a3a3" />
      <text x={119} y={251.5} fontSize={8} letterSpacing={0.8} fill="#737373" style={mono}>
        FATIGUE 58
      </text>
    </svg>
  );
}

/* ------------------------------------------------------------ Rive */

type RiveCardProps = { values: Record<Field, string>; play: boolean; onReady: () => void; onFail: () => void };

const RiveCard = lazy(async () => {
  // Fetch the file first: if it is missing, fail fast without pulling in the runtime at all.
  const res = await fetch(READINESS_RIV);
  if (!res.ok) throw new Error(`${READINESS_RIV}: HTTP ${res.status}`);
  const [buffer, rive] = await Promise.all([res.arrayBuffer(), import("@rive-app/react-canvas")]);
  const layout = new rive.Layout({ fit: rive.Fit.Contain, alignment: rive.Alignment.Center });

  function RiveCardCanvas({ values, play, onReady, onFail }: RiveCardProps) {
    const { rive: instance, RiveComponent } = rive.useRive({
      buffer,
      artboard: "Readiness",
      stateMachines: "Card",
      autoplay: true,
      autoBind: true,
      layout,
      onLoadError: () => onFail(),
    });
    const vmi = instance?.viewModelInstance ?? null;
    const { setValue: setPlay } = rive.useViewModelInstanceBoolean("play", vmi);

    useEffect(() => {
      if (instance && !instance.viewModelInstance) onFail();
    }, [instance, onFail]);

    // Before play: zeros. On play: count up (host-driven, written straight into the view model).
    useEffect(() => {
      if (!vmi) return;
      const parsed = FIELDS.map((k) => [k, parse(values[k])] as const);
      const write = (t: (i: number) => number) =>
        parsed.forEach(([k, p], i) => {
          const prop = vmi.string(k);
          if (prop) prop.value = p ? format(p, t(i)) : values[k];
        });
      if (!play) {
        write(() => 0);
        onReady();
        return;
      }
      setPlay(true);
      const start = performance.now();
      let raf = 0;
      const tick = (now: number) => {
        const progress = (i: number) => easeOut(Math.min(1, Math.max(0, (now - start - i * STAGGER_MS) / COUNT_MS)));
        write(progress);
        if (now - start < COUNT_MS + STAGGER_MS * 3) raf = requestAnimationFrame(tick);
        else write(() => 1);
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }, [vmi, values, play, setPlay, onReady]);

    return <RiveComponent aria-hidden className="h-full w-full" />;
  }

  return { default: RiveCardCanvas };
});

class Boundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/* ------------------------------------------------------------ component */

export default function RiveReadiness({ sleep = "8.4h", hrv = "66", rhr = "51", form = "−13", className = "" }: Props) {
  const hydrated = useHydrated();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  // One object per distinct set of values, so the count-up effect only restarts when they change.
  const key = `${sleep}|${hrv}|${rhr}|${form}`;
  const [values, setValues] = useState(() => ({ key, v: { sleep, hrv, rhr, form } }));
  if (values.key !== key) setValues({ key, v: { sleep, hrv, rhr, form } });

  const riveable = hydrated && !reduced;

  useEffect(() => {
    const el = ref.current;
    if (!el || !riveable) return;
    const nearIO = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "300px" });
    const viewIO = new IntersectionObserver(([e]) => e.isIntersecting && setInView(true), { threshold: 0.4 });
    nearIO.observe(el);
    viewIO.observe(el);
    return () => {
      nearIO.disconnect();
      viewIO.disconnect();
    };
  }, [riveable]);

  useEffect(() => {
    if (!riveable || !inView || ready) return;
    const t = setTimeout(() => setFailed(true), 5000);
    return () => clearTimeout(t);
  }, [riveable, inView, ready]);

  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => setFailed(true), []);

  const useRiveNow = riveable && !failed;

  return (
    <div ref={ref} className={`relative w-full ${className}`} style={{ aspectRatio: `${W} / ${H}` }}>
      <div className={`absolute inset-0 transition-opacity duration-200 ${useRiveNow ? "opacity-0" : "opacity-100"}`}>
        <StaticCard values={values.v} />
      </div>
      {useRiveNow && near && (
        <div className={`absolute inset-0 transition-opacity duration-200 ${ready ? "opacity-100" : "opacity-0"}`}>
          <Boundary onError={onFail}>
            <Suspense fallback={null}>
              <RiveCard values={values.v} play={inView} onReady={onReady} onFail={onFail} />
            </Suspense>
          </Boundary>
        </div>
      )}
    </div>
  );
}
