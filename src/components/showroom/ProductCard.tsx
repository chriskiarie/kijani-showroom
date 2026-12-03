"use client";

import { formatPrice } from "@/lib/format";
import type { Product } from "@/config/shop";
import { OrderOnWhatsApp } from "./OrderOnWhatsApp";
import { openProduct } from "./openProduct";

export function ProductCard({ product, index }: { product: Product; index: number }) {
  const image = product.images[0];
  return (
    <article className="product-card">
      <button
        type="button"
        className="product-card__media"
        onClick={() => openProduct(product.slug)}
        aria-label={`View ${product.name}, ${formatPrice(product.price)}`}
      >
        {image ? (
          <img
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            loading={index > 1 ? "lazy" : "eager"}
            decoding="async"
          />
        ) : (
          // No photo yet: the room's 3D model carries this product, so show its initial set large.
          <span className="product-card__ph" aria-hidden="true">
            {product.name.trim().charAt(0)}
          </span>
        )}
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
        <OrderOnWhatsApp product={product} from="card" className="product-card__link" />
      </div>
    </article>
  );
}
