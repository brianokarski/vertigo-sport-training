"use client";

import { useEffect, useMemo, useState } from "react";

/**
 * The Vertigo mark, raw: a 5×5 pixel grid driven by tiny frame tracks.
 *  typing   → the V
 *  ready    → anime eyes; a different expression for each prompt (blink, glance, wink, happy, surprised, sleepy)
 *  sending  → every pixel fires
 *  thinking → one of seven loops, rotating per prompt (ring chase, scan, rain, spiral, ripple, sparkle, meter)
 * Reduced motion: the V, still.
 */
export type MarkPhase = "typing" | "ready" | "sending" | "thinking";

type Frame = number[]; // 25 opacities, row-major
type Track = { f: Frame; ms: number }[];

const BASE = 0.12;
const LV: Record<string, number> = { "#": 1, o: 0.6, "-": 0.32, ".": BASE };
const rows = (...r: string[]): Frame => r.join("").split("").map((ch) => LV[ch] ?? BASE);
const at = (r: number, c: number) => r * 5 + c;
const blank = (): Frame => Array(25).fill(BASE);

/* ── stills ── */
const V = rows("#...#", "#...#", ".#.#.", ".#.#.", "..#..");
const FULL = Array(25).fill(1);
const OPEN = rows(".....", "#..#.", "##.##", "##.##", ".....");
const LOOK = rows(".....", ".#..#", "##.##", "##.##", ".....");
const HALF = rows(".....", ".....", "--.--", "##.##", ".....");
const SHUT = rows(".....", ".....", ".....", "##.##", ".....");
const WINK = rows(".....", "#....", "##.--", "##.##", ".....");
const WINKED = rows(".....", "#....", "##...", "##.##", ".....");
const HAPPY = rows(".....", ".#.#.", "#.#.#", ".....", ".....");
const WIDE = rows("#..#.", "##.##", "##.##", "##.##", ".....");
const SLEEPY = rows(".....", ".....", "-----", "##.##", ".....");

const blink: Track = [
  { f: HALF, ms: 45 },
  { f: SHUT, ms: 85 },
  { f: HALF, ms: 45 },
];
const lead: Track = [{ f: V, ms: 360 }];

/* ── ready: one expression per prompt (last frame holds) ── */
const EXPRESSIONS: Track[] = [
  [...lead, { f: OPEN, ms: 900 }, ...blink, { f: OPEN, ms: 650 }, ...blink, { f: OPEN, ms: 110 }, ...blink, { f: OPEN, ms: 1 }],
  [...lead, { f: OPEN, ms: 650 }, { f: LOOK, ms: 520 }, { f: OPEN, ms: 520 }, { f: LOOK, ms: 300 }, ...blink, { f: OPEN, ms: 1 }],
  [...lead, { f: OPEN, ms: 800 }, { f: WINK, ms: 40 }, { f: WINKED, ms: 420 }, { f: WINK, ms: 40 }, { f: OPEN, ms: 650 }, ...blink, { f: OPEN, ms: 1 }],
  [...lead, { f: OPEN, ms: 700 }, ...blink, { f: HAPPY, ms: 950 }, ...blink, { f: OPEN, ms: 1 }],
  [...lead, { f: OPEN, ms: 750 }, ...blink, { f: WIDE, ms: 700 }, { f: OPEN, ms: 300 }, ...blink, { f: OPEN, ms: 1 }],
  [...lead, { f: SLEEPY, ms: 650 }, { f: SHUT, ms: 420 }, { f: SLEEPY, ms: 320 }, { f: SHUT, ms: 260 }, { f: HALF, ms: 50 }, { f: WIDE, ms: 260 }, { f: OPEN, ms: 1 }],
];

/* ── thinking: generated loops ── */
const OUTER = [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [4, 3], [4, 2], [4, 1], [4, 0], [3, 0], [2, 0], [1, 0]];
const INNER = [[1, 3], [1, 2], [1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [2, 3]];
const SPIRAL = [...OUTER, [1, 1], [1, 2], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [2, 1], [2, 2]];
const tail = (d: number) => (d === 0 ? 1 : d === 1 ? 0.6 : d === 2 ? 0.32 : BASE);
const hash = (a: number, b: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function ring(): Track {
  return Array.from({ length: 16 }, (_, t) => {
    const f = blank();
    OUTER.forEach(([r, c], i) => (f[at(r, c)] = tail((t - i + 16) % 16)));
    const h = Math.floor(t / 2) % 8;
    INNER.forEach(([r, c], j) => (f[at(r, c)] = (h - j + 8) % 8 === 0 ? 1 : (h - j + 8) % 8 === 1 ? 0.45 : BASE));
    f[at(2, 2)] = t % 4 < 2 ? 1 : 0.3;
    return { f, ms: 85 };
  });
}

function scan(): Track {
  const path = [0, 1, 2, 3, 4, 3, 2, 1];
  return path.map((row, t) => {
    const prev = path[(t + path.length - 1) % path.length];
    const f = blank();
    for (let c = 0; c < 5; c++) {
      f[at(prev, c)] = 0.4;
      f[at(row, c)] = 1;
    }
    return { f, ms: 105 };
  });
}

function rain(): Track {
  const off = [0, 4, 2, 6, 1];
  return Array.from({ length: 14 }, (_, t) => {
    const f = blank();
    off.forEach((o, c) => {
      const head = ((t + o) % 7) - 1;
      for (let k = 0; k < 3; k++) {
        const r = head - k;
        if (r >= 0 && r < 5) f[at(r, c)] = [1, 0.5, 0.25][k];
      }
    });
    return { f, ms: 80 };
  });
}

function spiral(): Track {
  const fill = Array.from({ length: 26 }, (_, k) => {
    const f = blank();
    SPIRAL.forEach(([r, c], i) => (f[at(r, c)] = i < k ? (i === k - 1 ? 1 : 0.75) : BASE));
    return { f, ms: 26 };
  });
  const empty = Array.from({ length: 25 }, (_, k) => {
    const f = blank();
    SPIRAL.forEach(([r, c], i) => (f[at(r, c)] = i > k ? 0.75 : BASE));
    return { f, ms: 26 };
  });
  return [...fill, { f: FULL, ms: 160 }, ...empty, { f: blank(), ms: 120 }];
}

function ripple(): Track {
  return Array.from({ length: 5 }, (_, t) => {
    const f = blank();
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 5; c++) {
        const d = Math.max(Math.abs(r - 2), Math.abs(c - 2));
        f[at(r, c)] = d === t ? 1 : d === t - 1 ? 0.4 : BASE;
      }
    return { f, ms: 135 };
  });
}

function sparkle(): Track {
  let last = blank();
  return Array.from({ length: 18 }, (_, t) => {
    const f = blank().map((_, i) => (hash(i, t) < 0.2 ? 1 : last[i] === 1 ? 0.4 : BASE));
    last = f;
    return { f, ms: 75 };
  });
}

function meter(): Track {
  return Array.from({ length: 16 }, (_, t) => {
    const f = blank();
    for (let c = 0; c < 5; c++) {
      const h = 1 + Math.round(((Math.sin(t * 0.8 + c * 1.35) + 1) / 2) * 4);
      for (let r = 5 - h; r < 5; r++) f[at(r, c)] = r === 5 - h ? 1 : 0.6;
    }
    return { f, ms: 80 };
  });
}

const THINKING: Track[] = [ring(), scan(), rain(), spiral(), ripple(), sparkle(), meter()];

/* ── player ── */
function useTrack(track: Track, loop: boolean, key: string) {
  const [state, setState] = useState({ key, i: 0 });
  const i = state.key === key ? state.i : 0; // new track → start at frame 0
  useEffect(() => {
    if (track.length < 2 || (!loop && i >= track.length - 1)) return;
    const t = setTimeout(() => setState({ key, i: (i + 1) % track.length }), track[i].ms);
    return () => clearTimeout(t);
  }, [track, loop, key, i]);
  return track[Math.min(i, track.length - 1)].f;
}

export default function PixelMark({
  phase = "typing",
  variant = 0,
  still = false,
  className = "",
}: {
  phase?: MarkPhase;
  variant?: number;
  still?: boolean;
  className?: string;
}) {
  const track = useMemo<Track>(() => {
    if (still || phase === "typing") return [{ f: V, ms: 1 }];
    if (phase === "sending") return [{ f: FULL, ms: 1 }];
    if (phase === "ready") return EXPRESSIONS[variant % EXPRESSIONS.length];
    return THINKING[variant % THINKING.length];
  }, [phase, variant, still]);
  const frame = useTrack(track, phase === "thinking", `${phase}-${variant}-${still}`);

  return (
    <span aria-hidden className={`grid h-[23px] w-[23px] shrink-0 grid-cols-5 content-center justify-center gap-[2px] ${className}`}>
      {frame.map((o, i) => (
        <span key={i} className="h-[3px] w-[3px] bg-current" style={{ opacity: o, transition: "opacity 70ms linear" }} />
      ))}
    </span>
  );
}
