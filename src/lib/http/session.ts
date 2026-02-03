import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "iplan_sid";

export async function getOrCreateSessionId(): Promise<string> {
  const jar = await cookies();
  const existing = jar.get(COOKIE_NAME)?.value;
  if (existing) return existing;
  const sid = crypto.randomBytes(18).toString("hex");
  jar.set(COOKIE_NAME, sid, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return sid;
}

