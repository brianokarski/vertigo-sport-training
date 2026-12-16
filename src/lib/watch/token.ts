import { createHmac } from "node:crypto";

/** Token the watch face sends to /api/watch. Derived from MCP_SHARED_SECRET (see the route). */
export function watchToken(sharedSecret: string): string {
  return createHmac("sha256", sharedSecret).update("vertigo-watch-v1").digest("hex").slice(0, 32);
}
