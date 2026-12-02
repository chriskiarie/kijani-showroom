import { activeClient } from "./clients";
import { DISPLAY_BLOCK, kits, type KitId, type KitTheme, type Rect, type RoomSign } from "./kits";
import type { Vec3, Zone } from "./shop";

export type { Rect };

/** Room ids come from the active client config ("showroom", "store" in the demo). */
export type RoomId = string;

export type RoomConfig = {
  id: RoomId;
  /** Which kit the room is built on. */
  kit: KitId;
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
  /** Resolved colours (kit defaults plus client overrides). */
  theme: KitTheme;
  /** Resolved shopfront sign text. */
  sign: RoomSign;
  /** Quick-glide shortcuts shown as the zone buttons. */
  zones: Zone[];
  /** Slugs of the products that live in this room. */
  productSlugs: string[];
};

const built: RoomConfig[] = activeClient.rooms.map((room) => ({
  id: room.id as RoomId,
  label: room.label,
  blurb: room.blurb,
  ...kits[room.kit],
  // Plinths that hold a product are solid; empty ones are not drawn and not solid.
  blockers: [
    ...kits[room.kit].blockers,
    ...room.products.flatMap((p) => {
      if (p.model.kind !== "shape") return [];
      const [x, , z] = kits[room.kit].displaySlots[p.model.slot].position;
      return [{ x0: x - DISPLAY_BLOCK, x1: x + DISPLAY_BLOCK, z0: z - DISPLAY_BLOCK, z1: z + DISPLAY_BLOCK }];
    }),
  ],
  kit: room.kit,
  theme: { ...kits[room.kit].theme, ...room.theme },
  sign: { sub: "", wordmark: room.sign.text, ...room.sign },
  zones: room.zones,
  productSlugs: room.products.map((product) => product.slug),
}));

export const roomList: RoomConfig[] = built;
export const rooms = Object.fromEntries(built.map((room) => [room.id, room])) as Record<RoomId, RoomConfig>;
export const defaultRoom: RoomId = built[0].id;

export type { Vec3 };

/**
 * Theme and sign of the first room built on a kit. Kit components call this
 * instead of looking a room up by id, so any client's room ids work. A kit the
 * client does not use falls back to the kit's own defaults.
 */
export function roomForKit(kit: KitId): { theme: KitTheme; sign: RoomSign } {
  const room = built.find((r) => r.kit === kit);
  if (room) return { theme: room.theme, sign: room.sign };
  return { theme: kits[kit].theme, sign: { text: "", sub: "", wordmark: "" } };
}
