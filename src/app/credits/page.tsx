import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { shop } from "@/config/brand";
import { ProductFooter, ProductHeader } from "@/components/product/ProductHeader";
import { isProductSite } from "@/lib/site-mode";
import "@/app/product.css";

export const metadata: Metadata = {
  title: "Credits & licences",
  description: "Every photograph, 3D model, texture, font and tool used in the Kijani House demo.",
};

const MODELS = [
  { name: "Ceramic vase 01", slug: "ceramic_vase_01" },
  { name: "Mid-century lounge chair", slug: "mid_century_lounge_chair" },
  { name: "Brass candleholders", slug: "brass_candleholders" },
  { name: "Ceramic pot", slug: "ceramic_pot" },
  { name: "Calathea orbifolia", slug: "calathea_orbifolia_01" },
];

export default function CreditsPage() {
  return (
    <>
      {isProductSite ? <ProductHeader /> : <SiteHeader />}
      <main className="credits-page">
        <p className="eyebrow">Credits &amp; licences</p>
        <h1>Everything in the room, and who made it.</h1>
        <p>
          {isProductSite ? "The two demo stores on this site are concept showrooms built to demonstrate" : "This is a concept showroom built to demonstrate"} a scroll-driven 3D retail experience. The
          shop, the people and the makers are fictional; the photography, models and type are real
          and used under the licences below.
        </p>

        <div className="credits-table">
          {shop.credits.map((credit) => (
            <div className="credits-table__row" key={credit.item}>
              <strong>{credit.item}</strong>
              <span>{credit.creator}</span>
              <span>
                {credit.licence} ·{" "}
                <a href={credit.url} target="_blank" rel="noreferrer">
                  source
                </a>
              </span>
            </div>
          ))}
        </div>

        <h2>3D models &amp; environment</h2>
        <ul>
          {MODELS.map((model) => (
            <li key={model.slug}>
              {model.name} — Poly Haven, CC0.{" "}
              <a href={`https://polyhaven.com/a/${model.slug}`} target="_blank" rel="noreferrer">
                polyhaven.com/a/{model.slug}
              </a>
            </li>
          ))}
          <li>
            HDRI: Spruit Sunrise, Greg Zaal / Poly Haven, CC0.{" "}
            <a href="https://polyhaven.com/a/spruit_sunrise" target="_blank" rel="noreferrer">
              polyhaven.com/a/spruit_sunrise
            </a>
          </li>
          <li>
            Herringbone parquet floor texture — Poly Haven, CC0.{" "}
            <a href="https://polyhaven.com/a/herringbone_parquet" target="_blank" rel="noreferrer">
              polyhaven.com/a/herringbone_parquet
            </a>
          </li>
          <li>
            All other geometry — plinth, console, shelving, door, facade, planting, frames — is
            procedurally modelled for this demo.
          </li>
        </ul>

        <h2>Photography &amp; type</h2>
        <ul>
          <li>
            Product and interior photography from Pexels, used under the{" "}
            <a href="https://www.pexels.com/license/" target="_blank" rel="noreferrer">
              Pexels License
            </a>
            . Individual photographers are credited on each image and in the table above.
          </li>
          <li>
            Fraunces by Undercase Type, Manrope by Mikhail Sharanda, Syne by Bonjour Monde and Instrument Serif by Rodrigo Fuenzalida and Jordan Egstad, all under the SIL Open Font
            License 1.1. Fonts are self-hosted as woff2 subsets.
          </li>
          <li>
            Built with Next.js, React Three Fiber, drei, three.js and Turbopack.
            Models compressed with gltf-transform (Meshopt + WebP).
          </li>
        </ul>

        <h2>No affiliation</h2>
        <ul>
          <li>
            The demo stores are fictional. They are not affiliated with any real retailer, and no
            real orders or payments are processed.
          </li>
        </ul>

        <p style={{ marginTop: "2rem" }}>
          <Link href="/">{isProductSite ? "← Back to RX Engine" : "← Back to the showroom"}</Link>
        </p>
      </main>
      {isProductSite ? <ProductFooter /> : <SiteFooter />}
    </>
  );
}
