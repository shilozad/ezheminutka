import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteConfig.siteUrl) return [];
  return ["", "/gallery", "/news", "/booking", "/contacts", "/privacy"].map((path) => ({
    url: `${siteConfig.siteUrl}${path}`,
  }));
}
