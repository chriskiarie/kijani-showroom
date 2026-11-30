import { activeClient } from "./clients";

/**
 * The active client's brand, plus its first room's products (what the 2D
 * page and the gallery fallback list). Import this, not "./shop", for values.
 */
export const shop = {
  ...activeClient.brand,
  products: activeClient.rooms[0].products,
};
