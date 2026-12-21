import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Portable production bundle (.next/standalone) for container deploys.
  output: "standalone",
  // PGlite ships a WASM build; keep it as a runtime dependency, not bundled.
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default nextConfig;
