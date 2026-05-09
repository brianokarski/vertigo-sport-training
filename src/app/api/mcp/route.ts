import { timingSafeEqual } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { registerCoachTools } from "@/lib/coach/tools-registry";
import { getCoachEnv } from "@/lib/coach/env";

export const runtime = "nodejs";
export const maxDuration = 60;

async function authedHandler(req: Request): Promise<Response> {
  const env = getCoachEnv();
  const auth = req.headers.get("authorization") ?? "";
  const expected = `Bearer ${env.mcpSharedSecret}`;
  const authBuf = Buffer.from(auth);
  const expectedBuf = Buffer.from(expected);
  const isValid = authBuf.length === expectedBuf.length && timingSafeEqual(authBuf, expectedBuf);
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
