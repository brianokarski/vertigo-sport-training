import { timingSafeEqual } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { registerCoachTools, type GuestConnection } from "@/lib/coach/tools-registry";
import { decodeGuestToken, isGuestToken } from "@/lib/coach/guestToken";
import { guestInstructions, ownerInstructions } from "@/lib/coach/instructions";

export const runtime = "nodejs";
export const maxDuration = 60;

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
    { name: "VertigoMCP", version: "1.3.0" },
    { instructions: guest ? guestInstructions() : ownerInstructions() }
  );

  registerCoachTools(server, { guest });
  await server.connect(transport);

  return transport.handleRequest(req);
}

export const GET = authedHandler;
export const POST = authedHandler;
export const DELETE = authedHandler;
