import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@modelcontextprotocol/sdk"],
  // Lets several dev servers run side by side (NEXT_DIST_DIR=.next-a npm run dev -- -p 3201)
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
