import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { shop } from "@/config/shop";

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
      <SiteHeader />
      <main className="credits-page">
        <p className="eyebrow">Credits &amp; licences</p>
        <h1>Everything in the room, and who made it.</h1>
        <p>
          This is a concept showroom built to demonstrate a scroll-driven 3D retail experience. The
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
            Fraunces by Undercase Type and Manrope by Mikhail Sharanda, both under the SIL Open Font
            License 1.1. Fonts are self-hosted as woff2 subsets.
          </li>
          <li>
            Built with Next.js, React Three Fiber, drei, three.js, GSAP/ScrollTrigger and Turbopack.
            Models compressed with gltf-transform (Meshopt + WebP).
          </li>
        </ul>

        <h2>No affiliation</h2>
        <ul>
          <li>
            This is a portfolio demonstration. It is not affiliated with any real retailer, and no
            real orders or payments are processed.
          </li>
        </ul>

        <p style={{ marginTop: "2rem" }}>
          <Link href="/">← Back to the showroom</Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
