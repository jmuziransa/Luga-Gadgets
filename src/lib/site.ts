import { headers } from "next/headers";

// SITE_URL wins; otherwise use the address the visitor is actually on, so link
// previews work on a temporary tunnel and on the real domain alike.
export async function siteUrl() {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto")?.split(",")[0] || "http";
  return `${proto}://${host}`;
}
