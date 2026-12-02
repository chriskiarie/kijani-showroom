/**
 * The stand-in shape library. A product with a `shape` column stands in the
 * room as one of these, in the product's colour. The shape is illustrative;
 * the product panel always shows the client's real photos.
 * scripts/import-catalogue.mjs keeps its own copy of the names: keep them in sync.
 */
export const SHAPE_NAMES = ["vase", "bowl", "mug", "bottle", "jar", "book", "box", "lamp", "cushion", "basket"] as const;
export type ShapeName = (typeof SHAPE_NAMES)[number];

export function isShapeName(value: string): value is ShapeName {
  return (SHAPE_NAMES as readonly string[]).includes(value);
}

/** Height of the plinth top in metres. */
export const PLINTH_HEIGHT = 0.85;
