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
  // Cross-origin isolation lets the voice model use several processor
  // threads in the browser (shared memory), which makes speech much faster.
  // "credentialless" still loads the model files from their CDNs.
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Embedder-Policy", value: "credentialless" },
        ],
      },
    ];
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
