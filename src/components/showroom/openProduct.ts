export const OPEN_PRODUCT_EVENT = "kijani:open-product";

/** Opens the product drawer from anywhere on the page. */
export function openProduct(slug: string) {
  window.dispatchEvent(new CustomEvent<string>(OPEN_PRODUCT_EVENT, { detail: slug }));
}
