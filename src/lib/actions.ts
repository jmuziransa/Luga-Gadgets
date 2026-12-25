"use server";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { enquiries, leads } from "@/db/schema";
import { allow } from "./limit";
import { logActivity } from "./activity";

// Saves a contact-form enquiry for the admin dashboard. Returns true when the
// message was stored.
export async function createEnquiry(form: FormData) {
  const name = String(form.get("name") || "").trim().slice(0, 80);
  const contact = String(form.get("contact") || "").trim().slice(0, 80);
  const message = String(form.get("message") || "").trim().slice(0, 2000);
  if (form.get("website")) return true; // hidden field only bots fill in
  if (!name || !contact || !message) return false;
  if ((message.match(/https?:\/\//g)?.length ?? 0) > 2) return false;
  if (!(await allow("enquiry", 10))) return "limited" as const;
  try {
    const db = await getDb();
    await db.insert(enquiries).values({ name, contact, message });
    await logActivity("enquiry", `New enquiry from ${name}\nContact: ${contact}\n${message}`);
    return true;
  } catch {
    return false;
  }
}

// Records an order intent (Order via WhatsApp / Email click). Fire-and-forget:
// it must never block the order link itself.
export async function captureLead(info: {
  kind: string;
  items: string;
  total: string;
}) {
  const kind = info.kind === "email" ? "email" : "whatsapp";
  const items = (info.items || "").trim().slice(0, 2000);
  if (!items || !(await allow("lead", 20))) return;
  try {
    const db = await getDb();
    await db.insert(leads).values({
      kind,
      items,
      total: (info.total || "").slice(0, 40),
    });
    await logActivity("lead", `Order intent via ${kind}\n${items}\nTotal: ${(info.total || "").slice(0, 40)}`);
  } catch {
    // Silent by design.
  }
}

// Counts a page view or an empty search. Nothing identifies the visitor.
export async function track(key: string) {
  if (!/^(\/(?!admin)[\w\-/%.]{0,80}|search:[\p{L}\p{N} .-]{2,40})$/u.test(key)) return;
  if (!(await allow("track", 200))) return;
  try {
    const db = await getDb();
    await db.execute(sql`INSERT INTO stats (key) VALUES (${key}) ON CONFLICT (day, key) DO UPDATE SET n = stats.n + 1`);
  } catch {
    // Statistics must never break a page.
  }
}
