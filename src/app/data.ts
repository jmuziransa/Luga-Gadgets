import { getDb } from "@/db";
import { settings } from "@/db/schema";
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
export function token(time: string) {
  return createHmac("sha256", process.env.ADMIN_PASSWORD!)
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
    matches(token(time), signature || "")
  );
}
