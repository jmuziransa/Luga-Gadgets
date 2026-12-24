import { leads } from "@/db/schema";
import { resolveHero } from "./catalog";
import { getDb } from "@/db";
import { adminAuth, settings } from "@/db/schema";
import { initial, normalizeStore } from "./catalog";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";
export async function readStore() {
  try {
    const db = await getDb();
    const stored = (await db.select().from(settings).limit(1))[0]?.content;
    return stored ? normalizeStore(stored) : initial;
  } catch (error) {
    console.error("Database unavailable, serving the built-in catalog:", error);
    return initial;
  }
}
export async function token(time: string) {
  const db = await getDb();
  const row = (await db.select().from(adminAuth).limit(1))[0];
  return createHmac("sha256", process.env.ADMIN_PASSWORD! + (row?.pwHash ?? ""))
    .update("luga:" + time)
    .digest("hex");
}
export function matches(x: string, y: string) {
  const a = Buffer.from(x),
    b = Buffer.from(y);
  return a.length === b.length && timingSafeEqual(a, b);
}
export async function authorized() {
  const [time, signature] = (
    (await cookies()).get("luga_admin")?.value || ""
  ).split(".");
  return (
    !!process.env.ADMIN_PASSWORD &&
    Number(time) > Date.now() &&
    matches(await token(time).catch(() => ""), signature || "")
  );
}

// What shoppers see: no hidden or not-yet-released products, banner resolved.
export async function readPublicStore() {
  const store = await readStore();
  const products = store.products.filter(
    (p) => !p.hidden && !(p.publishAt && Date.parse(p.publishAt) > Date.now()),
  );
  let orders: string[] = [];
  try {
    const db = await getDb();
    orders = (await db.select({ items: leads.items }).from(leads).limit(500)).map((r) => r.items);
  } catch {}
  return { ...store, products, hero: resolveHero(store.hero, products, orders) };
}
