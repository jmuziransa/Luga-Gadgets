"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  adminAuth,
  enquiries,
  leads,
  settings,
  staff,
} from "@/db/schema";
import { categories, policies, type Store } from "../catalog";
import { authorized, matches, token } from "../data";
import { logActivity } from "@/lib/activity";
import { hashPassword, verifyPassword } from "@/lib/password";

export async function login(password: string) {
  let ok = false;
  try {
    const db = await getDb();
    const row = (await db.select().from(adminAuth).limit(1))[0];
    // A password set from the dashboard replaces the ADMIN_PASSWORD env value.
    ok = row
      ? verifyPassword(password, row.pwHash)
      : !!process.env.ADMIN_PASSWORD &&
        matches(password, process.env.ADMIN_PASSWORD);
  } catch {
    ok =
      !!process.env.ADMIN_PASSWORD &&
      matches(password, process.env.ADMIN_PASSWORD);
  }
  if (!ok) {
    await new Promise((r) => setTimeout(r, 800));
    return false;
  }
  const time = String(Date.now() + 28800000);
  (await cookies()).set("luga_admin", time + "." + token(time), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 28800,
    path: "/",
  });
  await logActivity("signin", "Admin signed in");
  return true;
}

export async function logout() {
  (await cookies()).delete("luga_admin");
}

export async function save(content: Store) {
  if (!(await authorized())) return "Session expired. Sign in again.";
  if (content.phone && !/^[1-9]\d{7,14}$/.test(content.phone))
    return "Use a WhatsApp number with country code, digits only.";
  if (content.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content.email))
    return "Use a valid order email address, or leave it blank.";
  if (Object.keys(policies).some((k) => !content.policies[k]?.trim()))
    return "Please complete every policy.";
  if (
    !content.products.length ||
    content.products.some(
      (p) =>
        !p.name.trim() ||
        !categories.includes(p.category) ||
        !p.detail.trim() ||
        !p.image.match(/^(https:\/\/|\/[\w-])/) ||
        !p.variants.length ||
        p.variants.some(
          (v) =>
            !Number.isSafeInteger(v.ugx) ||
            v.ugx <= 0 ||
            !Number.isSafeInteger(v.stock) ||
            v.stock < 0,
        ),
    )
  )
    return "Add at least one product and check names, descriptions, image URLs, prices and stock.";
  const db = await getDb();
  await db
    .insert(settings)
    .values({ id: 1, content })
    .onConflictDoUpdate({ target: settings.id, set: { content } });
  await logActivity(
    "publish",
    `Store published — ${content.products.filter((p) => !p.hidden).length} products live`,
  );
  revalidatePath("/", "layout");
  return "Changes published.";
}

// --- Enquiries -------------------------------------------------------------

export async function setEnquiryStatus(id: number, status: string) {
  if (!(await authorized())) return;
  if (!["new", "read", "replied"].includes(status)) return;
  const db = await getDb();
  await db.update(enquiries).set({ status }).where(eq(enquiries.id, id));
  revalidatePath("/admin/enquiries");
}

export async function deleteEnquiry(id: number) {
  if (!(await authorized())) return;
  const db = await getDb();
  await db.delete(enquiries).where(eq(enquiries.id, id));
  revalidatePath("/admin/enquiries");
}

// --- Leads -----------------------------------------------------------------

export async function setLeadStatus(id: number, status: string) {
  if (!(await authorized())) return;
  if (!["new", "contacted", "won", "lost"].includes(status)) return;
  const db = await getDb();
  await db.update(leads).set({ status }).where(eq(leads.id, id));
  revalidatePath("/admin/leads");
}

export async function deleteLead(id: number) {
  if (!(await authorized())) return;
  const db = await getDb();
  await db.delete(leads).where(eq(leads.id, id));
  revalidatePath("/admin/leads");
}

// --- Staff -----------------------------------------------------------------

export async function saveStaff(member: {
  id?: number;
  name: string;
  role: string;
  phone: string;
  email: string;
  active: boolean;
}) {
  if (!(await authorized())) return "Session expired. Sign in again.";
  const name = member.name.trim().slice(0, 60);
  const role = member.role.trim().slice(0, 40);
  if (!name || !role) return "Add a name and a role.";
  const values = {
    name,
    role,
    phone: member.phone.trim().slice(0, 40),
    email: member.email.trim().slice(0, 80),
    active: member.active,
  };
  const db = await getDb();
  if (member.id) {
    await db.update(staff).set(values).where(eq(staff.id, member.id));
  } else {
    await db.insert(staff).values(values);
  }
  await logActivity("staff", `Staff saved: ${name} (${role})`);
  revalidatePath("/admin/staff");
  return `Saved ${name}.`;
}

export async function toggleStaff(id: number, active: boolean) {
  if (!(await authorized())) return;
  const db = await getDb();
  await db.update(staff).set({ active }).where(eq(staff.id, id));
  revalidatePath("/admin/staff");
}

export async function deleteStaff(id: number) {
  if (!(await authorized())) return;
  const db = await getDb();
  await db.delete(staff).where(eq(staff.id, id));
  revalidatePath("/admin/staff");
}

// --- Account ---------------------------------------------------------------

export async function changePassword(current: string, next: string) {
  if (!(await authorized())) return "Session expired. Sign in again.";
  if (next.length < 8)
    return "Use at least 8 characters for the new password.";
  let ok = false;
  const db = await getDb();
  const row = (await db.select().from(adminAuth).limit(1))[0];
  ok = row
    ? verifyPassword(current, row.pwHash)
    : !!process.env.ADMIN_PASSWORD &&
      matches(current, process.env.ADMIN_PASSWORD);
  if (!ok) return "The current password is not correct.";
  await db
    .insert(adminAuth)
    .values({ id: 1, pwHash: hashPassword(next) })
    .onConflictDoUpdate({
      target: adminAuth.id,
      set: { pwHash: hashPassword(next) },
    });
  await logActivity("password", "Admin password changed");
  return "Password updated. Use it the next time you sign in.";
}
