import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Stops `next dev` from editing AGENTS.md (the project owns that file).
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The case text in assets/ is read from disk at run time, so it must ship
  // with every server route on Vercel.
  outputFileTracingIncludes: {
    "/**/*": ["./assets/**/*"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
