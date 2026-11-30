import type { MetadataRoute } from "next";
import { shop } from "@/config/brand";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${shop.siteUrl}/`,
      lastModified: new Date("2026-11-27"),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
