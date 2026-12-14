"use client";

import { useEffect, useMemo, useState } from "react";

/**
 * The Vertigo mark, raw: a 9×9 pixel display driven by tiny frame tracks.
 *  typing   → the V
 *  ready    → an anime face; a different expression for each prompt (blink, glance, wink, happy, surprised, sleepy)
 *  sending  → every pixel fires
 *  thinking → one of seven loops, rotating per prompt (ring chase, scan, rain, spiral, ripple, sparkle, meter)
 * Reduced motion: the V, still.
 */
export type MarkPhase = "typing" | "ready" | "sending" | "thinking";

type Frame = number[]; // N*N opacities, row-major
type Track = { f: Frame; ms: number }[];

const N = 9;
const BASE = 0.1;
const LV: Record<string, number> = { "#": 1, o: 0.55, "-": 0.3, ".": BASE };
const rows = (...r: string[]): Frame => {
  if (r.length !== N || r.some((x) => x.length !== N)) throw new Error("PixelMark frame must be 9×9");
  return r.join("").split("").map((ch) => LV[ch] ?? BASE);
};
const at = (r: number, c: number) => r * N + c;
const blank = (): Frame => Array(N * N).fill(BASE);

/* ── stills. Eyes are 4 wide (cols 0–3 and 5–8) with a glint: the dark pixel top-left. ── */
const _ = ".........";
const V = rows("##.....##", "##.....##", ".##...##.", ".##...##.", "..##.##..", "..##.##..", "...###...", "...###...", "....#....");
const FULL = Array(N * N).fill(1);

const OPEN = rows(_, ".##...##.", "#.##.#.##", "####.####", "####.####", "####.####", ".##...##.", _, _);
const HALF = rows(_, _, _, "----.----", "####.####", "####.####", ".##...##.", _, _);
const SHUT = rows(_, _, _, _, _, "####.####", _, _, _);
// glance: narrower eyes slide left / right
const LOOK_L = rows(_, ".#...#...", "###.###..", "###.###..", "###.###..", "###.###..", ".#...#...", _, _);
const LOOK_R = rows(_, "...#...#.", "..###.###", "..###.###", "..###.###", "..###.###", "...#...#.", _, _);
// wink: > o
const WINK = rows(_, "......##.", "##...#.##", "..##.####", "##...####", ".....####", "......##.", _, _);
// happy ^^ with a smile
const HAPPY = rows(_, _, _, ".##...##.", "#..#.#..#", _, "..#...#..", "...###...", _);
const SQUINT = rows(_, _, _, _, ".##...##.", "#..#.#..#", "..#...#..", "...###...", _);
// surprised: big eyes, then a little o mouth
const WIDE = rows(".##...##.", "####.####", "#.##.#.##", "####.####", "####.####", ".##...##.", _, "....#....", _);
const WIDE_O = rows(".##...##.", "####.####", "#.##.#.##", "####.####", "####.####", ".##...##.", "....#....", "...#.#...", "....#....");
// sleepy: heavy lids, eyes shut, a little z
const DOZE = rows(".....####", ".......#.", "......#..", ".....####", _, "####.####", _, _, _);

const blink: Track = [
  { f: HALF, ms: 50 },
  { f: SHUT, ms: 90 },
  { f: HALF, ms: 50 },
];
const lead: Track = [{ f: V, ms: 320 }];

/* ── ready: one expression per prompt (last frame holds) ── */
const EXPRESSIONS: Track[] = [
  // blink, blink-blink
  [...lead, { f: OPEN, ms: 900 }, ...blink, { f: OPEN, ms: 700 }, ...blink, { f: OPEN, ms: 110 }, ...blink, { f: OPEN, ms: 1 }],
  // glance around
  [...lead, { f: OPEN, ms: 600 }, { f: LOOK_R, ms: 560 }, { f: OPEN, ms: 240 }, { f: LOOK_L, ms: 560 }, { f: OPEN, ms: 400 }, ...blink, { f: OPEN, ms: 1 }],
  // wink
  [...lead, { f: OPEN, ms: 800 }, { f: WINK, ms: 650 }, { f: OPEN, ms: 700 }, ...blink, { f: OPEN, ms: 1 }],
  // happy
  [...lead, { f: OPEN, ms: 700 }, ...blink, { f: HAPPY, ms: 500 }, { f: SQUINT, ms: 110 }, { f: HAPPY, ms: 700 }, ...blink, { f: OPEN, ms: 1 }],
  // surprised
  [...lead, { f: OPEN, ms: 700 }, ...blink, { f: WIDE, ms: 120 }, { f: WIDE_O, ms: 800 }, { f: OPEN, ms: 400 }, ...blink, { f: OPEN, ms: 1 }],
  // sleepy, dozes off, snaps awake
  [...lead, { f: HALF, ms: 650 }, { f: OPEN, ms: 200 }, { f: HALF, ms: 400 }, { f: SHUT, ms: 300 }, { f: DOZE, ms: 600 }, { f: SHUT, ms: 200 }, { f: WIDE, ms: 300 }, { f: OPEN, ms: 1 }],
];

/* ── thinking: generated loops ── */
const ringCells = (k: number): [number, number][] => {
  const a = k, b = N - 1 - k, out: [number, number][] = [];
  for (let c = a; c <= b; c++) out.push([a, c]);
  for (let r = a + 1; r <= b; r++) out.push([r, b]);
  for (let c = b - 1; c >= a; c--) out.push([b, c]);
  for (let r = b - 1; r > a; r--) out.push([r, a]);
  return out;
};
const RINGS = [0, 1, 2, 3].map(ringCells);
const SPIRAL = RINGS.flat().concat([[4, 4]]);
const TAIL = [1, 0.7, 0.45, 0.25];
const tail = (d: number) => TAIL[d] ?? BASE;
const hash = (a: number, b: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function ring(): Track {
  const T = 32;
  return Array.from({ length: T }, (_, t) => {
    const f = blank();
    RINGS.forEach((cells, k) => {
      const L = cells.length;
      const dir = k % 2 ? -1 : 1; // alternate rings run opposite ways
      const head = Math.floor((t / T) * L) % L;
      cells.forEach(([r, c], i) => (f[at(r, c)] = tail((dir * (head - i) + L * 4) % L)));
    });
    f[at(4, 4)] = t % 8 < 4 ? 1 : 0.3;
    return { f, ms: 55 };
  });
}

function scan(): Track {
  const path = [...Array(N).keys(), ...[...Array(N - 2).keys()].map((i) => N - 2 - i)];
  return path.map((_row, t) => {
    const f = blank();
    for (let d = 2; d >= 0; d--) {
      const rr = path[(t - d + path.length) % path.length];
      for (let c = 0; c < N; c++) f[at(rr, c)] = Math.max(f[at(rr, c)], tail(d));
    }
    return { f, ms: 60 };
  });
}

function rain(): Track {
  const off = [0, 6, 3, 9, 1, 7, 4, 10, 2];
  const P = 12;
  return Array.from({ length: P }, (_, t) => {
    const f = blank();
    off.forEach((o, c) => {
      const head = ((t + o) % P) - 1;
      for (let k = 0; k < 4; k++) {
        const r = head - k;
        if (r >= 0 && r < N) f[at(r, c)] = tail(k);
      }
    });
    return { f, ms: 60 };
  });
}

function spiral(): Track {
  const L = SPIRAL.length, step = 3, out: Track = [];
  for (let k = 0; k <= L; k += step) {
    const f = blank();
    SPIRAL.forEach(([r, c], i) => (f[at(r, c)] = i < k ? (i >= k - step ? 1 : 0.7) : BASE));
    out.push({ f, ms: 28 });
  }
  out.push({ f: FULL, ms: 140 });
  for (let k = 0; k <= L; k += step) {
    const f = blank();
    SPIRAL.forEach(([r, c], i) => (f[at(r, c)] = i >= k ? 0.7 : BASE));
    out.push({ f, ms: 28 });
  }
  out.push({ f: blank(), ms: 120 });
  return out;
}

function ripple(): Track {
  return Array.from({ length: 7 }, (_, t) => {
    const f = blank();
    for (let r = 0; r < N; r++)
      for (let c = 0; c < N; c++) {
        const d = Math.round(Math.hypot(r - 4, c - 4));
        f[at(r, c)] = d === t ? 1 : d === t - 1 ? 0.45 : d === t - 2 ? 0.22 : BASE;
      }
    return { f, ms: 95 };
  });
}

function sparkle(): Track {
  let last = blank();
  return Array.from({ length: 24 }, (_, t) => {
    const f = last.map((v, i) => (hash(i, t) < 0.12 ? 1 : v > BASE ? Math.max(BASE, v - 0.35) : BASE));
    last = f;
    return { f, ms: 60 };
  });
}

function meter(): Track {
  return Array.from({ length: 24 }, (_, t) => {
    const f = blank();
    for (let c = 0; c < N; c++) {
      const h = 1 + Math.round(((Math.sin(t * 0.55 + c * 0.9) + Math.sin(t * 0.31 + c * 2.1) + 2) / 4) * (N - 1));
      for (let r = N - h; r < N; r++) f[at(r, c)] = r === N - h ? 1 : 0.55;
    }
    return { f, ms: 65 };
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
    <span aria-hidden className={`grid h-[26px] w-[26px] shrink-0 grid-cols-9 gap-px ${className}`}>
      {frame.map((o, i) => (
        <span key={i} className="h-[2px] w-[2px] bg-current" style={{ opacity: o, transition: "opacity 60ms linear" }} />
      ))}
    </span>
  );
}
