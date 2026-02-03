import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getOrCreateSessionId } from "@/lib/http/session";
import { exchangeCodeForToken, requireEnv } from "@/lib/intervals/oauth";
import { saveIntervalsToken } from "@/lib/storage/db";

const STATE_COOKIE = "iplan_oauth_state";
const VERIFIER_COOKIE = "iplan_oauth_verifier";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  if (!code || !state) {
    return NextResponse.redirect(new URL("/?oauth=missing", req.url));
  }

  const sid = await getOrCreateSessionId();
  const jar = await cookies();
  const stateCookie = jar.get(STATE_COOKIE)?.value;
  const verifierCookie = jar.get(VERIFIER_COOKIE)?.value;

  if (!stateCookie || !verifierCookie) {
    return NextResponse.redirect(new URL("/?oauth=expired", req.url));
  }

  const [stateSid, expectedState] = stateCookie.split(".", 2);
  const [verifierSid, verifier] = verifierCookie.split(".", 2);

  if (stateSid !== sid || verifierSid !== sid || expectedState !== state || !verifier) {
    return NextResponse.redirect(new URL("/?oauth=state_mismatch", req.url));
  }

  const baseUrl = requireEnv("APP_BASE_URL");
  const redirectUri = `${baseUrl}/api/oauth/callback`;

  try {
    const token = await exchangeCodeForToken({ code, redirectUri, codeVerifier: verifier });
    saveIntervalsToken(sid, { ...token, obtained_at: Date.now() });

    // Clear short-lived cookies
    jar.set(STATE_COOKIE, "", { path: "/", maxAge: 0 });
    jar.set(VERIFIER_COOKIE, "", { path: "/", maxAge: 0 });

    return NextResponse.redirect(new URL("/?oauth=connected", req.url));
  } catch (e) {
    return NextResponse.redirect(new URL("/?oauth=failed", req.url));
  }
}

