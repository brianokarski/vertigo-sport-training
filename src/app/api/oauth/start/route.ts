import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getOrCreateSessionId } from "@/lib/http/session";
import { makePkce, requireEnv } from "@/lib/intervals/oauth";

const STATE_COOKIE = "iplan_oauth_state";
const VERIFIER_COOKIE = "iplan_oauth_verifier";

export async function GET() {
  const sid = await getOrCreateSessionId();
  const { verifier, challenge } = makePkce();
  const state = crypto.randomBytes(18).toString("hex");

  const authorizeUrl = requireEnv("INTERVALS_OAUTH_AUTHORIZE_URL");
  const clientId = requireEnv("INTERVALS_OAUTH_CLIENT_ID");
  const baseUrl = requireEnv("APP_BASE_URL");

  const redirectUri = `${baseUrl}/api/oauth/callback`;

  const u = new URL(authorizeUrl);
  u.searchParams.set("response_type", "code");
  u.searchParams.set("client_id", clientId);
  u.searchParams.set("redirect_uri", redirectUri);
  u.searchParams.set("state", state);
  u.searchParams.set("code_challenge", challenge);
  u.searchParams.set("code_challenge_method", "S256");
  // Scopes vary by provider; keep configurable if Intervals uses scopes.
  if (process.env.INTERVALS_OAUTH_SCOPE) {
    u.searchParams.set("scope", process.env.INTERVALS_OAUTH_SCOPE);
  }

  // Bind verifier/state to the browser session. (sid is stored separately.)
  const jar = await cookies();
  jar.set(STATE_COOKIE, `${sid}.${state}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 15,
  });
  jar.set(VERIFIER_COOKIE, `${sid}.${verifier}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 15,
  });

  return NextResponse.redirect(u.toString());
}

