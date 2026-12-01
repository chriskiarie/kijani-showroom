import Link from "next/link";
import { ProductFooter, ProductHeader } from "@/components/product/ProductHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { isProductSite } from "@/lib/site-mode";
import "@/app/product.css";

export default function NotFound() {
  return (
    <>
      {isProductSite ? <ProductHeader /> : <SiteHeader />}
      <main
        id="main"
        style={{ minHeight: "60vh", display: "grid", placeItems: "center", textAlign: "center", padding: "7rem 1.5rem 4rem" }}
      >
        <div>
          <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 500, fontSize: "clamp(2rem,5vw,3.4rem)", margin: 0 }}>
            That room does not exist.
          </h1>
          <p style={{ margin: "1rem 0 1.6rem", color: "var(--color-ink-muted)" }}>The page you asked for is not here.</p>
          <Link href="/" className={isProductSite ? "rx-btn" : "btn btn--primary"}>
            Back to the start
          </Link>
        </div>
      </main>
      {isProductSite ? <ProductFooter /> : <SiteFooter />}
    </>
  );
}
