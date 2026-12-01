import Link from "next/link";
import type { ReactNode } from "react";
import { shop } from "@/config/brand";
import { themeStyle } from "@/config/theme-style";
import { Mark } from "./Mark";
import { DemoOpened } from "./DemoOpened";
import "@/app/product.css";

/** Wraps a demo store with the demo shop's own colours and a bar back to the product site. */
export function DemoFrame({ children }: { children: ReactNode }) {
  return (
    <div className="demo-frame" style={themeStyle(shop.theme)}>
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
