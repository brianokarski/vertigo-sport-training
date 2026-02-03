import crypto from "node:crypto";
import { z } from "zod";

export const IntervalsTokenSchema = z.object({
  access_token: z.string(),
  token_type: z.string().optional(),
  refresh_token: z.string().optional(),
  expires_in: z.number().optional(),
  scope: z.string().optional(),
});

export type IntervalsTokenResponse = z.infer<typeof IntervalsTokenSchema>;

export function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

export function makePkce(): { verifier: string; challenge: string } {
  const verifier = base64url(crypto.randomBytes(32));
  const challenge = base64url(crypto.createHash("sha256").update(verifier).digest());
  return { verifier, challenge };
}

export function base64url(buf: Buffer): string {
  return buf
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

export async function exchangeCodeForToken(args: {
  code: string;
  redirectUri: string;
  codeVerifier: string;
}): Promise<IntervalsTokenResponse> {
  const tokenUrl = requireEnv("INTERVALS_OAUTH_TOKEN_URL");
  const clientId = requireEnv("INTERVALS_OAUTH_CLIENT_ID");
  const clientSecret = requireEnv("INTERVALS_OAUTH_CLIENT_SECRET");

  const body = new URLSearchParams();
  body.set("grant_type", "authorization_code");
  body.set("code", args.code);
  body.set("redirect_uri", args.redirectUri);
  body.set("client_id", clientId);
  body.set("client_secret", clientSecret);
  body.set("code_verifier", args.codeVerifier);

  const res = await fetch(tokenUrl, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Token exchange failed (${res.status}): ${text}`);
  }

  const json = await res.json();
  return IntervalsTokenSchema.parse(json);
}

