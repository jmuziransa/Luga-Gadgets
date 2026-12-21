"use server";
import { cookies } from "next/headers";
import { getDb } from "@/db";
import { settings } from "@/db/schema";
import { categories, policies, type Store } from "../catalog";
import { authorized, matches, token } from "../data";
import { revalidatePath } from "next/cache";
export async function login(password: string) {
  if (
    !process.env.ADMIN_PASSWORD ||
    !matches(password, process.env.ADMIN_PASSWORD)
  ) {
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
  return true;
}
export async function logout() {
  (await cookies()).delete("luga_admin");
}
export async function save(content: Store) {
  if (!(await authorized())) return "Session expired. Sign in again.";
  if (content.phone && !/^[1-9]\d{7,14}$/.test(content.phone))
    return "Use a WhatsApp number with country code, digits only.";
  if (Object.keys(policies).some((k) => !content.policies[k]?.trim()))
    return "Please complete every policy.";
  if (
    !content.products.length ||
    content.products.some(
      (p) =>
        !p.name.trim() ||
        !categories.includes(p.category) ||
        !Number.isSafeInteger(p.price) ||
        p.price <= 0 ||
        !p.image.match(/^(https:\/\/|\/[\w-])/),
    )
  )
    return "Add at least one product and check names, prices and image URLs.";
  const db = await getDb();
  await db
    .insert(settings)
    .values({ id: 1, content })
    .onConflictDoUpdate({ target: settings.id, set: { content } });
  revalidatePath("/", "layout");
  return "Changes published.";
}
