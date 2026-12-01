import Link from "next/link";
import { product } from "@/config/product";
import { Mark } from "./Mark";

export function ProductHeader() {
  return (
    <header className="rx-header">
      <Link className="rx-brand" href="/" aria-label={`${product.name} home`}>
        <Mark size={52} />
        <span>{product.name}</span>
      </Link>
      <nav className="rx-nav" aria-label="Primary">
        <Link href="/#how">How it works</Link>
        <Link href="/#demos">Demos</Link>
        <Link href="/#pricing">Pricing</Link>
        <Link href="/#faq">FAQ</Link>
      </nav>
      <Link className="rx-btn rx-btn--small" href="/#contact">
        Request a preview
      </Link>
    </header>
  );
}

export function ProductFooter() {
  return (
    <footer className="rx-footer">
      <div className="rx-footer__brand">
        <Link className="rx-brand" href="/">
          <Mark size={48} />
          <span>{product.name}</span>
        </Link>
        <p>{product.tagline}</p>
      </div>
      <nav aria-label="Footer">
        <Link href="/#how">How it works</Link>
        <Link href="/demo/boutique/">Boutique demo</Link>
        <Link href="/demo/store/">Clothing store demo</Link>
        <Link href="/#pricing">Pricing</Link>
        <Link href="/admin/">Catalogue editor</Link>
        <Link href="/credits/">Credits &amp; licences</Link>
      </nav>
      <p className="rx-footer__fine">
        The demo stores, Kijani House and Mtaani Supply Co., are fictional. Their products cannot be
        bought and their details are not real.
      </p>
    </footer>
  );
}
