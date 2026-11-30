"use client";

import { shop } from "@/config/brand";
import { type Product } from "@/config/shop";
import { formatPrice } from "@/lib/format";
import type { Capability } from "@/lib/capability";

const REASONS: Record<NonNullable<Capability["reason"]>, string> = {
  "no-webgl": "This browser or device can't run WebGL, so we've laid the collection out flat.",
  "low-end": "To keep things light on this device, we're showing the collection as a gallery.",
  "reduced-motion": "Your reduced-motion preference is respected, so the room stays still.",
  forced: "You asked for the flat view.",
};

export function FallbackGrid({
  reason,
  onOpen,
}: {
  reason?: Capability["reason"];
  onOpen: (slug: string) => void;
}) {
  return (
    <div className="fallback">
      <div className="fallback__head">
        <div>
          <p className="eyebrow">The collection, flat</p>
          <h2>Four things worth living with.</h2>
        </div>
        <p>
          The same pieces, photographed in the daylight of the studio. Open any one to read its
          story, or come and see the room in person.
        </p>
      </div>

      <div className="fallback__note">
        <span>{reason ? REASONS[reason] : REASONS["no-webgl"]}</span>
        {reason !== "reduced-motion" ? (
          <a href="?view=3d">Try the 3D room →</a>
        ) : null}
      </div>

      <div className="fallback__grid">
        {shop.products.map((product: Product) => (
          <button
            type="button"
            className="fallback__card"
            key={product.slug}
            onClick={() => onOpen(product.slug)}
          >
            <img
              src={product.images[0].src}
              alt={product.images[0].alt}
              width={product.images[0].width}
              height={product.images[0].height}
              loading="lazy"
              decoding="async"
            />
            <span className="fallback__card-body">
              <strong>{product.name}</strong>
              <span>{formatPrice(product.price)}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
