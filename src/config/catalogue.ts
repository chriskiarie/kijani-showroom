import { kits, type KitId } from "./kits";
import type { Product } from "./shop";

/** One row of a client's imported catalogue (see scripts/import-catalogue.mjs). */
export type CatalogueRow = {
  slug: string;
  name: string;
  category: string;
  price: number;
  description: string;
  story: string;
  materials: string;
  dimensions: string;
  leadTime: string;
  /** One to six photos, main photo first. Older files carry a single `image`. */
  images?: CatalogueImage[];
  image?: CatalogueImage;
};

export type CatalogueImage = { src: string; alt: string; width: number; height: number; credit: string; licence: string };

/** Frame height in metres; width follows the photo's aspect ratio. */
export const FRAME_HEIGHT = 0.72;

/**
 * Turns catalogue rows into products hung on the kit's wall slots, in CSV
 * order. Throws if the room has fewer slots than products.
 */
export function productsFromCatalogue(rows: CatalogueRow[], kit: KitId, shopName: string): Product[] {
  const slots = kits[kit].frameSlots;
  if (rows.length > slots.length) {
    throw new Error(
      `Catalogue has ${rows.length} products but the "${kit}" kit only has ${slots.length} wall slots. ` +
        `Move ${rows.length - slots.length} to another room.`,
    );
  }
  return rows.map((row, index) => {
    const slot = slots[index];
    const [x, y, z] = slot.position;
    return {
      _type: "product" as const,
      slug: row.slug,
      name: row.name,
      shopName,
      category: row.category,
      price: row.price,
      currency: "KES" as const,
      description: row.description,
      story: row.story,
      materials: row.materials,
      dimensions: row.dimensions,
      leadTime: row.leadTime,
      images: row.images ?? (row.image ? [row.image] : []),
      // Hotspots float 0.85 m above the object centre (see inspectFocus).
      hotspot: [x, y + 0.85, z] as [number, number, number],
      inspectView: { theta: slot.rotationY, dist: 1.7 },
      model: { kind: "frame" as const, slot: index },
    };
  });
}
