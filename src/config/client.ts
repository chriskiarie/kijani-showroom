import type { KitId, KitTheme, RoomSign } from "./kits";
import type { Product, Shop, Vec3, Zone } from "./shop";

/**
 * One client = one ClientConfig. The engine (components, kits, build) is
 * shared; everything that differs per client lives in a config like this.
 * Authoring guide: docs/TEMPLATE.md.
 */

export type RoomContent = {
  /** Stable id used in state and URLs. */
  id: string;
  /** Which reusable room kit this room is built on. */
  kit: KitId;
  /** Name shown in the room switcher. */
  label: string;
  /** Short line under the name in the switcher. */
  blurb: string;
  /** Optional colour overrides for this room (see KitTheme). */
  theme?: Partial<KitTheme>;
  /** Text on the shopfront sign. */
  sign: Partial<RoomSign> & Pick<RoomSign, "text">;
  /** Glide shortcuts shown as the zone buttons. */
  zones: Zone[];
  /** Products that live in this room. */
  products: Product[];
};

export type ClientConfig = {
  /** Lowercase slug; also the NEXT_PUBLIC_CLIENT value that selects it. */
  id: string;
  /** Brand, contact, hours, colours and SEO for the whole site. */
  brand: Shop;
  /** One or more rooms. The first is the default. */
  rooms: RoomContent[];
  /** Selling channels. Leave a field out to hide that feature. */
  commerce?: {
    whatsapp?: string;
    /** Reserved for the IntaSend / M-PESA checkout (Phase 4). */
    intasendPublicKey?: string;
  };
};

const VEC3 = (v: unknown): v is Vec3 =>
  Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === "number" && Number.isFinite(n));

/**
 * Throws with every problem listed at once. Runs at build time, so a bad
 * client config fails the deploy instead of showing a broken room.
 */
export function validateClient(client: ClientConfig): ClientConfig {
  const errors: string[] = [];
  const add = (msg: string) => errors.push(`[${client.id}] ${msg}`);

  if (!/^[a-z0-9-]+$/.test(client.id)) add(`id "${client.id}" must be lowercase letters, digits, dashes`);
  if (!client.brand.name) add("brand.name is empty");
  if (!client.rooms.length) add("needs at least one room");

  const roomIds = new Set<string>();
  const slugs = new Set<string>();

  for (const room of client.rooms) {
    if (roomIds.has(room.id)) add(`duplicate room id "${room.id}"`);
    roomIds.add(room.id);
    if (!room.products.length) add(`room "${room.id}" has no products`);
    if (!room.zones.length) add(`room "${room.id}" has no zones`);

    const zoneIds = new Set<string>();
    for (const z of room.zones) {
      if (zoneIds.has(z.id)) add(`room "${room.id}": duplicate zone "${z.id}"`);
      zoneIds.add(z.id);
      if (!VEC3(z.camera) || !VEC3(z.target)) add(`room "${room.id}": zone "${z.id}" needs numeric camera/target`);
    }

    for (const p of room.products) {
      if (slugs.has(p.slug)) add(`duplicate product slug "${p.slug}"`);
      slugs.add(p.slug);
      if (!/^[a-z0-9-]+$/.test(p.slug)) add(`product slug "${p.slug}" must be lowercase letters, digits, dashes`);
      if (!p.name.trim()) add(`product "${p.slug}" has no name`);
      if (!(p.price >= 0)) add(`product "${p.slug}" has an invalid price`);
      if (!VEC3(p.hotspot)) add(`product "${p.slug}" needs a numeric hotspot`);
      if (p.model.kind === "gltf" && !p.model.src.startsWith("/")) {
        add(`product "${p.slug}" model path must start with "/"`);
      }
    }
  }

  if (errors.length) {
    throw new Error(`Invalid client config:\n  - ${errors.join("\n  - ")}`);
  }
  return client;
}
