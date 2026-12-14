import type { NextConfig } from "next";
import { imageRemotePatterns } from "./lib/image-hosts";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:4000";

const nextConfig: NextConfig = {
  // Self-contained build (.next/standalone) so a small server only receives the finished app (~60 MB).
  output: "standalone",
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: imageRemotePatterns,
  },
  // The browser only ever talks to this origin; /api/* is proxied to the Express backend.
  // Keeps the httpOnly auth cookie first-party and avoids CORS entirely.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${BACKEND_URL}/api/:path*` }];
  },
};

export default nextConfig;
