import { headers } from "next/headers";

// Per-instance, in-memory limit. Use a shared store if you run several instances.
const hits = new Map<string, { n: number; reset: number }>();

async function allowVisitor(action: string, max: number, windowMs = 900_000) {
  const h = await headers();
  const ip = h.get("cf-connecting-ip") || h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",").pop()?.trim();
  // With no proxy address, visitors share one bucket, so it is much larger.
  const key = `${action}:${ip || "direct"}`;
  if (!ip) max *= 10;
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  const hit = hits.get(key);
  if (!hit || hit.reset < now) {
    hits.set(key, { n: 1, reset: now + windowMs });
    return true;
  }
  return ++hit.n <= max;
}

// Caps the whole site too, so changing addresses cannot flood it.
export async function allow(action: string, max: number) {
  const key = `${action}:all`, now = Date.now();
  let total = hits.get(key);
  if (!total || total.reset < now) hits.set(key, (total = { n: 0, reset: now + 900_000 }));
  return (await allowVisitor(action, max)) && ++total.n <= max * 20;
}
