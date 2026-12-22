import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Portable production bundle (.next/standalone) for container deploys.
  output: "standalone",
  // PGlite ships a WASM build; keep it as a runtime dependency, not bundled.
  serverExternalPackages: ["@electric-sql/pglite"],
  experimental: {
    // The z.ai preview proxy serves the site on preview-chat-*.space-z.ai but
    // forwards requests with a different x-forwarded-host (ws-*.fcapp.run).
    // Next's Server Actions CSRF check compares origin vs x-forwarded-host and
    // rejects every action POST on mismatch ("Invalid Server Actions request."),
    // so allow the preview proxy's origin through.
    serverActions: {
      allowedOrigins: ["*.space-z.ai"],
    },
  },
};

export default nextConfig;
