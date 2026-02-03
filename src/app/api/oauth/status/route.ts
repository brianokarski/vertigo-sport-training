import { NextResponse } from "next/server";
import { getOrCreateSessionId } from "@/lib/http/session";
import { getIntervalsToken } from "@/lib/storage/db";

export async function GET() {
  const sid = await getOrCreateSessionId();
  const tok = getIntervalsToken(sid);
  return NextResponse.json({ connected: Boolean(tok?.access_token) });
}

