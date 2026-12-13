"use client";

import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

/**
 * Weekly mileage bars, drawn by Rive: public/rive/mileage-bars.riv (source: rive/mileage-bars/scene.rml).
 * Bars grow from the baseline left→right, 40ms apart with a slight overshoot; the red race bar lands last.
 * Plays once when scrolled into view. Fits the width of its parent at a fixed 389:148 aspect ratio
 * (native size 389×148, the builder preview's chart).
 *
 * Static SVG fallback: server render, prefers-reduced-motion, a .riv that fails to load or throws,
 * and any plan that is not 12 weeks (the Rive file has 12 bars).
 */
export const MILEAGE_BARS_RIV = "/rive/mileage-bars.riv";

const DEFAULT_VALUES = [21, 25, 23, 28, 30, 27, 33, 37, 29, 41, 38, 26];
/** 1-based week numbers that are tune-up races. The last week is always race day. */
const DEFAULT_TUNE_UPS = [6, 9];

const W = 389;
const H = 148;
const BAR_W = 26;
const STEP = 33;
const BASE = 132;
const MAX_H = 130;
const COLORS = { training: [10, 10, 10], tuneUp: [163, 163, 163], race: [220, 38, 38] } as const;

type Props = {
  values?: number[];
  tuneUps?: number[];
  className?: string;
  /** Optional: drive the grow yourself (true grows, false resets). Omit to play once on scroll into view. */
  play?: boolean;
};

function kindOf(i: number, n: number, tuneUps: number[]) {
  if (i === n - 1) return "race" as const;
  return tuneUps.includes(i + 1) ? ("tuneUp" as const) : ("training" as const);
}
const rgb = (c: readonly number[]) => `rgb(${c[0]} ${c[1]} ${c[2]})`;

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

function StaticBars({ values, tuneUps }: { values: number[]; tuneUps: number[] }) {
  const n = values.length;
  const max = Math.max(1, ...values);
  const step = W / n;
  const barW = step * (BAR_W / STEP);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-full w-full" role="img" aria-label={`Weekly mileage: ${values.join(", ")}`}>
      {values.map((v, i) => {
        const h = (Math.max(0, v) / max) * MAX_H;
        return <rect key={i} x={i * step} y={BASE - h} width={barW} height={h} fill={rgb(COLORS[kindOf(i, n, tuneUps)])} />;
      })}
      {values.map((_, i) => (
        <text
          key={i}
          x={i * step + barW / 2}
          y={144.5}
          textAnchor="middle"
          fontSize={7}
          fill="#737373"
          style={{ fontFamily: "var(--font-mono)", textTransform: "uppercase" }}
        >
          W{i + 1}
        </text>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------ Rive */

type RiveBarsProps = { values: number[]; tuneUps: number[]; play: boolean; onReady: () => void; onFail: () => void };

const RiveBars = lazy(async () => {
  // Fetch the file first: if it is missing, fail fast without pulling in the runtime at all.
  const res = await fetch(MILEAGE_BARS_RIV);
  if (!res.ok) throw new Error(`${MILEAGE_BARS_RIV}: HTTP ${res.status}`);
  const [buffer, rive] = await Promise.all([res.arrayBuffer(), import("@rive-app/react-canvas")]);
  const layout = new rive.Layout({ fit: rive.Fit.Contain, alignment: rive.Alignment.Center });

  function RiveBarsCanvas({ values, tuneUps, play, onReady, onFail }: RiveBarsProps) {
    const { rive: instance, RiveComponent } = rive.useRive({
      buffer,
      artboard: "MileageBars",
      stateMachines: "Bars",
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

    useEffect(() => {
      if (!vmi) return;
      const max = Math.max(1, ...values);
      values.forEach((v, i) => {
        const h = vmi.number(`h${i + 1}`);
        if (h) h.value = Math.max(0, v) / max;
        const c = vmi.color(`c${i + 1}`);
        const [r, g, b] = COLORS[kindOf(i, values.length, tuneUps)];
        if (c) c.rgb(r, g, b);
      });
      onReady();
    }, [vmi, values, tuneUps, onReady]);

    useEffect(() => {
      if (vmi) setPlay(play);
    }, [vmi, play, setPlay]);

    return <RiveComponent aria-hidden className="h-full w-full" />;
  }

  return { default: RiveBarsCanvas };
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

export default function RiveMileageBars({ values = DEFAULT_VALUES, tuneUps = DEFAULT_TUNE_UPS, className = "", play }: Props) {
  const hydrated = useHydrated();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const riveable = hydrated && !reduced && values.length === 12;

  // Load when close, play when properly visible.
  useEffect(() => {
    const el = ref.current;
    if (!el || !riveable) return;
    const nearIO = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "300px" });
    const viewIO = new IntersectionObserver(([e]) => e.isIntersecting && setInView(true), { threshold: 0.35 });
    nearIO.observe(el);
    viewIO.observe(el);
    return () => {
      nearIO.disconnect();
      viewIO.disconnect();
    };
  }, [riveable]);

  // Visible but Rive still not drawn after a while: give up, show the static chart.
  useEffect(() => {
    if (!riveable || !inView || ready) return;
    const t = setTimeout(() => setFailed(true), 5000);
    return () => clearTimeout(t);
  }, [riveable, inView, ready]);

  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => setFailed(true), []);

  const useRiveNow = riveable && !failed;
  const showStatic = !useRiveNow;

  return (
    <div ref={ref} className={`relative w-full ${className}`} style={{ aspectRatio: `${W} / ${H}` }}>
      <div className={`absolute inset-0 transition-opacity duration-200 ${showStatic ? "opacity-100" : "opacity-0"}`}>
        <StaticBars values={values} tuneUps={tuneUps} />
      </div>
      {useRiveNow && near && (
        <div className={`absolute inset-0 transition-opacity duration-200 ${ready ? "opacity-100" : "opacity-0"}`}>
          <Boundary onError={onFail}>
            <Suspense fallback={null}>
              <RiveBars values={values} tuneUps={tuneUps} play={play ?? inView} onReady={onReady} onFail={onFail} />
            </Suspense>
          </Boundary>
        </div>
      )}
    </div>
  );
}
