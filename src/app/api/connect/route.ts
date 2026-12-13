import { IntervalsClient } from "@/lib/intervals/client";
import { encodeGuestToken } from "@/lib/coach/guestToken";
import { listGuestToolNames } from "@/lib/coach/tools-registry";

export const runtime = "nodejs";

/**
 * POST { apiKey } → validates the key against intervals.icu (athlete "0" = the
 * key's owner) and returns a personal MCP connector URL. The key is never
 * stored or logged; it only lives encrypted inside the returned URL.
 */
export async function POST(req: Request): Promise<Response> {
  const secret = process.env.MCP_SHARED_SECRET;
  if (!secret) return Response.json({ error: "Server misconfigured" }, { status: 500 });

  let body: { apiKey?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  const apiKey = typeof body.apiKey === "string" ? body.apiKey.trim() : "";
  if (!apiKey || apiKey.length > 200) {
    return Response.json({ error: "Paste your intervals.icu API key" }, { status: 400 });
  }

  let athlete: { id: string; name?: string | null };
  try {
    athlete = await new IntervalsClient(apiKey).getAthlete({ athleteId: "0" });
  } catch (err) {
    const msg = (err as Error).message ?? "";
    const status = msg.includes("(401)") || msg.includes("(403)") ? 401 : 502;
    return Response.json(
      { error: status === 401 ? "intervals.icu rejected that API key" : "Couldn't reach intervals.icu, try again" },
      { status }
    );
  }

  const token = encodeGuestToken({ athleteId: athlete.id, apiKey }, secret);
  const origin = new URL(req.url).origin;
  return Response.json({
    url: `${origin}/api/mcp?token=${token}`,
    athleteId: athlete.id,
    athleteName: athlete.name ?? null,
    toolCount: listGuestToolNames().length,
  });
}
