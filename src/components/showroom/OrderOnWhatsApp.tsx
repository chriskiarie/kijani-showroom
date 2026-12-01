"use client";

import { useState } from "react";
import { activeClient } from "@/config/clients";
import { shop } from "@/config/brand";
import type { Product } from "@/config/shop";
import { track } from "@/lib/analytics";
import { formatPrice } from "@/lib/format";
import { orderLink } from "@/lib/whatsapp";

/**
 * Real clients: a link that opens WhatsApp with the order already typed.
 * The demo store has no real number, so it shows the message instead.
 */
export function OrderOnWhatsApp({
  product,
  shopName,
  from,
  className,
}: {
  product: Product;
  shopName?: string;
  from: "card" | "panel";
  className: string;
}) {
  const [preview, setPreview] = useState(false);
  const number = activeClient.commerce?.whatsapp ?? shop.whatsapp;
  const name = shopName ?? shop.name;

  if (number) {
    return (
      <a
        className={className}
        href={orderLink({ number, product, shopName: name, siteUrl: shop.siteUrl })}
        target="_blank"
        rel="noreferrer"
        onClick={() => track("whatsapp_click", { slug: product.slug, from })}
      >
        Order on WhatsApp
      </a>
    );
  }

  if (activeClient.id !== "demo") return null;

  return (
    <>
      <button type="button" className={className} onClick={() => setPreview((v) => !v)} aria-expanded={preview}>
        Order on WhatsApp (demo)
      </button>
      {preview ? (
        <p className="demo-order" role="status">
          In a real store this opens WhatsApp to the shop&apos;s own number with this message already
          typed:
          <q>
            Hi {name}, I&apos;d like to order the {product.name} ({formatPrice(product.price)}).
          </q>
        </p>
      ) : null}
    </>
  );
}
