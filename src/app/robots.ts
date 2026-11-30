import type { MetadataRoute } from "next";
import { shop } from "@/config/brand";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", disallow: "/" }],
    sitemap: `${shop.siteUrl}/sitemap.xml`,
    host: shop.siteUrl,
  };
}
