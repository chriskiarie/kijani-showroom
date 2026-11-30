import type { ClientConfig } from "../client";
import { shop } from "../shop";
import { storeBrand, storeProducts, storeZones } from "../store";

/**
 * The demo client: Kijani House (boutique kit) plus Mtaani Supply Co.
 * (clothing-store kit). Copy this file to start a new client.
 */
export const demoClient: ClientConfig = {
  id: "demo",
  brand: shop,
  rooms: [
    {
      id: "showroom",
      kit: "boutique",
      label: shop.name,
      blurb: "Design shop",
      zones: shop.zones,
      products: shop.products,
    },
    {
      id: "store",
      kit: "clothing-store",
      label: storeBrand.name,
      blurb: "Clothing store",
      zones: storeZones,
      products: storeProducts,
    },
  ],
  commerce: { whatsapp: shop.whatsapp },
};
