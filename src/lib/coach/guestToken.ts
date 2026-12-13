import crypto from "node:crypto";

/**
 * Guest connector tokens: a friend's intervals.icu API key + athlete ID,
 * AES-256-GCM encrypted into an opaque string that rides in their MCP URL.
 * Nothing is stored server-side.
 *
 * The key is derived from MCP_SHARED_SECRET, so rotating that secret
 * revokes every guest link at once. A single friend can revoke theirs by
 * regenerating their intervals.icu API key.
 */

const PREFIX = "vg1.";

export type GuestCreds = { athleteId: string; apiKey: string };

function key(secret: string): Buffer {
  return Buffer.from(crypto.hkdfSync("sha256", secret, "vertigo-guest-token", "aes-256-gcm v1", 32));
}

export function isGuestToken(s: string): boolean {
  return s.startsWith(PREFIX);
}

export function encodeGuestToken(creds: GuestCreds, secret: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key(secret), iv);
  const plain = JSON.stringify({ a: creds.athleteId, k: creds.apiKey });
  const ct = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return PREFIX + Buffer.concat([iv, tag, ct]).toString("base64url");
}

export function decodeGuestToken(token: string, secret: string): GuestCreds {
  if (!isGuestToken(token)) throw new Error("not a guest token");
  const raw = Buffer.from(token.slice(PREFIX.length), "base64url");
  if (raw.length < 29) throw new Error("invalid guest token");
  const iv = raw.subarray(0, 12);
  const tag = raw.subarray(12, 28);
  const ct = raw.subarray(28);
  const decipher = crypto.createDecipheriv("aes-256-gcm", key(secret), iv);
  decipher.setAuthTag(tag);
  const plain = Buffer.concat([decipher.update(ct), decipher.final()]).toString("utf8");
  const o = JSON.parse(plain) as { a?: unknown; k?: unknown };
  if (typeof o.a !== "string" || typeof o.k !== "string") throw new Error("invalid guest token");
  return { athleteId: o.a, apiKey: o.k };
}
