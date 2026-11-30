import { activeClient } from "./clients";
import type { Product, Vec3 } from "./shop";

/** Every product that can be inspected in any room. */
export const allProducts: Product[] = activeClient.rooms.flatMap((room) => room.products);

export function findProduct(slug: string | null | undefined) {
  return slug ? (allProducts.find((product) => product.slug === slug) ?? null) : null;
}

/**
 * The point the inspect camera looks at. Hotspots float about 85 cm above the
 * object they label, so the object's centre sits just below them.
 */
export function inspectFocus(product: Product): Vec3 {
  const [x, y, z] = product.hotspot;
  return [x, Math.max(0.2, y - 0.85), z];
}
