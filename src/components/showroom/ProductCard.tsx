"use client";

import { formatPrice } from "@/lib/format";
import type { Product } from "@/config/shop";
import { shop } from "@/config/brand";
import { activeClient } from "@/config/clients";
import { track } from "@/lib/analytics";
import { orderLink } from "@/lib/whatsapp";
import { openProduct } from "./openProduct";

export function ProductCard({ product, index }: { product: Product; index: number }) {
  const image = product.images[0];
  const number = activeClient.commerce?.whatsapp ?? shop.whatsapp;
  return (
    <article className="product-card">
      <button
        type="button"
        className="product-card__media"
        onClick={() => openProduct(product.slug)}
        aria-label={`View ${product.name}, ${formatPrice(product.price)}`}
      >
        <img
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading={index > 1 ? "lazy" : "eager"}
          decoding="async"
        />
        <span className="product-card__badge">{product.category}</span>
      </button>
      <div className="product-card__body">
        <div className="product-card__row">
          <h3>{product.name}</h3>
          <span className="product-card__price">{formatPrice(product.price)}</span>
        </div>
        <p className="product-card__desc">{product.description}</p>
        <button type="button" className="product-card__link" onClick={() => openProduct(product.slug)}>
          View the piece
        </button>
        {number ? (
          <a
            className="product-card__link"
            href={orderLink({ number, product, shopName: shop.name, siteUrl: shop.siteUrl })}
            target="_blank"
            rel="noreferrer"
            onClick={() => track("whatsapp_click", { slug: product.slug, from: "card" })}
          >
            Order on WhatsApp
          </a>
        ) : null}
      </div>
    </article>
  );
}
