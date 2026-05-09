import { timingSafeEqual } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { registerCoachTools } from "@/lib/coach/tools-registry";
import { getCoachEnv } from "@/lib/coach/env";

export const runtime = "nodejs";
export const maxDuration = 60;

function presentedSecret(req: Request): string {
  // Accept either `Authorization: Bearer <secret>` (curl/programmatic) or
  // `?mcp_secret=<secret>` query param (Claude.ai connector — its UI only
  // exposes OAuth fields, no custom-header field, so the secret has to ride
  // in the URL).
  const headerAuth = req.headers.get("authorization") ?? "";
  if (headerAuth.startsWith("Bearer ")) {
    return headerAuth.slice("Bearer ".length);
  }
  const url = new URL(req.url);
  return url.searchParams.get("mcp_secret") ?? "";
}

async function authedHandler(req: Request): Promise<Response> {
  const env = getCoachEnv();
  const presented = presentedSecret(req);
  if (!presented) {
    return new Response("Unauthorized: missing mcp_secret query param or Authorization header", {
      status: 401,
    });
  }
  const presentedBuf = Buffer.from(presented);
  const expectedBuf = Buffer.from(env.mcpSharedSecret);
  const isValid =
    presentedBuf.length === expectedBuf.length && timingSafeEqual(presentedBuf, expectedBuf);
  if (!isValid) {
    return new Response("Unauthorized", { status: 401 });
  }

  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined, // stateless mode for serverless
  });

  const server = new McpServer({
    name: "vertigo-coach",
    version: "1.0.0",
  });

  registerCoachTools(server);
  await server.connect(transport);

  return transport.handleRequest(req);
}

export const GET = authedHandler;
export const POST = authedHandler;
export const DELETE = authedHandler;
