import Link from "next/link";
import { shop } from "@/config/brand";

export function SiteHeader() {
  return (
    <header className="site-header">
      <a className="site-header__brand" href="#top" aria-label={`${shop.name} — back to top`}>
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 40 40" width="34" height="34">
            <rect width="40" height="40" rx="9" fill="currentColor" />
            <path d="M20 31V18" stroke="var(--color-surface)" strokeWidth="2" strokeLinecap="round" />
            <path d="M20 21c0-6 4-10 10-10 0 6-4 10-10 10Z" fill="var(--color-surface)" />
            <path d="M19 25c-5 0-9-3-9-8 5 0 9 3 9 8Z" fill="var(--color-cream)" />
          </svg>
        </span>
        <span className="site-header__wordmark">
          <span>{shop.name}</span>
          <small>{shop.city}</small>
        </span>
      </a>
      <nav className="site-header__nav" aria-label="Primary">
        <a href="#showroom-experience">Showroom</a>
        <a href="#collection">Collection</a>
        <a href="#about">About</a>
        <a href="#visit">Visit</a>
      </nav>
      <a className="site-header__cta" href="#visit">
        Enquire
      </a>
      <Link className="site-header__credits" href="/credits/" prefetch={false}>
        Credits
      </Link>
    </header>
  );
}
