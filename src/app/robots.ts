import type { MetadataRoute } from "next";
import { shop } from "@/config/brand";
import { isProductSite, productUrl } from "@/lib/site-mode";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const base = isProductSite ? productUrl : shop.siteUrl;
  return {
    rules: [{ userAgent: "*", ...(process.env.NEXT_PUBLIC_INDEXABLE === "1" ? { allow: "/" } : { disallow: "/" }) }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
