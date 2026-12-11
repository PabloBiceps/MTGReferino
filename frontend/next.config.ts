import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enables `next build` standalone output so the frontend Dockerfile
  // can copy `.next/standalone` and run `node server.js` directly.
  output: "standalone",
};

export default nextConfig;
