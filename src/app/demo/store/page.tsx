import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DemoFrame } from "@/components/product/DemoFrame";
import { ShopHome } from "@/components/ShopHome";
import { isProductSite } from "@/lib/site-mode";

export const metadata: Metadata = {
  title: "Clothing store demo",
  robots: { index: false, follow: false },
};

export default function Page() {
  if (!isProductSite) redirect("/");
  return (
    <DemoFrame>
      <ShopHome initialRoom="store" />
    </DemoFrame>
  );
}
