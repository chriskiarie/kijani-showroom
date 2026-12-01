import type { MetadataRoute } from "next";
import { shop } from "@/config/brand";
import { isProductSite, productUrl } from "@/lib/site-mode";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = isProductSite ? productUrl : shop.siteUrl;
  const paths = isProductSite ? ["/", "/demo/boutique/", "/demo/store/", "/credits/"] : ["/"];
  return paths.map((path) => ({ url: `${base}${path}`, lastModified: new Date("2026-12-01"), changeFrequency: "monthly" as const, priority: path === "/" ? 1 : 0.6 }));
}
