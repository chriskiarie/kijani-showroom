import type { ClientConfig } from "../client";
import { productsFromCatalogue, type CatalogueRow } from "../catalogue";
import { shop } from "../shop";
import rows from "./sample/showroom.json";

/**
 * A client built from a spreadsheet only: no hand-placed models.
 * Regenerate the JSON with:
 *   node scripts/import-catalogue.mjs sample data/sample/products.csv
 */
const brand = {
  ...shop,
  name: "Sample Shop",
  signText: "SAMPLE SHOP",
  legalName: "Sample Shop Limited",
  shortName: "Sample",
  description: "A sample client built from a spreadsheet to show how fast a new shop goes live.",
  longDescription: "Sample Shop is a placeholder client. Replace this text, the contact details and the products with the real shop's own.",
  metaTitle: "Sample Shop — a 3D showroom built from a spreadsheet",
  metaDescription: "A sample 3D shop built from a CSV: walk in, look around, enquire.",
  products: [] as never[],
  copy: {
    ...shop.copy,
    keywords: ["sample shop", "3D showroom"],
    priceRange: "KES 4,200–48,500",
    hero: {
      ...shop.copy.hero,
      kickerTags: "Home · Furniture",
      titleBefore: "A new shop,",
      titleEmphasis: "built from",
      titleAfter: "a spreadsheet.",
      imageTag: "Your products, on your walls",
    },
    collection: {
      ...shop.copy.collection,
      titleLine1: "Three things,",
      titleLine2: "straight from the CSV.",
      intro: "Every product, price and photo on this page came from one spreadsheet.",
    },
    gallery: { eyebrow: "The collection, flat", title: "Three things, from a spreadsheet.", intro: "The same products, laid out flat for devices that cannot run the 3D room." },
    about: {
      ...shop.copy.about,
      title: "Small shop, quick setup.",
      secondParagraph: "Replace this paragraph with the shop's own story.",
      stats: [{ value: "3", label: "Products" }, { value: "years", label: "Years trading" }, { value: "1", label: "Room" }],
    },
  },
};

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
