import type { ClientConfig } from "../client";
import { productsFromCatalogue, type CatalogueRow } from "../catalogue";
import { shop } from "../shop";
import rows from "./sample/showroom.json";

/**
 * A client built from a spreadsheet only: no hand-placed models.
 * Regenerate the JSON with:
 *   node scripts/import-catalogue.mjs sample data/sample/products.csv
 */
const brand = { ...shop, name: "Sample Shop", signText: "SAMPLE SHOP", products: [] as never[] };

export const sampleClient: ClientConfig = {
  id: "sample",
  brand,
  rooms: [
    {
      id: "showroom",
      kit: "boutique",
      label: brand.name,
      blurb: "Design shop",
      sign: { text: brand.signText, sub: "NAIROBI   ·   NEW IN" },
      zones: shop.zones,
      products: productsFromCatalogue(rows as CatalogueRow[], "boutique", brand.name),
    },
  ],
  commerce: { whatsapp: shop.whatsapp },
};
