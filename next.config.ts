import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@modelcontextprotocol/sdk", "@vercel/mcp-adapter"],
};

export default nextConfig;
