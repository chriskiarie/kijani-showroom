import { shop, type Product } from "./shop";

/** Every product that can be inspected in any room. */
export const allProducts: Product[] = [...shop.products];

export function findProduct(slug: string | null | undefined) {
  return slug ? (allProducts.find((product) => product.slug === slug) ?? null) : null;
}
