/** Axis-aligned rectangle on the floor plane (x / z, metres). */
export type Rect = { x0: number; x1: number; z0: number; z1: number };

/**
 * A room KIT is the reusable part of a room: the walkable floor plan, the
 * obstacles, the door, the spawn point and the eye height. It knows nothing
 * about any client. A client config picks a kit and fills it with content
 * (name, products, zones, colours). See docs/TEMPLATE.md.
 */
export type KitId = "boutique" | "clothing-store";

/** Colours a client can override per room. Everything else stays kit-owned. */
export type KitTheme = {
  /** Side and general interior walls. */
  wall: string;
  /** Feature (back) wall; kits without one ignore it. */
  backWall: string;
  /** Shopfront facade. */
  facade: string;
  /** Raised panels on the facade. */
  panel: string;
  /** Dark trim: frames, ironwork, sign letters. */
  ink: string;
  /** Metal accents: handles, hardware. */
  accent: string;
  /** Darker accent for exterior metalwork. */
  accentDeep: string;
};

/** Text on the shopfront sign. */
export type RoomSign = {
  text: string;
  /** Small second line under the sign text. */
  sub: string;
  /** Script wordmark (clothing-store kit). */
  wordmark: string;
};

/** A spot where a data-driven product hangs: a framed photo on a wall. */
export type FrameSlot = {
  /** Centre of the frame, on the wall surface. */
  position: [number, number, number];
  /** Facing direction: 0 faces +z, PI/2 faces +x, -PI/2 faces -x. */
  rotationY: number;
};

/**
 * A spot where a data-driven product stands as a 3D object: a plinth on the
 * floor. The engine draws the plinth, the shape on it and a blocker for walking.
 */
export type DisplaySlot = {
  /** Plinth centre on the floor (y is always 0). */
  position: [number, number, number];
  /** Which way the product faces: 0 faces +z (the door). */
  rotationY: number;
};

/** Half-width of the walking blocker around a plinth (player radius included). */
export const DISPLAY_BLOCK = 0.55;

export type KitGeometry = {
  /** Plinths for products that have a library shape (see ShapeLibrary). */
  displaySlots: DisplaySlot[];
  /** Wall slots for products that have no 3D model (see CSV import). */
  frameSlots: FrameSlot[];
  /** First-person start: standing in the street, looking at the shopfront. */
  spawn: { x: number; z: number; yaw: number };
  /** Eye height in metres. */
  eye: number;
  /** World position the proximity door reacts to. */
  door: { x: number; z: number };
  /** Default colours; a client can override any of them per room. */
  theme: KitTheme;
  /** Anything with z below this counts as "inside". */
  insideZ: number;
  /** Z of the threshold used for the Approach / Threshold captions. */
  approachZ: number;
  /** Walkable area (union of rects; player radius already baked in). */
  walk: Rect[];
  /** Furniture, planters and other obstacles (player radius included). */
  blockers: Rect[];
};

const boutique: KitGeometry = {
  displaySlots: [
    { position: [-2.1, 0, -2.2], rotationY: 0 },
    { position: [-2.1, 0, -4.4], rotationY: 0 },
    { position: [-2.1, 0, -6.6], rotationY: 0 },
    { position: [-2.1, 0, -8.6], rotationY: 0 },
    { position: [0.9, 0, -5.2], rotationY: 0 },
    { position: [0.9, 0, -7.4], rotationY: 0 },
    { position: [0.9, 0, -8.6], rotationY: 0 },
  ],
  frameSlots: [
    { position: [-4.46, 1.75, -3.2], rotationY: Math.PI / 2 },
    { position: [-4.46, 1.75, -4.4], rotationY: Math.PI / 2 },
    { position: [-4.46, 1.75, -5.6], rotationY: Math.PI / 2 },
    { position: [-4.46, 1.75, -6.8], rotationY: Math.PI / 2 },
    { position: [4.46, 1.75, -3.2], rotationY: -Math.PI / 2 },
    { position: [4.46, 1.75, -4.4], rotationY: -Math.PI / 2 },
    { position: [4.46, 1.75, -5.6], rotationY: -Math.PI / 2 },
    { position: [4.46, 1.75, -6.8], rotationY: -Math.PI / 2 },
    { position: [-1.8, 1.75, -9.6], rotationY: 0 },
    { position: [0, 1.75, -9.6], rotationY: 0 },
    { position: [1.8, 1.75, -9.6], rotationY: 0 },
  ],
  theme: {
    wall: "#e0d2bc",
    backWall: "#e0d2bc",
    facade: "#e7ddcd",
    panel: "#e7ddcd",
    ink: "#2b2823",
    accent: "#B28A4A",
    accentDeep: "#8a6a3c",
  },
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
};

const clothingStore: KitGeometry = {
  displaySlots: [
    { position: [-1.8, 0, -2.2], rotationY: 0 },
    { position: [1.9, 0, -2.8], rotationY: 0 },
    { position: [0.9, 0, -4.0], rotationY: 0 },
    { position: [-0.6, 0, -5.5], rotationY: 0 },
  ],
  // The wall displays at z -3.35 (jacket left, tee right) take the middle of each wall.
  frameSlots: [
    { position: [-4.69, 2.6, -5.4], rotationY: Math.PI / 2 },
    { position: [-4.69, 2.6, -6.8], rotationY: Math.PI / 2 },
    { position: [-4.69, 2.6, -8.2], rotationY: Math.PI / 2 },
    { position: [4.69, 2.6, -5.4], rotationY: -Math.PI / 2 },
    { position: [4.69, 2.6, -6.8], rotationY: -Math.PI / 2 },
    { position: [4.69, 2.6, -8.2], rotationY: -Math.PI / 2 },
  ],
  theme: {
    wall: "#26231f",
    backWall: "#12403b",
    facade: "#e9e2d4",
    panel: "#f1ebde",
    ink: "#14110e",
    accent: "#B28A4A",
    accentDeep: "#8a6a3c",
  },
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
    // Sundress stand and shorts plinth near the door (StoreWorld).
    { x0: -2.35, x1: -1.25, z0: -2.75, z1: -1.65 },
    { x0: 1.35, x1: 2.45, z0: -3.35, z1: -2.25 },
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
    // plant by the door
    { x0: 3.8, x1: 4.5, z0: -0.95, z1: -0.05 },
    // lounge nook (chair, lamp, side table) and the drinks fridge
    { x0: 2.55, x1: 4.2, z0: -10.4, z1: -8.55 },
    { x0: -4.6, x1: -3.95, z0: -10.9, z1: -10.2 },
  ],
};

export const kits: Record<KitId, KitGeometry> = {
  boutique,
  "clothing-store": clothingStore,
};
