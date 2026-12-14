"use client";

import Link from "next/link";
import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

/**
 * Hero prompt pill — the agent, typing.
 * CONTRACT (other code depends on this): default export `PromptPill`, props { prompts?: string[]; className?: string }.
 *
 * Two renderers share one loop (usePromptLoop), so swapping between them is seamless:
 *  - RivePill: public/rive/prompt-pill.riv (source: rive/prompt-pill/scene.rml), lazy-loaded after idle.
 *    React writes the view model (`prompt`, `typed`, `phase`); the state machine draws every state:
 *    send colour, send pulse, caret blink, thinking dots, and the width spring when `prompt` changes.
 *  - FallbackPill: the CSS/state version. Shown on the server, until Rive has drawn, if Rive fails to
 *    load or throws, and always under prefers-reduced-motion.
 */
export const DEFAULT_PROMPTS = [
  "How did I sleep last night?",
  "Can I hit a 1:30 PR for my next half?",
  "Build me a Pfitz base building plan for the next 16 weeks.",
  "Why'd I get injured? Can you see anything that was off?",
  "Should tomorrow hurt?",
  "Debrief this morning's run.",
  "Am I overdoing it?",
  "Put a Higdon half on my calendar for April.",
  "Legs are cooked. Log it.",
  "Move my long run to Saturday.",
];

export const PROMPT_PILL_RIV = "/rive/prompt-pill.riv";

type Phase = "typing" | "ready" | "sending" | "thinking";

const TIMING = { perChar: 38, hold: 3200, send: 320, think: 1100 } as const;

/* Rive artboard geometry (keep in step with rive/prompt-pill/scene.rml). */
const ARTBOARD_W = 340;
const ARTBOARD_H = 42;
/** Everything in the pill that is not the prompt text: 9 + 22 + 10 + 3 (caret room) + 10 + 24 + 8. */
const PILL_CHROME_W = 86;
const SPRING = "cubic-bezier(0.34, 1.32, 0.64, 1)";

/* ---------------------------------------------------------------- shared loop */

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const getReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const getReducedMotionServer = () => false;

function useReducedMotion() {
  return useSyncExternalStore(subscribeReducedMotion, getReducedMotion, getReducedMotionServer);
}

type LoopState = { i: number; n: number; phase: Phase };

function usePromptLoop(prompts: string[], still: boolean) {
  const [state, setState] = useState<LoopState>({ i: 0, n: 0, phase: "typing" });
  const prompt = prompts[state.i % prompts.length] ?? "";

  useEffect(() => {
    if (still) return;
    const { i, n, phase } = state;
    let delay: number;
    let next: LoopState;
    if (phase === "typing") {
      if (n < prompt.length) {
        delay = TIMING.perChar;
        next = { i, n: n + 1, phase };
      } else {
        delay = 60;
        next = { i, n, phase: "ready" };
      }
    } else if (phase === "ready") {
      delay = TIMING.hold;
      next = { i, n, phase: "sending" };
    } else if (phase === "sending") {
      delay = TIMING.send;
      next = { i, n, phase: "thinking" };
    } else {
      delay = TIMING.think;
      next = { i: i + 1, n: 0, phase: "typing" };
    }
    const t = setTimeout(() => setState(next), delay);
    return () => clearTimeout(t);
  }, [state, prompt, still]);

  if (still) return { prompt, typed: prompt, phase: "ready" as Phase };
  return { prompt, typed: prompt.slice(0, state.n), phase: state.phase };
}

/* ---------------------------------------------------------------- measuring */

let measureCtx: CanvasRenderingContext2D | null = null;
/** Pill width for a prompt, matching the Rive layout (text + chrome). Falls back to a system face until ours loads. */
function measurePill(text: string, fontLoaded: boolean) {
  if (typeof document === "undefined") return 0;
  measureCtx ??= document.createElement("canvas").getContext("2d");
  if (!measureCtx) return 0;
  measureCtx.font = fontLoaded ? "400 14px 'ABC Walter Neue'" : "400 14px system-ui, sans-serif";
  return Math.ceil(measureCtx.measureText(text).width) + PILL_CHROME_W;
}

function subscribeFonts(cb: () => void) {
  document.fonts?.addEventListener?.("loadingdone", cb);
  void document.fonts?.load?.("400 14px 'ABC Walter Neue'").then(cb, () => {});
  return () => document.fonts?.removeEventListener?.("loadingdone", cb);
}
const getFontsReady = () => document.fonts?.check?.("400 14px 'ABC Walter Neue'") ?? true;

/* ---------------------------------------------------------------- Rive renderer */

type RivePillProps = {
  prompt: string;
  typed: string;
  phase: Phase;
  pixelRatio: number;
  onReady: () => void;
  onFail: () => void;
};

/**
 * Lazy so the ~750 kB runtime (plus its wasm) never touches first load.
 * Hooks come off the module object because the import is dynamic.
 */
const RivePill = lazy(async () => {
  // Fetch the file first: if it is missing, fail fast without pulling in the runtime at all.
  const res = await fetch(PROMPT_PILL_RIV);
  if (!res.ok) throw new Error(`${PROMPT_PILL_RIV}: HTTP ${res.status}`);
  const [buffer, rive] = await Promise.all([res.arrayBuffer(), import("@rive-app/react-canvas")]);
  const layout = new rive.Layout({ fit: rive.Fit.Contain, alignment: rive.Alignment.Center });

  function RivePillCanvas({ prompt, typed, phase, pixelRatio, onReady, onFail }: RivePillProps) {
    const { rive: instance, RiveComponent } = rive.useRive(
      {
        buffer,
        artboard: "PromptPill",
        stateMachines: "Pill",
        autoplay: true,
        autoBind: true,
        layout,
        onLoadError: () => onFail(),
      },
      { customDevicePixelRatio: pixelRatio, useDevicePixelRatio: true }
    );

    const vmi = instance?.viewModelInstance ?? null;
    const { setValue: setPrompt } = rive.useViewModelInstanceString("prompt", vmi);
    const { setValue: setTyped } = rive.useViewModelInstanceString("typed", vmi);
    const { setValue: setPhase } = rive.useViewModelInstanceEnum("phase", vmi);

    useEffect(() => {
      if (vmi) setPrompt(prompt);
    }, [vmi, prompt, setPrompt]);
    useEffect(() => {
      if (vmi) setTyped(typed);
    }, [vmi, typed, setTyped]);
    useEffect(() => {
      if (vmi) setPhase(phase);
    }, [vmi, phase, setPhase]);

    // The file loaded but has no view model: it cannot show our text, so bow out.
    useEffect(() => {
      if (instance && !instance.viewModelInstance) onFail();
    }, [instance, onFail]);

    // Reveal once the first state has drawn and any load-time layout spring (320ms) has settled.
    useEffect(() => {
      if (!vmi) return;
      const t = setTimeout(onReady, 380);
      return () => clearTimeout(t);
    }, [vmi, onReady]);

    return <RiveComponent aria-hidden className="h-full w-full" />;
  }

  return { default: RivePillCanvas };
});

class RiveBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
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

/* ---------------------------------------------------------------- CSS fallback */

function FallbackPill({ typed, phase }: { typed: string; phase: Phase }) {
  const dim = phase === "typing";
  return (
    <span className="inline-flex items-center gap-2.5 rounded-[20px] border border-white/20 bg-neutral-950/70 py-[7px] pl-2 pr-[7px] text-white backdrop-blur-sm">
      <span className="flex h-[22px] w-[22px] items-center justify-center rounded-md bg-white heading-lg text-[12px] text-neutral-900">V</span>
      <span className="block max-w-[246px] text-left text-[14px] leading-[18px] whitespace-normal md:max-w-none md:whitespace-nowrap">
        {phase === "thinking" ? (
          <span className="inline-flex h-[18px] items-center gap-2 align-top font-mono text-[11px] uppercase tracking-[0.08em] text-white/70">
            <span className="flex gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/60 animate-pulse [animation-delay:150ms]" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/30 animate-pulse [animation-delay:300ms]" />
            </span>
            Thinking
          </span>
        ) : (
          <>
            {typed}
            <span className="ml-px inline-block h-[15px] w-[2px] align-[-2px] bg-white animate-pulse" />
          </>
        )}
      </span>
      <span
        className={`flex h-6 w-6 items-center justify-center rounded-full heading-lg text-[12px] transition-[background-color,color,transform] duration-200 ${
          dim ? "bg-white/25 text-white" : "bg-white text-neutral-900"
        } ${phase === "sending" ? "scale-[0.86]" : ""}`}
      >
        ↑
      </span>
    </span>
  );
}

/* ---------------------------------------------------------------- the pill */

export default function PromptPill({
  prompts = DEFAULT_PROMPTS,
  className = "",
  rive = true,
}: {
  prompts?: string[];
  className?: string;
  /** Set false when public/rive/prompt-pill.riv is not shipped, so the fallback renders without a 404 fetch. */
  rive?: boolean;
}) {
  const list = prompts.length ? prompts : DEFAULT_PROMPTS;
  const reduced = useReducedMotion();
  const { prompt, typed, phase } = usePromptLoop(list, reduced);

  const linkRef = useRef<HTMLAnchorElement>(null);
  const [mountRive, setMountRive] = useState(false);
  const [riveReady, setRiveReady] = useState(false);
  const [riveFailed, setRiveFailed] = useState(false);
  const [pixelRatio, setPixelRatio] = useState(2);
  const fontsReady = useSyncExternalStore(subscribeFonts, getFontsReady, () => false);

  // Start Rive after the page settles, at a pixel ratio that stays crisp under CSS scale().
  useEffect(() => {
    if (reduced || !rive) return;
    let cancelled = false;
    const start = () => {
      if (cancelled) return;
      const el = linkRef.current;
      const cssScale = el && el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1;
      setPixelRatio(Math.min(4, Math.max(1, (window.devicePixelRatio || 1) * Math.max(1, cssScale))));
      setMountRive(true);
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const id = w.requestIdleCallback ? w.requestIdleCallback(start, { timeout: 1500 }) : window.setTimeout(start, 600);
    return () => {
      cancelled = true;
      if (!w.requestIdleCallback) clearTimeout(id);
    };
  }, [reduced, rive]);

  const handleReady = useCallback(() => setRiveReady(true), []);
  const handleFail = useCallback(() => setRiveFailed(true), []);

  const useRiveNow = rive && mountRive && !riveFailed && !reduced;
  const showRive = useRiveNow && riveReady;
  const pillW = showRive ? measurePill(prompt, fontsReady) : 0;

  return (
    <Link
      ref={linkRef}
      href={`/connect?prompt=${encodeURIComponent(prompt)}`}
      aria-label={`Ask the coach: ${prompt}`}
      className={`relative inline-flex h-10 items-center justify-center rounded-full align-middle ${className}`}
      style={showRive ? { width: pillW, transition: `width 320ms ${SPRING}` } : undefined}
    >
      {!showRive && <FallbackPill typed={typed} phase={phase} />}
      {useRiveNow && (
        <span
          aria-hidden
          className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-150 ${
            showRive ? "opacity-100" : "opacity-0"
          }`}
          style={{ width: ARTBOARD_W, height: ARTBOARD_H }}
        >
          <RiveBoundary onError={handleFail}>
            <Suspense fallback={null}>
              <RivePill prompt={prompt} typed={typed} phase={phase} pixelRatio={pixelRatio} onReady={handleReady} onFail={handleFail} />
            </Suspense>
          </RiveBoundary>
        </span>
      )}
    </Link>
  );
}
