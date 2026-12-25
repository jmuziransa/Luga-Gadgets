import { headers } from "next/headers";

// SITE_URL wins; otherwise use the address the visitor is actually on, so link
// previews work on a temporary tunnel and on the real domain alike.
export async function siteUrl() {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const asked = h.get("x-forwarded-host") || h.get("host") || "";
  // Only trust local and temporary-tunnel names; a real domain needs SITE_URL.
  const host = /^(localhost|127\.0\.0\.1)(:\d+)?$|^[a-z0-9-]+\.trycloudflare\.com$/.test(asked) ? asked : "localhost:3000";
  const proto = h.get("x-forwarded-proto")?.split(",")[0] || "http";
  return `${proto}://${host}`;
}
