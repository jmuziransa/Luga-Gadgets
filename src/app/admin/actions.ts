"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  adminAuth,
  enquiries,
  leads,
  settings,
} from "@/db/schema";
import {
  isSafeImageUrl,
  policies,
  slugifyCategory,
  validDate,
  settingsOf,
  months,
  discountOf,
  type Product,
  type Store,
} from "../catalog";
import { authorized, matches, readStore, token } from "../data";
import { logActivity } from "@/lib/activity";
import { hashPassword, verifyPassword } from "@/lib/password";
import { allow } from "@/lib/limit";
import { removeUnused, saveUploadedImage } from "@/lib/uploads";

export type ActionResult = { ok: boolean; message: string };

const str = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

async function writeStore(content: Store) {
  const db = await getDb();
  await db
    .insert(settings)
    .values({ id: 1, content })
    .onConflictDoUpdate({ target: settings.id, set: { content } });
}

function validateProduct(product: Product, categories: string[]) {
  if (!product || typeof product !== "object") return "Invalid product.";
  const name = str(product.name, 120);
  if (!name) return "Every product needs a name.";
  if (!categories.includes(product.category))
    return `Choose a category for “${name}”.`;
  if (!str(product.detail, 2000)) return `Add a description for “${name}”.`;
  if (!isSafeImageUrl(str(product.image, 2000)))
    return `Add an image URL or upload an image for “${name}”.`;
  if (!Array.isArray(product.variants) || !product.variants.length)
    return `Add at least one option for “${name}”.`;
  for (const variant of product.variants) {
    if (
      !Number.isSafeInteger(variant.ugx) ||
      variant.ugx <= 0 ||
      variant.ugx > 1_000_000_000_000
    )
      return `Enter a valid price (UGX) for every option of “${name}”.`;
    if (
      !Number.isSafeInteger(variant.stock) ||
      variant.stock < 0 ||
      variant.stock > 1_000_000
    )
      return `Enter a valid stock count for every option of “${name}”.`;
  }
  return null;
}

function sanitizeStore(content: Store): { store?: Store; error?: string } {
  if (!content || typeof content !== "object") return { error: "Invalid store data." };
  const rawCategories = Array.isArray(content.categories) ? content.categories : [];
  if (!rawCategories.length) return { error: "Add at least one category." };
  const categories: string[] = [];
  const seenCategories = new Set<string>();
  for (const raw of rawCategories) {
    const name = str(raw, 40);
    if (name.length < 2) return { error: "Category names need at least 2 characters." };
    const key = name.toLowerCase();
    if (seenCategories.has(key)) return { error: `Duplicate category: “${name}”.` };
    seenCategories.add(key);
    categories.push(name);
  }
  if (content.phone && !/^[1-9]\d{7,14}$/.test(content.phone))
    return { error: "Use a WhatsApp number with country code, digits only." };
  if (content.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content.email))
    return { error: "Use a valid order email address, or leave it blank." };
  if (Object.keys(policies).some((k) => !str(content.policies?.[k], 20000)))
    return { error: "Please complete every policy." };
  if (!Array.isArray(content.products) || !content.products.length)
    return { error: "Add at least one product to the store." };

  const ids = new Set<string>();
  const products: Product[] = [];
  for (const raw of content.products) {
    const id = str(raw.id, 100) || crypto.randomUUID();
    if (ids.has(id)) return { error: "Two products share the same id. Remove one and try again." };
    ids.add(id);
    const product: Product = {
      id,
      name: str(raw.name, 120),
      category: raw.category,
      detail: str(raw.detail, 2000),
      specs: typeof raw.specs === "string" ? raw.specs.trim().slice(0, 5000) : "",
      image: str(raw.image, 2000),
      featured: !!raw.featured,
      hidden: !!raw.hidden,
      warranty: months(raw.warranty),
      discount: discountOf(raw.discount),
      publishAt: validDate(raw.publishAt),
      variants: (Array.isArray(raw.variants) ? raw.variants : []).map((v) => ({
        colour: str(v?.colour, 60),
        size: str(v?.size, 60),
        ugx: Number(v?.ugx),
        stock: Number(v?.stock),
      })),
    };
    const error = validateProduct(product, categories);
    if (error) return { error };
    products.push(product);
  }
  return {
    store: {
      phone: str(content.phone, 20).replace(/[\s+-]/g, ""),
      email: str(content.email, 120),
      categories,
      policies: Object.fromEntries(
        Object.keys(policies).map((k) => [k, String(content.policies[k]).trim()]),
      ),
      products,
      hero: (Array.isArray(content.hero) ? content.hero : [])
        .filter((s) => s && (!s.id || ids.has(s.id)))
        .slice(0, 5)
        .map((s) => ({ id: s.id, title: str(s.title, 40), accent: str(s.accent, 40), text: str(s.text, 160), active: s.active !== false })),
      ...settingsOf(content),
      policyTitles: Object.fromEntries(
        Object.entries(policies).map(([k, v]) => [k, str(content.policyTitles?.[k], 80) || v]),
      ),
    },
  };
}

export async function login(password: string) {
  if (!(await allow("login", 8))) return "limited" as const;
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
    ok = false; // never fall back to the old password on a DB error
  }
  if (!ok) {
    await new Promise((r) => setTimeout(r, 800));
    return false;
  }
  const time = String(Date.now() + 28800000);
  (await cookies()).set("luga_admin", time + "." + (await token(time)), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 28800,
    path: "/",
  });
  await logActivity("signin", "Admin signed in");
  revalidatePath("/admin", "layout");
  return true;
}

export async function logout() {
  (await cookies()).delete("luga_admin");
  redirect("/admin");
}

export async function save(content: Store) {
  if (!(await authorized())) return "Session expired. Sign in again.";
  if (!content || typeof content !== "object") return "Invalid store data.";
  // Categories and products save immediately on their own pages, so publishing
  // policies or contact settings must not overwrite newer catalog changes with
  // the copy this page loaded earlier.
  const current = await readStore();
  const result = sanitizeStore({
    ...current,
    phone: content.phone,
    email: content.email,
    policies: content.policies,
    policyTitles: content.policyTitles,
    hero: content.hero,
    callPhone: content.callPhone,
    rate: content.rate,
    shareImage: content.shareImage,
  });
  if (!result.store) return result.error || "Please check the store details.";
  await writeStore(result.store);
  await logActivity(
    "publish",
    `Store published — ${result.store.products.filter((p) => !p.hidden).length} products live`,
  );
  revalidatePath("/", "layout");
  return "Changes published.";
}

// --- Categories ------------------------------------------------------------

export async function saveCategory(input: {
  name: string;
  originalName?: string;
}): Promise<ActionResult> {
  if (!(await authorized()))
    return { ok: false, message: "Session expired. Sign in again." };
  const name = str(input?.name, 40);
  if (name.length < 2)
    return { ok: false, message: "Category names need at least 2 characters." };
  const originalName = str(input?.originalName, 40);
  const store = await readStore();
  const duplicate = store.categories.some(
    (c) =>
      c.toLowerCase() === name.toLowerCase() &&
      c.toLowerCase() !== originalName.toLowerCase(),
  );
  if (duplicate)
    return { ok: false, message: `A category called “${name}” already exists.` };
  const slug = slugifyCategory(name);
  const slugClash = store.categories.some(
    (c) =>
      c.toLowerCase() !== originalName.toLowerCase() &&
      slugifyCategory(c) === slug,
  );
  if (slugClash)
    return {
      ok: false,
      message: `“${name}” would share a page address with another category. Use a slightly different name.`,
    };

  if (originalName) {
    if (!store.categories.includes(originalName))
      return { ok: false, message: "That category no longer exists." };
    const categories = store.categories.map((c) =>
      c === originalName ? name : c,
    );
    const products = store.products.map((p) =>
      p.category === originalName ? { ...p, category: name } : p,
    );
    await writeStore({ ...store, categories, products, phoneCategories: store.phoneCategories?.map((c) => (c === originalName ? name : c)), warranties: Object.fromEntries(Object.entries(store.warranties ?? {}).map(([c, m]) => [c === originalName ? name : c, m])) });
    await logActivity("publish", `Category renamed: ${originalName} → ${name}`);
  } else {
    if (store.categories.length >= 60)
      return { ok: false, message: "You can have up to 60 categories." };
    await writeStore({ ...store, categories: [...store.categories, name] });
    await logActivity("publish", `Category added: ${name}`);
  }
  revalidatePath("/", "layout");
  return { ok: true, message: originalName ? `Renamed to “${name}”.` : `Added “${name}”.` };
}

export async function deleteCategory(name: string): Promise<ActionResult> {
  if (!(await authorized()))
    return { ok: false, message: "Session expired. Sign in again." };
  const store = await readStore();
  if (!store.categories.includes(name))
    return { ok: false, message: "That category no longer exists." };
  if (store.categories.length <= 1)
    return { ok: false, message: "Keep at least one category in the store." };
  const count = store.products.filter((p) => p.category === name).length;
  if (count)
    return {
      ok: false,
      message: `Move or delete the ${count} product${count === 1 ? "" : "s"} in “${name}” first.`,
    };
  await writeStore({
    ...store,
    categories: store.categories.filter((c) => c !== name),
  });
  await logActivity("publish", `Category removed: ${name}`);
  revalidatePath("/", "layout");
  return { ok: true, message: `Removed “${name}”.` };
}

// --- Products --------------------------------------------------------------

export async function saveProduct(
  input: Product,
  originalId?: string,
): Promise<ActionResult> {
  if (!(await authorized()))
    return { ok: false, message: "Session expired. Sign in again." };
  const store = await readStore();
  const product: Product = {
    id: str(input?.id, 100) || crypto.randomUUID(),
    name: str(input?.name, 120),
    category: str(input?.category, 40),
    detail: str(input?.detail, 2000),
    specs: typeof input?.specs === "string" ? input.specs.trim().slice(0, 5000) : "",
    image: str(input?.image, 2000),
    featured: !!input?.featured,
    hidden: !!input?.hidden,
    warranty: months(input?.warranty),
    discount: discountOf(input?.discount),
    publishAt: validDate(input?.publishAt),
    variants: (Array.isArray(input?.variants) ? input.variants : []).map(
      (v) => ({
        colour: str(v?.colour, 60),
        size: str(v?.size, 60),
        ugx: Number(v?.ugx),
        stock: Number(v?.stock),
      }),
    ),
  };
  const combos = new Set(product.variants.map((v) => `${v.colour}|${v.size}`.toLowerCase()));
  if (combos.size < product.variants.length)
    return { ok: false, message: "Two options are the same. Give them a different colour or size." };
  const error = validateProduct(product, store.categories);
  if (error) return { ok: false, message: error };

  const existingIndex = originalId
    ? store.products.findIndex((p) => p.id === originalId)
    : -1;
  if (originalId && existingIndex === -1)
    return { ok: false, message: "That product no longer exists." };
  if (
    store.products.some(
      (p, index) => p.id === product.id && index !== existingIndex,
    )
  )
    return { ok: false, message: "Another product already uses that id." };

  const products =
    existingIndex >= 0
      ? store.products.map((p, index) =>
          index === existingIndex ? product : p,
        )
      : [product, ...store.products];
  await writeStore({ ...store, products });
  await removeUnused(store.products[existingIndex]?.image, products);
  await logActivity("publish", `Product saved — ${product.name}`);
  revalidatePath("/", "layout");
  return { ok: true, message: `Saved “${product.name}”.` };
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  if (!(await authorized()))
    return { ok: false, message: "Session expired. Sign in again." };
  const store = await readStore();
  const product = store.products.find((p) => p.id === id);
  if (!product)
    return { ok: false, message: "That product no longer exists." };
  if (store.products.length <= 1)
    return { ok: false, message: "Keep at least one product in the store." };
  await writeStore({
    ...store,
    products: store.products.filter((p) => p.id !== id),
  });
  await removeUnused(product.image, store.products.filter((p) => p.id !== id));
  await logActivity("publish", `Product removed — ${product.name}`);
  revalidatePath("/", "layout");
  return { ok: true, message: `Removed “${product.name}”.` };
}

export async function uploadProductImage(formData: FormData) {
  if (!(await authorized()))
    return { ok: false as const, message: "Session expired. Sign in again." };
  const file = formData.get("file");
  if (!(file instanceof File))
    return { ok: false as const, message: "Choose an image file first." };
  try {
    return await saveUploadedImage(file);
  } catch {
    return { ok: false as const, message: "Could not save the image. Please try again." };
  }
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

// Publishes only what the Store screen edits, so newer product changes are kept.
export async function publishSettings(
  changes: Pick<Store, "phone" | "email" | "policies" | "policyTitles" | "hero" | "callPhone" | "rate" | "shareImage">,
) {
  const current = await readStore();
  return save({ ...current, ...changes });
}

export async function setCategorySettings(name: string, warranty: number, phone: boolean): Promise<ActionResult> {
  if (!(await authorized())) return { ok: false, message: "Session expired. Sign in again." };
  const store = await readStore();
  if (!store.categories.includes(name)) return { ok: false, message: "That category no longer exists." };
  const rest = (store.phoneCategories ?? []).filter((c) => c !== name);
  await writeStore({
    ...store,
    phoneCategories: phone ? [...rest, name] : rest,
    warranties: { ...store.warranties, [name]: months(warranty) ?? 0 },
  });
  revalidatePath("/", "layout");
  return { ok: true, message: `${name} saved.` };
}

// Ends every session, including this one.
export async function logoutAll() {
  if (await authorized()) await logActivity("signout", "Signed out of all devices");
  (await cookies()).delete("luga_admin");
  redirect("/admin");
}
