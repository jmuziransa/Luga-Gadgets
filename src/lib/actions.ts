"use server";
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
  if (!name || !contact || !message) return false;
  if (!(await allow("enquiry", 5))) return "limited" as const;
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
