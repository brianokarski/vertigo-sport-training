import { describe, it, expect } from "vitest";
import { buildRunArt, decodeArt, decodeLevels, encodeCropped, encodeLevels, fitRoute, gpsRunsNewestFirst, parseBox, parseCircle, projectRoute, runArtId } from "./runArt";

// A ~1 km loop around a block (lat/lng), plus a few GPS dropouts.
function loop(): { lat: (number | null)[]; lng: (number | null)[] } {
  const lat: (number | null)[] = [], lng: (number | null)[] = [];
  const c = [34.156, -118.13];
  for (let i = 0; i <= 400; i++) {
    const t = (i / 400) * Math.PI * 2;
    lat.push(c[0] + 0.002 * Math.sin(t) + 0.0003 * Math.sin(5 * t));
    lng.push(c[1] + 0.004 * Math.cos(t));
  }
  lat.splice(100, 0, null); lng.splice(100, 0, null);
  return { lat, lng };
}

describe("parseBox", () => {
  it("reads WxH within the screen", () => {
    expect(parseBox("282x82")).toEqual({ w: 282, h: 82 });
    expect(parseBox("9999x10")).toBeNull();
    expect(parseBox("abc")).toBeNull();
    expect(parseBox(null)).toBeNull();
  });
});

describe("encodeLevels", () => {
  it("round-trips, including runs longer than 64", () => {
    const lv = new Uint8Array(500);
    lv.fill(3, 10, 12); lv.fill(1, 200, 330); lv[499] = 2;
    expect(Array.from(decodeLevels(encodeLevels(lv), lv.length))).toEqual(Array.from(lv));
  });
});

describe("encodeCropped", () => {
  it("crops to the ink, keeps runs inside rows, round-trips", () => {
    const w = 100, h = 20, lv = new Uint8Array(w * h);
    lv.fill(3, 5 * w + 10, 5 * w + 90); lv.fill(1, 6 * w + 10, 6 * w + 12); lv[9 * w + 50] = 2;
    const e = encodeCropped(lv, w, h)!;
    expect([e.x, e.y, e.cw, e.ch]).toEqual([10, 5, 80, 5]);
    const bytes = Buffer.from(e.b, "base64");
    let col = 0;
    for (const b of bytes) { col += (b & 63) + 1; expect(col).toBeLessThanOrEqual(80); if (col === 80) col = 0; }
    expect(Array.from(decodeArt({ id: "x", w, h, ...e }))).toEqual(Array.from(lv));
    expect(encodeCropped(new Uint8Array(10), 5, 2)).toBeNull();
  });
});

describe("fitRoute", () => {
  it("keeps the route inside the box with its margin", () => {
    const { lat, lng } = loop();
    const pts = fitRoute(projectRoute(lat, lng), 282, 82, 0.05);
    expect(pts.length).toBeGreaterThan(10);
    for (const p of pts) {
      expect(p.x).toBeGreaterThanOrEqual(0.05 - 1e-9);
      expect(p.x).toBeLessThanOrEqual(0.95 + 1e-9);
      expect(p.y).toBeGreaterThanOrEqual(0.05 - 1e-9);
      expect(p.y).toBeLessThanOrEqual(82 / 282 - 0.05 + 1e-9);
    }
  });
  it("stays inside the round screen when given", () => {
    const { lat, lng } = loop();
    // box 420x150 at (17, 290) on a 454 screen: centre (210, -63) relative to the box
    const c = parseCircle("210,-63,227")!;
    const pts = fitRoute(projectRoute(lat, lng), 420, 150, 0.02, c);
    expect(pts.length).toBeGreaterThan(10);
    for (const p of pts) expect(Math.hypot(p.x * 420 - 210, p.y * 420 + 63)).toBeLessThanOrEqual(227 - 0.02 * 420 + 1e-6);
    const free = fitRoute(projectRoute(lat, lng), 420, 150, 0.02);
    const span = (ps: { x: number }[]) => Math.max(...ps.map((p) => p.x)) - Math.min(...ps.map((p) => p.x));
    expect(span(pts)).toBeLessThan(span(free) + 1e-9);
    expect(span(pts)).toBeGreaterThan(0.3);
  });
  it("ignores a GPS blob that isn't a route", () => {
    expect(fitRoute(projectRoute([34.1, 34.10001], [-118.1, -118.10001]), 282, 82, 0.05)).toEqual([]);
  });
});

describe("buildRunArt", () => {
  it("draws the route, small enough for the watch, the same every time", () => {
    const { lat, lng } = loop();
    const a = buildRunArt({ activityId: "i1", lat, lng, w: 282, h: 82 })!;
    const b = buildRunArt({ activityId: "i1", lat, lng, w: 282, h: 82 })!;
    expect(a.b).toBe(b.b);
    expect(a.b!.length).toBeLessThan(6000);
    const lv = decodeArt(a);
    const inked = lv.filter((v) => v > 0).length;
    expect(inked).toBeGreaterThan(300);
    expect(inked).toBeLessThan(282 * 82 * 0.3); // a line, not a blob
    // nothing touches the box edge
    for (let x = 0; x < 282; x++) { expect(lv[x]).toBe(0); expect(lv[81 * 282 + x]).toBe(0); }
  });
  it("skips the image when the watch already has it", () => {
    const { lat, lng } = loop();
    const id = runArtId("i1", 282, 82);
    expect(buildRunArt({ activityId: "i1", lat, lng, w: 282, h: 82, have: id })).toEqual({ id, w: 282, h: 82 });
    expect(runArtId("i1", 200, 60)).not.toBe(id);
  });
  it("returns null without a usable track", () => {
    expect(buildRunArt({ activityId: "i2", lat: [null, null], lng: [null, null], w: 282, h: 82 })).toBeNull();
  });
});

describe("gpsRunsNewestFirst", () => {
  it("keeps outdoor runs with a GPS stream", () => {
    const acts = [
      { id: "a", type: "Run", start_date_local: "2026-12-20T10:00:00", stream_types: ["time", "latlng"] },
      { id: "b", type: "TreadmillRun", start_date_local: "2026-12-25T10:00:00", stream_types: ["time"] },
      { id: "c", type: "Run", start_date_local: "2026-12-24T10:00:00", stream_types: ["time"] },
      { id: "d", type: "TrailRun", start_date_local: "2026-12-23T10:00:00" },
      { id: "e", type: "Ride", start_date_local: "2026-12-25T11:00:00", stream_types: ["latlng"] },
    ];
    expect(gpsRunsNewestFirst(acts).map((a) => a.id)).toEqual(["d", "a"]);
  });
});
