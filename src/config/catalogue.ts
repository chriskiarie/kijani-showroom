import { kits, type KitId } from "./kits";
import { PLINTH_HEIGHT, isShapeName } from "./shapes";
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
  /** A library shape name (see shapes.ts). Blank: the product hangs as a framed photo. */
  shape?: string;
  /** Hex colour for the shape, e.g. "#7a4b2a". */
  colour?: string;
};

export type CatalogueImage = { src: string; alt: string; width: number; height: number; credit: string; licence: string };

/** Frame height in metres; width follows the photo's aspect ratio. */
export const FRAME_HEIGHT = 0.72;

/**
 * Turns catalogue rows into products. A row with a known `shape` stands on the
 * next free floor plinth; every other row (or any row once the plinths are
 * full) hangs as a framed photo on the next free wall slot, in CSV order.
 * Throws if the wall slots run out.
 */
export function productsFromCatalogue(rows: CatalogueRow[], kit: KitId, shopName: string): Product[] {
  const { frameSlots, displaySlots } = kits[kit];
  let nextPlinth = 0;
  let nextFrame = 0;
  const plan = rows.map((row) => {
    if (row.shape && isShapeName(row.shape) && nextPlinth < displaySlots.length) return { row, plinth: nextPlinth++ };
    return { row, frame: nextFrame++ };
  });
  if (nextFrame > frameSlots.length) {
    throw new Error(
      `Catalogue needs ${nextFrame} wall slots but the "${kit}" kit only has ${frameSlots.length} ` +
        `(and ${displaySlots.length} floor plinths for products with a shape). Move ${nextFrame - frameSlots.length} to another room.`,
    );
  }
  return plan.map(({ row, plinth, frame }) => {
    const base = {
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
    };
    if (plinth !== undefined) {
      const slot = displaySlots[plinth];
      const [x, , z] = slot.position;
      return {
        ...base,
        hotspot: [x, PLINTH_HEIGHT + 1.05, z] as [number, number, number],
        inspectView: { theta: slot.rotationY, dist: 1.7 },
        model: { kind: "shape" as const, slot: plinth, shape: row.shape!, colour: row.colour || "#b9a98f" },
      };
    }
    const slot = frameSlots[frame!];
    const [x, y, z] = slot.position;
    return {
      ...base,
      // Hotspots float 0.85 m above the object centre (see inspectFocus).
      hotspot: [x, y + 0.85, z] as [number, number, number],
      inspectView: { theta: slot.rotationY, dist: 1.7 },
      model: { kind: "frame" as const, slot: frame! },
    };
  });
}
