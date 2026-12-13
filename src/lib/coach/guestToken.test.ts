import { describe, it, expect } from "vitest";
import { encodeGuestToken, decodeGuestToken, isGuestToken } from "./guestToken";

describe("guest tokens", () => {
  it("round-trips and is opaque", () => {
    const t = encodeGuestToken({ athleteId: "i123", apiKey: "secretkey123" }, "server-secret");
    expect(isGuestToken(t)).toBe(true);
    expect(t).not.toContain("secretkey123");
    expect(t).toMatch(/^vg1\.[A-Za-z0-9_-]+$/);
    expect(decodeGuestToken(t, "server-secret")).toEqual({ athleteId: "i123", apiKey: "secretkey123" });
  });

  it("rejects a different server secret or tampering", () => {
    const t = encodeGuestToken({ athleteId: "i123", apiKey: "k" }, "server-secret");
    expect(() => decodeGuestToken(t, "other-secret")).toThrow();
    const tampered = t.slice(0, -2) + (t.endsWith("A") ? "BB" : "AA");
    expect(() => decodeGuestToken(tampered, "server-secret")).toThrow();
  });
});
