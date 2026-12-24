import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  return {
    sitemap: `${await siteUrl()}/sitemap.xml`,
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/health", "/cart", "/wishlist"] },
  };
}
