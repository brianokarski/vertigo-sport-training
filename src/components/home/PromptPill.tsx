"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Hero prompt pill — the agent, typing.
 * CONTRACT (other code depends on this): default export `PromptPill`, props { prompts?: string[]; className?: string }.
 * This is the CSS/state fallback. The Rive version (public/rive/prompt-pill.riv) may replace the internals,
 * but must keep this export, these props, and fall back to this behaviour if Rive fails or reduced motion is set.
 */
export const DEFAULT_PROMPTS = [
  "How did I sleep last night?",
  "Build me a Higdon half for April 25.",
  "Should tomorrow hurt?",
  "Debrief this morning's run.",
  "Move my long run to Saturday.",
  "Am I overdoing it?",
  "Legs are cooked. Log it.",
  "Is 1:59 realistic?",
];

type Phase = "typing" | "ready" | "thinking";

export default function PromptPill({ prompts = DEFAULT_PROMPTS, className = "" }: { prompts?: string[]; className?: string }) {
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing");
  const text = prompts[i % prompts.length];

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(text.length);
      setPhase("ready");
      return;
    }
    let t: ReturnType<typeof setTimeout>;
    if (phase === "typing") {
      if (n < text.length) t = setTimeout(() => setN(n + 1), 32);
      else t = setTimeout(() => setPhase("ready"), 50);
    } else if (phase === "ready") {
      t = setTimeout(() => setPhase("thinking"), 1500);
    } else {
      t = setTimeout(() => {
        setI(i + 1);
        setN(0);
        setPhase("typing");
      }, 900);
    }
    return () => clearTimeout(t);
  }, [phase, n, text, i]);

  return (
    <Link
      href={`/connect?prompt=${encodeURIComponent(text)}`}
      aria-label={`Ask the coach: ${text}`}
      className={`inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-neutral-950/70 py-[7px] pl-2 pr-[7px] text-white backdrop-blur-sm transition-[width] duration-300 ${className}`}
    >
      <span className="flex h-[22px] w-[22px] items-center justify-center rounded-md bg-white heading-lg text-[12px] text-neutral-900">V</span>
      <span className="flex items-center text-[14px] whitespace-nowrap">
        {phase === "thinking" ? (
          <span className="flex items-center gap-2 text-white/70">
            <span className="flex gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/60 animate-pulse [animation-delay:150ms]" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/30 animate-pulse [animation-delay:300ms]" />
            </span>
            Thinking
          </span>
        ) : (
          <>
            {text.slice(0, n)}
            <span className="ml-px inline-block h-4 w-[2px] bg-white animate-pulse" />
          </>
        )}
      </span>
      <span
        className={`flex h-6 w-6 items-center justify-center rounded-full heading-lg text-[12px] transition-colors ${
          phase === "typing" ? "bg-white/25 text-white" : "bg-white text-neutral-900"
        }`}
      >
        ↑
      </span>
    </Link>
  );
}
