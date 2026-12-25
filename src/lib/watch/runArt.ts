// "Run art" for the Vertigo watch face: the last run's GPS route, drawn in the Etched style of
// Vertigo Distortion (Random/vertigo-distortion/index.html), sized to the face's runArt box.
//
// CPU port of that tool's WebGL pipeline at watch size (a few hundred px wide):
//   route -> tapered wobbly brush stroke (mask) -> fbm domain warp -> gaussian "goo" blur
//   -> ragged threshold -> hollow outline (the Etched double line)
// Rendered 3x oversized, averaged down to 4 grey levels, run-length encoded and base64'd so the
// whole drawing fits the watch's ~8 KB background-data limit (typically 1-3 KB).
//
// Wire format: the drawing is cropped to its lines: `x`,`y` = crop offset inside the box, `cw`x`ch` = crop size.
// `b` = bytes, row-major over the crop, each byte = (level << 6) | (runLength - 1), level 0 = empty,
// 1..3 = 1/3, 2/3, full ink. Runs never cross a row end (so the watch draws each lit run as one rectangle).

export type RunArt = { id: string; w: number; h: number; x?: number; y?: number; cw?: number; ch?: number; b?: string };

export type EtchedParams = {
  brushSize: number; // stroke width, in box widths (Distortion: "doc units", 1 = canvas width)
  brushWobble: number;
  brushSwell: number;
  warp: number;
  warpFreq: number;
  goo: number;
  fat: number;
  rough: number;
  roughFreq: number;
  grit: number;
  outline: number;
};

// Distortion's "Etched" preset, heavier brush/outline and a bit rougher so the hollow line holds up at
// watch size and matches the weight of the face's hand-drawn line art.
export const ETCHED: EtchedParams = {
  brushSize: 0.028,
  brushWobble: 0.45,
  brushSwell: 0.6,
  warp: 0.011,
  warpFreq: 5,
  goo: 0.004,
  fat: 0.5,
  rough: 0.7,
  roughFreq: 40,
  grit: 0.35,
  outline: 0.0095,
};

export const RUN_ART_VERSION = 3; // bump when the look changes so watches re-download
const SS = 3; // oversampling
export const MAX_B64 = 6500; // leaves room for the rest of /api/watch under the watch's ~8 KB background limit

/* ------------------------------ noise (GLSL port) ------------------------------ */
const fract = (x: number) => x - Math.floor(x);
function hash12(x: number, y: number): number {
  let a = fract(x * 0.1031), b = fract(y * 0.1031), c = fract(x * 0.1031);
  const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
  a += d; b += d; c += d;
  return fract((a + b) * c);
}
function gn(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10), uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const g = (i: number, j: number, dx: number, dy: number) => {
    const an = hash12(i, j) * 6.2831853;
    return Math.cos(an) * dx + Math.sin(an) * dy;
  };
  const a = g(ix, iy, fx, fy), b = g(ix + 1, iy, fx - 1, fy), c = g(ix, iy + 1, fx, fy - 1), d = g(ix + 1, iy + 1, fx - 1, fy - 1);
  return ((a + (b - a) * ux) * (1 - uy) + (c + (d - c) * ux) * uy) * 1.4;
}
function fbm(x: number, y: number, oct: number): number {
  let s = 0, a = 0.5, n = 0;
  for (let i = 0; i < oct; i++) {
    s += a * gn(x, y); n += a;
    const nx = 1.6 * x - 1.2 * y + 17.3, ny = 1.2 * x + 1.6 * y + 9.1;
    x = nx; y = ny; a *= 0.5;
  }
  return s / n;
}
// Distortion's 1D noise (brush width wobble)
const h1 = (i: number) => fract(Math.sin(i * 127.1 + 311.7) * 43758.5453);
function n1(x: number): number {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return (h1(i) * (1 - u) + h1(i + 1) * u) * 2 - 1;
}

/* ------------------------------ route -> polyline in box ------------------------------ */
type Pt = { x: number; y: number };

/** lat/lng arrays (nulls allowed) -> local metres, y down (north up). */
export function projectRoute(lat: (number | null)[], lng: (number | null)[]): Pt[] {
  const pts: { la: number; ln: number }[] = [];
  for (let i = 0; i < Math.min(lat.length, lng.length); i++) {
    const la = lat[i], ln = lng[i];
    if (typeof la === "number" && typeof ln === "number" && Number.isFinite(la) && Number.isFinite(ln) && !(la === 0 && ln === 0)) pts.push({ la, ln });
  }
  if (!pts.length) return [];
  const la0 = pts[0].la, ln0 = pts[0].ln, k = Math.cos((la0 * Math.PI) / 180);
  return pts.map((p) => ({ x: (p.ln - ln0) * k * 111320, y: -(p.la - la0) * 110540 }));
}

/** Douglas-Peucker */
export function simplify(pts: Pt[], tol: number): Pt[] {
  if (pts.length < 3) return pts.slice();
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack: [number, number][] = [[0, pts.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop()!;
    const ax = pts[s].x, ay = pts[s].y, dx = pts[e].x - ax, dy = pts[e].y - ay, L2 = dx * dx + dy * dy;
    let best = -1, bi = -1;
    for (let i = s + 1; i < e; i++) {
      let t = L2 ? ((pts[i].x - ax) * dx + (pts[i].y - ay) * dy) / L2 : 0;
      t = Math.max(0, Math.min(1, t));
      const d = Math.hypot(pts[i].x - ax - t * dx, pts[i].y - ay - t * dy);
      if (d > best) { best = d; bi = i; }
    }
    if (best > tol) { keep[bi] = 1; stack.push([s, bi], [bi, e]); }
  }
  return pts.filter((_, i) => keep[i]);
}

/** The round screen, in px relative to the box's top-left corner. */
export type Circle = { cx: number; cy: number; r: number };

/**
 * Fit a route into a w x h box (doc units: x 0..1, y 0..h/w), leaving `margin` all round, and inside
 * `circle` (the watch's round screen) when given: as big as fits, as close to the box centre as it can.
 * Turned to its long axis when that makes it noticeably bigger (out-and-backs, point-to-points).
 */
export function fitRoute(route: Pt[], w: number, h: number, margin: number, circle?: Circle | null): Pt[] {
  if (route.length < 2) return [];
  const bounds = (ps: Pt[]) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of ps) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
    return { x0, y0, x1, y1, bw: x1 - x0, bh: y1 - y0 };
  };
  const ext = bounds(route);
  if (Math.max(ext.bw, ext.bh) < 30) return []; // under 30 m: GPS noise, not a route
  const pts = simplify(route, Math.max(ext.bw, ext.bh) * 0.003);
  const aw = 1 - 2 * margin, ah = h / w - 2 * margin;
  if (aw <= 0 || ah <= 0) return [];
  const scaleOf = (b: ReturnType<typeof bounds>) => Math.min(aw / Math.max(b.bw, 1e-9), ah / Math.max(b.bh, 1e-9));
  // principal axis
  let mx = 0, my = 0;
  for (const p of pts) { mx += p.x; my += p.y; }
  mx /= pts.length; my /= pts.length;
  let sxx = 0, syy = 0, sxy = 0;
  for (const p of pts) { sxx += (p.x - mx) ** 2; syy += (p.y - my) ** 2; sxy += (p.x - mx) * (p.y - my); }
  const th = 0.5 * Math.atan2(2 * sxy, sxx - syy);
  const c = Math.cos(-th), s = Math.sin(-th);
  let rot = pts.map((p) => ({ x: (p.x - mx) * c - (p.y - my) * s, y: (p.x - mx) * s + (p.y - my) * c }));
  if (rot[0].x > rot[rot.length - 1].x + 1e-9) rot = rot.map((p) => ({ x: -p.x, y: -p.y })); // start on the left
  type Place = { k: number; ox: number; oy: number };
  const C = circle ? { x: circle.cx / w, y: circle.cy / w, r: circle.r / w - margin } : null;
  const place = (ps: Pt[]): Place => {
    const b = bounds(ps), kBox = scaleOf(b);
    const centred = (k: number) => ({ k, ox: margin + (aw - b.bw * k) / 2, oy: margin + (ah - b.bh * k) / 2 });
    if (!C || C.r <= 0) return centred(kBox);
    const step = Math.max(1, Math.floor(ps.length / 400)); // check a subset on long routes
    const fits = (k: number): Place | null => {
      const sx = aw - b.bw * k, sy = ah - b.bh * k, cands: Place[] = [];
      for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) cands.push({ k, ox: margin + (sx * i) / 10, oy: margin + (sy * j) / 10 });
      const c0 = centred(k);
      cands.sort((p, q) => Math.hypot(p.ox - c0.ox, p.oy - c0.oy) - Math.hypot(q.ox - c0.ox, q.oy - c0.oy));
      for (const c of cands) {
        let ok = true;
        for (let i = 0; i < ps.length && ok; i += step) {
          const x = c.ox + (ps[i].x - b.x0) * k - C.x, y = c.oy + (ps[i].y - b.y0) * k - C.y;
          if (x * x + y * y > C.r * C.r) ok = false;
        }
        if (ok) return c;
      }
      return null;
    };
    let lo = 0, hi = kBox, best: Place | null = fits(kBox);
    if (best) return best;
    for (let it = 0; it < 18; it++) {
      const mid = (lo + hi) / 2, f = fits(mid);
      if (f) { lo = mid; best = f; } else hi = mid;
    }
    return best ?? centred(0);
  };
  const pRaw = place(pts), pRot = place(rot);
  const [use, pl] = pRot.k > pRaw.k * 1.25 ? [rot, pRot] : [pts, pRaw];
  const b = bounds(use);
  return use.map((p) => ({ x: pl.ox + (p.x - b.x0) * pl.k, y: pl.oy + (p.y - b.y0) * pl.k }));
}

/** Even spacing so the brush wobble has points to work with. */
function resample(pts: Pt[], step: number): Pt[] {
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], L = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(L / step));
    for (let k = 1; k <= n; k++) out.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
  }
  return out;
}

/* ------------------------------ render ------------------------------ */

/** Etched drawing of a fitted polyline (doc units). Returns w*h grey levels 0..3. */
export function renderEtched(poly: Pt[], w: number, h: number, seed: number, P: EtchedParams = ETCHED): Uint8Array {
  const W = w * SS, H = h * SS;
  const mask = new Float32Array(W * H);
  if (poly.length >= 2) {
    // brush widths along the stroke (Distortion's strokeWidths)
    const pts = resample(poly, P.brushSize * 0.4);
    const L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    const tot = L[L.length - 1], E = P.brushSize * 2.5, sseed = (seed * 0.37) % 1000;
    const wid = pts.map((_, i) => {
      let v = P.brushSize;
      v *= 1 + P.brushWobble * 0.7 * n1(L[i] / (P.brushSize * 3) + sseed);
      v *= 1 + P.brushSwell * (Math.exp(-L[i] / E) + Math.exp(-(tot - L[i]) / E));
      return Math.max(v, P.brushSize * 0.15);
    });
    // rasterize capsules with soft edges
    for (let i = 1; i < pts.length; i++) {
      const ax = pts[i - 1].x * W, ay = pts[i - 1].y * W, bx = pts[i].x * W, by = pts[i].y * W;
      const r0 = (wid[i - 1] * W) / 2, r1 = (wid[i] * W) / 2, rm = Math.max(r0, r1) + 1;
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - rm)), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx) + rm));
      const y0 = Math.max(0, Math.floor(Math.min(ay, by) - rm)), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by) + rm));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5 - ax, py = y + 0.5 - ay;
          const t = L2 ? Math.max(0, Math.min(1, (px * dx + py * dy) / L2)) : 0;
          const d = Math.hypot(px - t * dx, py - t * dy), r = r0 + (r1 - r0) * t;
          const cov = Math.max(0, Math.min(1, r - d + 0.5));
          const j = y * W + x;
          if (cov > mask[j]) mask[j] = cov;
        }
      }
    }
  }
  const sample = (img: Float32Array, x: number, y: number) => { // bilinear, x/y in px, 0 outside
    x -= 0.5; y -= 0.5;
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const at = (i: number, j: number) => (i < 0 || j < 0 || i >= W || j >= H ? 0 : img[j * W + i]);
    return (at(ix, iy) * (1 - fx) + at(ix + 1, iy) * fx) * (1 - fy) + (at(ix, iy + 1) * (1 - fx) + at(ix + 1, iy + 1) * fx) * fy;
  };
  const sd = seed % 997;
  // 1) domain warp
  const warped = new Float32Array(W * H);
  const sox = sd * 0.91, soy = sd * 1.37;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const px = (x + 0.5) / W, py = (y + 0.5) / W;
      let qx = px, qy = py;
      if (P.warp > 0) {
        qx += fbm(px * P.warpFreq + sox, py * P.warpFreq + soy, 4) * P.warp * 1.6;
        qy += fbm(px * P.warpFreq + sox + 31.7, py * P.warpFreq + soy + 31.7, 4) * P.warp * 1.6;
      }
      warped[y * W + x] = sample(mask, qx * W, qy * W);
    }
  }
  // 2) goo blur
  const blur = gaussian(warped, W, H, P.goo * W);
  // 3) ragged threshold + outline
  const S = (k: number): [number, number] => [sd * 0.613 + k * 13.1, sd * 0.271 - k * 7.7];
  const [s1x, s1y] = S(1), [s2x, s2y] = S(2), [s3x, s3y] = S(3), [s4x, s4y] = S(4), [s5x, s5y] = S(5);
  const rf = P.roughFreq, thresh = 1 - P.fat;
  const baseInk = (px: number, py: number): number => {
    let jx = 0, jy = 0;
    if (P.rough > 0) {
      const k = P.rough * (0.22 / rf + 0.0006);
      jx += fbm(px * rf + s1x, py * rf + s1y, 4) * k;
      jy += fbm(px * rf + s2x, py * rf + s2y, 4) * k;
    }
    if (P.grit > 0) {
      const k = P.grit * (0.12 / rf + 0.0003);
      jx += gn(px * rf * 4.1 + s3x, py * rf * 4.1 + s3y) * k;
      jy += gn(px * rf * 4.1 + s4x, py * rf * 4.1 + s4y) * k;
    }
    const f = sample(blur, (px + jx) * W, (py + jy) * W);
    if (f <= 0) return 0;
    const t = thresh + P.rough * 0.18 * fbm(px * rf * 0.35 + s5x, py * rf * 0.35 + s5y, 3);
    return f >= t ? 1 : 0;
  };
  // only look where something could be inked (blur + jitter reach)
  const near = dilate(blur, W, H, Math.ceil((P.rough * (0.22 / rf + 0.0006) + P.grit * (0.12 / rf + 0.0003) + P.outline) * W) + 2);
  const ink = new Uint8Array(W * H);
  const dirs = Array.from({ length: 8 }, (_, i) => [Math.cos(i * 0.785398) * P.outline, Math.sin(i * 0.785398) * P.outline]);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (!near[y * W + x]) continue;
      const px = (x + 0.5) / W, py = (y + 0.5) / W;
      let v = baseInk(px, py);
      if (v && P.outline > 0) {
        let inner = 1;
        for (const [ox, oy] of dirs) { inner = Math.min(inner, baseInk(px + ox, py + oy)); if (!inner) break; }
        v *= 1 - inner;
      }
      ink[y * W + x] = v;
    }
  }
  // 4) average down to w x h, 4 levels
  const out = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) s += ink[(y * SS + j) * W + x * SS + i];
      out[y * w + x] = Math.round((s / (SS * SS)) * 3);
    }
  }
  return out;
}

function gaussian(src: Float32Array, W: number, H: number, sig: number): Float32Array {
  if (sig < 0.4) return src;
  const R = Math.ceil(sig * 3), k: number[] = [];
  let ks = 0;
  for (let i = -R; i <= R; i++) { const v = Math.exp((-0.5 * i * i) / (sig * sig)); k.push(v); ks += v; }
  for (let i = 0; i < k.length; i++) k[i] /= ks;
  const tmp = new Float32Array(W * H), out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let s = 0;
    for (let i = -R; i <= R; i++) { const xx = x + i; if (xx >= 0 && xx < W) s += src[y * W + xx] * k[i + R]; }
    tmp[y * W + x] = s;
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let s = 0;
    for (let i = -R; i <= R; i++) { const yy = y + i; if (yy >= 0 && yy < H) s += tmp[yy * W + x] * k[i + R]; }
    out[y * W + x] = s;
  }
  return out;
}

function dilate(src: Float32Array, W: number, H: number, r: number): Uint8Array {
  const row = new Uint8Array(W * H), out = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    let last = -1e9;
    for (let x = 0; x < W; x++) { if (src[y * W + x] > 0.01) last = x; if (x - last <= r) row[y * W + x] = 1; }
    last = 1e9;
    for (let x = W - 1; x >= 0; x--) { if (src[y * W + x] > 0.01) last = x; if (last - x <= r) row[y * W + x] = 1; }
  }
  for (let x = 0; x < W; x++) {
    let last = -1e9;
    for (let y = 0; y < H; y++) { if (row[y * W + x]) last = y; if (y - last <= r) out[y * W + x] = 1; }
    last = 1e9;
    for (let y = H - 1; y >= 0; y--) { if (row[y * W + x]) last = y; if (last - y <= r) out[y * W + x] = 1; }
  }
  return out;
}

/* ------------------------------ encode ------------------------------ */
/** Crop w*h levels to the inked area and encode it (rows never share a run). null if nothing is inked. */
export function encodeCropped(levels: Uint8Array, w: number, h: number): { x: number; y: number; cw: number; ch: number; b: string } | null {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (levels[y * w + x]) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 < 0) return null;
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1, bytes: number[] = [];
  for (let y = y0; y <= y1; y++) {
    let x = x0;
    while (x <= x1) {
      const v = levels[y * w + x] & 3;
      let n = 1;
      while (n < 64 && x + n <= x1 && levels[y * w + x + n] === v) n++;
      bytes.push((v << 6) | (n - 1));
      x += n;
    }
  }
  return { x: x0, y: y0, cw, ch, b: Buffer.from(bytes).toString("base64") };
}

/** Back to w*h levels (tests, previews). */
export function decodeArt(a: RunArt): Uint8Array {
  const out = new Uint8Array(a.w * a.h);
  if (!a.b || a.cw == null || a.ch == null) return out;
  const crop = decodeLevels(a.b, a.cw * a.ch);
  for (let y = 0; y < a.ch; y++) out.set(crop.subarray(y * a.cw, (y + 1) * a.cw), (y + (a.y ?? 0)) * a.w + (a.x ?? 0));
  return out;
}

export function encodeLevels(levels: Uint8Array): string {
  const bytes: number[] = [];
  let i = 0;
  while (i < levels.length) {
    const v = levels[i] & 3;
    let n = 1;
    while (n < 64 && i + n < levels.length && levels[i + n] === v) n++;
    bytes.push((v << 6) | (n - 1));
    i += n;
  }
  return Buffer.from(bytes).toString("base64");
}

export function decodeLevels(b64: string, count: number): Uint8Array {
  const bytes = Buffer.from(b64, "base64"), out = new Uint8Array(count);
  let i = 0;
  for (const byte of bytes) {
    const v = byte >> 6, n = (byte & 63) + 1;
    out.fill(v, i, Math.min(count, i + n));
    i += n;
  }
  return out;
}

/** Stable small seed / id from an activity id ("i227790122"). */
export function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function runArtId(activityId: string, w: number, h: number, circle?: Circle | null): string {
  const c = circle ? `:${circle.cx},${circle.cy},${circle.r}` : "";
  return hashStr(`${activityId}:${w}x${h}${c}:v${RUN_ART_VERSION}`).toString(36);
}

/** "190,-40,227" -> circle centre (relative to the box) and radius, or null. */
export function parseCircle(v: string | null): Circle | null {
  const m = (v ?? "").match(/^(-?\d{1,4}),(-?\d{1,4}),(\d{1,4})$/);
  if (!m) return null;
  const r = +m[3];
  return r >= 8 ? { cx: +m[1], cy: +m[2], r } : null;
}

/** "280x80" -> {w, h}, or null if missing/out of range. */
export function parseBox(v: string | null): { w: number; h: number } | null {
  const m = (v ?? "").match(/^(\d{1,3})x(\d{1,3})$/);
  if (!m) return null;
  const w = +m[1], h = +m[2];
  return w >= 16 && h >= 8 && w <= 454 && h <= 454 ? { w, h } : null;
}

/** Outdoor runs that may have a GPS track, newest first. */
export function gpsRunsNewestFirst<T extends { type?: string | null; start_date_local: string; stream_types?: unknown }>(acts: T[]): T[] {
  return acts
    .filter((a) => (a.type === "Run" || a.type === "TrailRun") && (!Array.isArray(a.stream_types) || a.stream_types.includes("latlng")))
    .sort((a, b) => b.start_date_local.localeCompare(a.start_date_local));
}

/** The whole thing: GPS streams -> RunArt (b omitted when the watch already has this id). */
export function buildRunArt(args: {
  activityId: string;
  lat: (number | null)[];
  lng: (number | null)[];
  w: number;
  h: number;
  have?: string | null;
  params?: EtchedParams;
  circle?: Circle | null; // the round screen relative to the box: the route stays inside it
}): RunArt | null {
  const id = runArtId(args.activityId, args.w, args.h, args.circle);
  if (args.have && args.have === id) return { id, w: args.w, h: args.h };
  const P = args.params ?? ETCHED;
  const margin = P.brushSize * 1.1 + P.warp * 1.4 + P.outline;
  const poly = fitRoute(projectRoute(args.lat, args.lng), args.w, args.h, margin, args.circle);
  if (poly.length < 2) return null;
  const levels = renderEtched(poly, args.w, args.h, hashStr(args.activityId), P);
  const enc = encodeCropped(levels, args.w, args.h);
  // The watch's background task can hand over ~8 KB in total; a very knotty route at a big size could pass that.
  if (!enc || enc.b.length > MAX_B64) return null;
  return { id, w: args.w, h: args.h, ...enc };
}
