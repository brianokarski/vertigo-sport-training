"use client";

import { useEffect, useMemo, useState } from "react";

/**
 * The Vertigo mark, raw: a round 9×9 LED display (corners lopped off) driven by tiny frame tracks.
 *  typing   → a little runner, mid-stride
 *  ready    → a V (a different pixel cut each prompt), then an anime face (blink, glance, wink, happy, surprised, sleepy)
 *  sending  → a lit circle
 *  thinking → one of seven loops, rotating per prompt (ring chase, scan, rain, spiral, ripple, sparkle, meter)
 * Never lights the whole display. Reduced motion: the V, still.
 */
export type MarkPhase = "typing" | "ready" | "sending" | "thinking";

export type Frame = number[]; // N*N opacities, row-major
type Track = { f: Frame; ms: number }[];

const N = 9;
const C = (N - 1) / 2;
const BASE = 0.1;
const dist = (i: number) => Math.hypot(Math.floor(i / N) - C, (i % N) - C);
/** LEDs that exist: a circle. Rows run 5, 7, 9, 9, 9, 9, 9, 7, 5 wide. */
const LIT = Array.from({ length: N * N }, (_, i) => dist(i) <= 4.5);

const LV: Record<string, number> = { "#": 1, o: 0.55, "-": 0.3, ".": BASE };
export const rows = (...r: string[]): Frame => {
  if (r.length !== N || r.some((x) => x.length !== N)) throw new Error("PixelMark frame must be 9×9");
  return r.join("").split("").map((ch) => LV[ch] ?? BASE);
};
const at = (r: number, c: number) => r * N + c;
const blank = (): Frame => Array(N * N).fill(BASE);
const _ = ".........";

/* ── the V, in six pixel cuts ── */
const BOLD = rows(_, ".##...##.", ".##...##.", "..##.##..", "..##.##..", "...###...", "...###...", "....#....", _);
const V_STYLES: Frame[] = [
  BOLD,
  rows(_, ".#.....#.", ".#.....#.", "..#...#..", "..#...#..", "...#.#...", "...#.#...", "....#....", _), // hairline
  rows(_, _, "###...###", ".#.....#.", "..#...#..", "..#...#..", "...#.#...", "....#....", _), // serif
  rows(_, "..##...#.", "..##..#..", "..##.#...", ".##.#....", ".###.....", ".##......", _, _), // italic
  BOLD.map((v, i) => (v === 1 && (Math.floor(i / N) + (i % N)) % 2 ? 0.4 : v)), // stencil
  rows(_, ".##...##.", "-##-.-##-", ".-##-##-.", "..-###-..", "...-#-...", _, _, _), // soft
];
const V = BOLD;
/** A lit circle: the most the display ever shows at once. */
const DISC = blank().map((_v, i) => (dist(i) <= 3.2 ? 1 : BASE));

/* ── runner, facing right: stride → pass → stride → pass ── */
// exit-sign figure: 2px torso leaning into it, head out front
const STRIDE = rows(".....##..", ".....##..", "...####..", "..#.##.#.", "...##....", "#..###...", ".##...#..", "......#..", "......#..");
const PASS = rows(".....##..", ".....##..", "....##...", "...####..", "..###.#..", "...####..", "...#..#..", "...#.....", "...##....");
const KICK = rows(".....##..", ".....##..", "...####..", "..#.##.#.", "...##....", "...###...", "..#...#..", ".#....#..", "......##.");
const RUN: Track = [STRIDE, PASS, KICK, PASS].map((f) => ({ f, ms: 150 }));

/* ── faces. Eyes are 4 wide (cols 0–3 and 5–8) with a glint: the dark pixel top-left. ── */
const OPEN = rows(_, ".##...##.", "#.##.#.##", "####.####", "####.####", "####.####", ".##...##.", _, _);
const HALF = rows(_, _, _, "----.----", "####.####", "####.####", ".##...##.", _, _);
const SHUT = rows(_, _, _, _, _, "####.####", _, _, _);
const LOOK_L = rows(_, ".#...#...", "###.###..", "###.###..", "###.###..", "###.###..", ".#...#...", _, _);
const LOOK_R = rows(_, "...#...#.", "..###.###", "..###.###", "..###.###", "..###.###", "...#...#.", _, _);
const WINK = rows(_, "......##.", "##...#.##", "..##.####", "##...####", ".....####", "......##.", _, _); // > o
const HAPPY = rows(_, _, _, ".##...##.", "#..#.#..#", _, "..#...#..", "...###...", _);
const SQUINT = rows(_, _, _, _, ".##...##.", "#..#.#..#", "..#...#..", "...###...", _);
const WIDE = rows(".##...##.", "####.####", "#.##.#.##", "####.####", "####.####", ".##...##.", _, "....#....", _);
const WIDE_O = rows(".##...##.", "####.####", "#.##.#.##", "####.####", "####.####", ".##...##.", "....#....", "...#.#...", "....#....");
const DOZE = rows(_, "....####.", "......#..", ".....#...", "....####.", _, "####.####", _, _);

const blink: Track = [
  { f: HALF, ms: 50 },
  { f: SHUT, ms: 90 },
  { f: HALF, ms: 50 },
];

/* ── ready: one expression per prompt (last frame holds) ── */
const EXPRESSION_TRACKS: Track[] = [
  // blink, blink-blink
  [{ f: OPEN, ms: 900 }, ...blink, { f: OPEN, ms: 700 }, ...blink, { f: OPEN, ms: 110 }, ...blink, { f: OPEN, ms: 1 }],
  // glance around
  [{ f: OPEN, ms: 600 }, { f: LOOK_R, ms: 560 }, { f: OPEN, ms: 240 }, { f: LOOK_L, ms: 560 }, { f: OPEN, ms: 400 }, ...blink, { f: OPEN, ms: 1 }],
  // wink
  [{ f: OPEN, ms: 800 }, { f: WINK, ms: 650 }, { f: OPEN, ms: 700 }, ...blink, { f: OPEN, ms: 1 }],
  // happy
  [{ f: OPEN, ms: 700 }, ...blink, { f: HAPPY, ms: 500 }, { f: SQUINT, ms: 110 }, { f: HAPPY, ms: 700 }, ...blink, { f: OPEN, ms: 1 }],
  // surprised
  [{ f: OPEN, ms: 700 }, ...blink, { f: WIDE, ms: 120 }, { f: WIDE_O, ms: 800 }, { f: OPEN, ms: 400 }, ...blink, { f: OPEN, ms: 1 }],
  // sleepy, dozes off, snaps awake
  [{ f: HALF, ms: 650 }, { f: OPEN, ms: 200 }, { f: HALF, ms: 400 }, { f: SHUT, ms: 300 }, { f: DOZE, ms: 600 }, { f: SHUT, ms: 200 }, { f: WIDE, ms: 300 }, { f: OPEN, ms: 1 }],
];
const EXPRESSIONS: Track[] = EXPRESSION_TRACKS.map((t, i) => [{ f: V_STYLES[i % V_STYLES.length], ms: 480 }, ...t]);

/* ── thinking: generated loops, all shaped to the round display ── */
const angle = (i: number) => Math.atan2(Math.floor(i / N) - C, (i % N) - C);
/** Concentric rings of LEDs, outermost first, each ordered clockwise from 12 o'clock. */
const BANDS: number[][] = [4, 3, 2, 1].map((k) =>
  [...Array(N * N).keys()]
    .filter((i) => LIT[i] && dist(i) > k - 0.5 && dist(i) <= (k === 4 ? 4.5 : k + 0.5))
    .sort((a, b) => ((angle(a) + Math.PI * 2.5) % (Math.PI * 2)) - ((angle(b) + Math.PI * 2.5) % (Math.PI * 2)))
);
const CENTRE = at(C, C);
const SPIRAL = [...BANDS.flat(), CENTRE];
const TAIL = [1, 0.7, 0.45, 0.25];
const tail = (d: number) => TAIL[d] ?? BASE;
const COLS = [...Array(N).keys()].map((c) => {
  const lit = [...Array(N).keys()].filter((r) => LIT[at(r, c)]);
  return { top: lit[0], bottom: lit[lit.length - 1] };
});
const hash = (a: number, b: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function ring(): Track {
  const T = 32;
  return Array.from({ length: T }, (_, t) => {
    const f = blank();
    BANDS.forEach((cells, k) => {
      const L = cells.length;
      const dir = k % 2 ? -1 : 1; // alternate rings run opposite ways
      const head = Math.floor((t / T) * L) % L;
      cells.forEach((i, j) => (f[i] = tail((dir * (head - j) + L * 4) % L)));
    });
    f[CENTRE] = t % 8 < 4 ? 1 : 0.3;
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
  const path = [...SPIRAL, ...SPIRAL.slice(0, -1).reverse()];
  const L = path.length, len = 9, out: Track = [];
  for (let k = 0; k < L; k += 2) {
    const f = blank();
    for (let d = len - 1; d >= 0; d--) f[path[(k - d + L) % L]] = d === 0 ? 1 : Math.max(0.18, 0.8 - d * 0.08);
    out.push({ f, ms: 34 });
  }
  return out;
}

function ripple(): Track {
  return Array.from({ length: 7 }, (_, t) => {
    const f = blank();
    for (let i = 0; i < N * N; i++) {
      const d = Math.round(dist(i));
      f[i] = d === t ? 1 : d === t - 1 ? 0.45 : d === t - 2 ? 0.22 : BASE;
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
    COLS.forEach(({ top, bottom }, c) => {
      const span = bottom - top + 1;
      const h = 1 + Math.round(((Math.sin(t * 0.55 + c * 0.9) + Math.sin(t * 0.31 + c * 2.1) + 2) / 4) * (span - 1));
      for (let r = bottom - h + 1; r <= bottom; r++) f[at(r, c)] = r === bottom - h + 1 ? 1 : 0.55;
    });
    return { f, ms: 65 };
  });
}

const THINKING: Track[] = [ring(), scan(), rain(), spiral(), ripple(), sparkle(), meter()];

/** Every track, for the design lab. */
export const PIXEL_TRACKS = { V_STYLES, RUN, EXPRESSIONS, THINKING, DISC, LIT };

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

export function PixelGrid({ frame, className = "" }: { frame: Frame; className?: string }) {
  return (
    <span aria-hidden className={`grid h-[26px] w-[26px] shrink-0 grid-cols-9 gap-px ${className}`}>
      {frame.map((o, i) => (
        <span key={i} className="h-[2px] w-[2px] bg-current" style={{ opacity: LIT[i] ? o : 0, transition: "opacity 60ms linear" }} />
      ))}
    </span>
  );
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
    if (still) return [{ f: V, ms: 1 }];
    if (phase === "typing") return RUN;
    if (phase === "sending") return [{ f: DISC, ms: 1 }];
    if (phase === "ready") return EXPRESSIONS[variant % EXPRESSIONS.length];
    return THINKING[variant % THINKING.length];
  }, [phase, variant, still]);
  const frame = useTrack(track, (phase === "thinking" || phase === "typing") && !still, `${phase}-${variant}-${still}`);
  return <PixelGrid frame={frame} className={className} />;
}
