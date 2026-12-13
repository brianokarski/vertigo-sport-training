import { timingSafeEqual } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { registerCoachTools, type GuestConnection } from "@/lib/coach/tools-registry";
import { decodeGuestToken, isGuestToken } from "@/lib/coach/guestToken";

export const runtime = "nodejs";
export const maxDuration = 60;

const GUEST_INSTRUCTIONS = `You are connected to the user's own intervals.icu account through the Vertigo Sport coach.
- Read tools cover activities (with laps, zones, streams), wellness, fitness/form, planned workouts, zones, best efforts, weekly summaries and gear.
- Knowledge tools (list_methodologies, get_methodology, list_skills, get_skill, get_intervals_syntax) hold training methodologies and coaching procedures. Read get_intervals_syntax before writing any workout.
- Skills and methodologies were written for the site owner (Brian). Apply them to this user: ignore personal references and steps that use tools not available here (athlete profile, lifting, nutrition). There is no stored profile, so ask about goals, race dates and context, and use get_athlete_zones for thresholds.
- Tools named propose_* change the user's intervals.icu calendar or activities: describe the exact change and get explicit confirmation in chat before calling them.`;

function presentedCredential(req: Request): string {
  // Accept `Authorization: Bearer <secret>` (curl/programmatic), `?mcp_secret=<secret>`
  // (owner's Claude.ai connector — its UI has no custom-header field), or
  // `?token=vg1.…` (guest connector links generated on /connect).
  const headerAuth = req.headers.get("authorization") ?? "";
  if (headerAuth.startsWith("Bearer ")) return headerAuth.slice("Bearer ".length);
  const url = new URL(req.url);
  return url.searchParams.get("token") ?? url.searchParams.get("mcp_secret") ?? "";
}

function secretMatches(presented: string, expected: string): boolean {
  const a = Buffer.from(presented);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function authedHandler(req: Request): Promise<Response> {
  const sharedSecret = process.env.MCP_SHARED_SECRET;
  if (!sharedSecret) return new Response("Server misconfigured", { status: 500 });

  const presented = presentedCredential(req);
  if (!presented) {
    return new Response("Unauthorized: missing token. Get a connector link at /connect", { status: 401 });
  }

  let guest: GuestConnection | undefined;
  if (isGuestToken(presented)) {
    try {
      guest = decodeGuestToken(presented, sharedSecret);
    } catch {
      return new Response("Unauthorized: invalid or revoked token. Generate a new link at /connect", { status: 401 });
    }
  } else if (!secretMatches(presented, sharedSecret)) {
    return new Response("Unauthorized", { status: 401 });
  }

  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined, // stateless mode for serverless
  });

  const server = new McpServer(
    { name: "vertigo-coach", version: "1.1.0" },
    guest ? { instructions: GUEST_INSTRUCTIONS } : undefined
  );

  registerCoachTools(server, { guest });
  await server.connect(transport);

  return transport.handleRequest(req);
}

export const GET = authedHandler;
export const POST = authedHandler;
export const DELETE = authedHandler;
