import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/shop", "/about", "/contact", "/warranty", "/shipping", "/returns", "/privacy", "/terms"]
    .map((path) => ({ url: siteUrl + path }));
}
