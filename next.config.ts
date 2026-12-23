import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Portable production bundle (.next/standalone) for container deploys.
  output: "standalone",
  // PGlite ships a WASM build; keep it as a runtime dependency, not bundled.
  serverExternalPackages: ["@electric-sql/pglite"],
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self' https://*.space-z.ai" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  experimental: {
    // The z.ai preview proxy serves the site on preview-chat-*.space-z.ai but
    // forwards requests with a different x-forwarded-host (ws-*.fcapp.run).
    // Next's Server Actions CSRF check compares origin vs x-forwarded-host and
    // rejects every action POST on mismatch ("Invalid Server Actions request."),
    // so allow the preview proxy's origin through. Local dev behind a port
    // forwarder (Codespaces, editor preview, etc.) can send a localhost origin
    // with a forwarded host, so allow the local origins too.
    serverActions: {
      allowedOrigins: [
        "*.space-z.ai",
        "localhost:3000",
        "127.0.0.1:3000",
        "[::1]:3000",
      ],
    },
  },
};

export default nextConfig;
