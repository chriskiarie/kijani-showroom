import { shop, type Vec3, type Zone } from "./shop";
import { storeBrand, storeProducts, storeZones } from "./store";

/** Axis-aligned rectangle on the floor plane (x / z, metres). */
export type Rect = { x0: number; x1: number; z0: number; z1: number };

export type RoomId = "showroom" | "store";

export type RoomConfig = {
  id: RoomId;
  label: string;
  /** Short line for the room switcher. */
  blurb: string;
  /** First-person start: standing in the street, looking at the shopfront. */
  spawn: { x: number; z: number; yaw: number };
  /** Eye height in metres. */
  eye: number;
  /** World position the proximity door reacts to. */
  door: { x: number; z: number };
  /** Anything with z below this counts as "inside". */
  insideZ: number;
  /** Z of the threshold used for the Approach / Threshold captions. */
  approachZ: number;
  /**
   * Where the player's centre may stand. The union of these rects is the
   * walkable area; the player radius is already baked into the numbers.
   */
  walk: Rect[];
  /** Furniture, planters and other obstacles (player radius included). */
  blockers: Rect[];
  /** Quick-glide shortcuts shown as the zone buttons. */
  zones: Zone[];
  /** Slugs of the products that live in this room. */
  productSlugs: string[];
};

const showroom: RoomConfig = {
  id: "showroom",
  label: "Kijani House",
  blurb: "Design shop",
  spawn: { x: 0, z: 19, yaw: 0 },
  eye: 1.68,
  door: { x: 0, z: 0.06 },
  insideZ: 0.1,
  approachZ: 5,
  walk: [
    // the street in front of the shop
    { x0: -11, x1: 11, z0: 0.45, z1: 21.5 },
    // through the glass door
    { x0: -1.0, x1: 1.0, z0: -0.5, z1: 0.6 },
    // the room itself
    { x0: -4.1, x1: 4.1, z0: -9.2, z1: -0.3 },
  ],
  blockers: [
    // planters either side of the door
    { x0: -3.1, x1: -1.6, z0: 0.8, z1: 2.3 },
    { x0: 1.6, x1: 3.1, z0: 0.8, z1: 2.3 },
    // shrubs + trees on the street
    { x0: -5.1, x1: -3.7, z0: 1.9, z1: 3.3 },
    { x0: 3.7, x1: 5.3, z0: 2.3, z1: 3.9 },
    { x0: 7.9, x1: 9.1, z0: 7.9, z1: 9.1 },
    { x0: -10.1, x1: -8.9, z0: 12.4, z1: 13.6 },
    // bollards
    ...[4.2, 7.2, 10.2].flatMap((z) =>
      [-2.85, 2.85].map((x) => ({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.4, z1: z + 0.4 })),
    ),
    // plinth with the vase
    { x0: -3.95, x1: -3.05, z0: -5.45, z1: -4.55 },
    // table with the candles
    { x0: -4.3, x1: -3.0, z0: -8.7, z1: -7.4 },
    // low shelf on the left wall
    { x0: -4.3, x1: -3.7, z0: -7.7, z1: -5.7 },
    // shelving on the right wall
    { x0: 3.8, x1: 4.3, z0: -7.3, z1: -3.9 },
    // lounge chair
    { x0: 2.55, x1: 3.75, z0: -6.7, z1: -5.5 },
    // pouf
    { x0: 1.78, x1: 3.02, z0: -3.72, z1: -2.48 },
    // plant by the window
    { x0: -4.4, x1: -3.6, z0: -2.65, z1: -1.45 },
    // pot in the back corner
    { x0: 3.6, x1: 4.5, z0: -9.3, z1: -8.4 },
  ],
  zones: shop.zones,
  productSlugs: shop.products.map((product) => product.slug),
};

const store: RoomConfig = {
  id: "store",
  label: storeBrand.name,
  blurb: "Clothing store",
  spawn: { x: 0, z: 19, yaw: 0 },
  eye: 1.68,
  door: { x: 0, z: 0.06 },
  insideZ: 0.1,
  approachZ: 5,
  walk: [
    { x0: -11, x1: 11, z0: 0.45, z1: 21.5 },
    { x0: -1.0, x1: 1.0, z0: -0.5, z1: 0.6 },
    { x0: -4.15, x1: 4.15, z0: -10.3, z1: -0.3 },
  ],
  blockers: [
    // street furniture
    { x0: -4.9, x1: -3.5, z0: 1.4, z1: 2.8 },
    { x0: 3.5, x1: 4.9, z0: 1.4, z1: 2.8 },
    ...[5.2, 9.2].flatMap((z) =>
      [-3.4, 3.4].map((x) => ({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.4, z1: z + 0.4 })),
    ),
    // clothing rails left and right
    { x0: -4.3, x1: -3.05, z0: -7.9, z1: -1.7 },
    { x0: 3.05, x1: 4.3, z0: -7.9, z1: -1.7 },
    // sneaker table
    { x0: -2.65, x1: -1.35, z0: -6.65, z1: -5.35 },
    // art plinth
    { x0: 1.5, x1: 3.3, z0: -6.3, z1: -4.5 },
    // counter (the ends stay open so you can walk behind it)
    { x0: -1.95, x1: 1.95, z0: -8.95, z1: -7.45 },
    // mannequin plinth
    { x0: 2.9, x1: 3.75, z0: -1.9, z1: -1.0 },
    // ottoman in the middle of the floor
    { x0: -2.45, x1: -1.45, z0: -4.65, z1: -3.65 },
    // suitcase stack by the hook rail
    { x0: -4.45, x1: -3.55, z0: -1.75, z1: -0.6 },
    // plants
    { x0: 3.8, x1: 4.5, z0: -0.95, z1: -0.05 },
    { x0: 3.35, x1: 4.2, z0: -10.15, z1: -9.3 },
    // speakers behind the counter
    { x0: -4.35, x1: -3.45, z0: -10.85, z1: -10.0 },
    { x0: 3.45, x1: 4.35, z0: -10.85, z1: -10.0 },
  ],
  zones: storeZones,
  productSlugs: storeProducts.map((product) => product.slug),
};

export const rooms: Record<RoomId, RoomConfig> = { showroom, store };
export const roomList: RoomConfig[] = [showroom, store];
export const defaultRoom: RoomId = "showroom";

export type { Vec3 };
