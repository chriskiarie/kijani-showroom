import type { Metadata } from "next";
import { ProductHome } from "@/components/product/ProductHome";
import { ShopHome } from "@/components/ShopHome";
import { isProductSite } from "@/lib/site-mode";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return isProductSite ? <ProductHome /> : <ShopHome />;
}
