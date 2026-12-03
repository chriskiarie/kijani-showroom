import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { shop } from "@/config/brand";
import { themeStyle } from "@/config/theme-style";
import { Mark } from "./Mark";
import { DemoOpened } from "./DemoOpened";
import "@/app/product.css";

/** Wraps a demo store with the demo shop's own colours and a bar back to the product site. */
export function DemoFrame({ children }: { children: ReactNode }) {
  return (
    <div className="demo-frame" style={{
        ...themeStyle(shop.theme),
        // The demo shells wear the RX Engine palette: black, white, yellow.
        "--color-bg": "#ffffff",
        "--color-surface": "#ffffff",
        "--color-ink": "#0a0a0a",
        "--color-ink-muted": "#545454",
        "--color-line": "#0a0a0a",
        "--color-accent": "#0a0a0a",
        "--color-accent-deep": "#0a0a0a",
      } as CSSProperties}>
      <div className="demo-bar" role="region" aria-label="Demo notice">
        <Link href="/" className="demo-bar__brand">
          <Mark size={28} />
          <strong>RX Engine</strong>
        </Link>
        <span>Demo store. The business, products and prices are fictional.</span>
        <div>
          <Link href="/demo/boutique/">Boutique</Link>
          <Link href="/demo/store/">Clothing store</Link>
          <Link className="demo-bar__cta" href="/#contact">
            Get one for your shop
          </Link>
        </div>
      </div>
      <DemoOpened />
      {children}
    </div>
  );
}
