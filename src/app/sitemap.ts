import type { MetadataRoute } from "next";
import { readPublicStore } from "@/app/data";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = (await readPublicStore()).products
    .filter((p) => !p.hidden)
    .map((p) => `/product/${encodeURIComponent(p.id)}`);
  const base = await siteUrl();
  return ["", "/shop", "/about", "/contact", "/warranty", "/shipping", "/returns", "/privacy", "/terms", ...products]
    .map((path) => ({ url: base + path }));
}
