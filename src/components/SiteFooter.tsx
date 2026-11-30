import Link from "next/link";
import { shop } from "@/config/brand";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__top">
        <div>
          <p className="eyebrow">Kijani House</p>
          <p className="site-footer__statement">{shop.strapline}</p>
        </div>
        <address>
          {shop.address.line1}
          <br />
          {shop.address.line2}
          <br />
          {shop.address.country}
          <br />
          <a href={`tel:${shop.phoneHref}`}>{shop.phone}</a>
          <br />
          <a href={`mailto:${shop.email}`}>{shop.email}</a>
        </address>
        <nav aria-label="Footer">
          <a href="#about">About</a>
          <a href="#collection">Collection</a>
          <a href="#visit">Visit</a>
          <a href="#faq">FAQ</a>
          <a href={shop.instagram} rel="noreferrer">
            Instagram
          </a>
          <Link href="/credits/" prefetch={false}>Credits &amp; licences</Link>
        </nav>
      </div>
      <div className="site-footer__bottom">
        <p>
          © {new Date().getFullYear()} {shop.legalName}. Concept showroom demo — no real orders are
          processed.
        </p>
        <p>
          Photography via Pexels · 3D models &amp; HDRI by Poly Haven (CC0) · Type under the SIL Open
          Font License.
        </p>
      </div>
    </footer>
  );
}
