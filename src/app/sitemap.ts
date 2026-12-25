import { slugifyCategory } from "@/app/catalog";
import type { MetadataRoute } from "next";
import { readPublicStore } from "@/app/data";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = (await readPublicStore()).products
    .filter((p) => !p.hidden)
    .map((p) => `/product/${encodeURIComponent(p.id)}`);
  const categories = (await readPublicStore()).categories.map((c) => `/category/${slugifyCategory(c)}`);
  const base = await siteUrl();
  return ["", "/shop", "/about", "/contact", "/warranty", "/shipping", "/returns", "/privacy", "/terms", ...products, ...categories]
    .map((path) => ({ url: base + path }));
}
