import type { Product, Zone } from "./shop";

/**
 * Second room: a clothing store with a record-shop attitude.
 * The architecture, rails and centrepiece are procedural; the hero garments,
 * sneakers, cap, mannequin and record-shop props are CC0 / CC-BY glTF models
 * (see CREDITS.md). Poster art is original, generated canvas work.
 */
export const storeBrand = {
  name: "Mtaani Supply Co.",
  signText: "MTAANI",
  signSub: "SUPPLY CO.  ·  CLOTHING & SOUND",
  tagline: "Clothing and sound.",
  city: "Nairobi",
} as const;

export const storeZones = [
  {
    id: "entrance",
    label: "Entrance",
    description: "Sound on, lights low. The rails run the length of the room.",
    camera: [0, 1.7, -1.2],
    target: [0, 1.45, -7],
  },
  {
    id: "left-rail",
    label: "Left rail",
    description: "Bombers, overshirts and the pieces we restock first.",
    camera: [-0.4, 1.7, -3.2],
    target: [-3.85, 1.3, -3.6],
  },
  {
    id: "art",
    label: "Art piece",
    description: "Resonance: brass, neon and one very good spotlight.",
    camera: [-0.9, 1.7, -3.2],
    target: [2.4, 1.5, -5.4],
  },
  {
    id: "counter",
    label: "Counter",
    description: "Cap wall, the till, and the poster wall behind it.",
    camera: [0, 1.7, -4.6],
    target: [0, 1.5, -9.6],
  },
] satisfies Zone[];

const common = {
  _type: "product" as const,
  currency: "KES" as const,
  shopName: storeBrand.name,
  images: [],
};

export const storeProducts: Product[] = [
  {
    ...common,
    _id: "product-mtaani-bomber",
    slug: "mtaani-bomber",
    name: "Mtaani Bomber",
    category: "Outerwear",
    price: 7800,
    description:
      "A boxy nylon bomber in midnight with gold piping and a rib-knit collar, cuffs and hem. Cut roomy so it layers over a hoodie.",
    story:
      "Designed for Nairobi evenings: light enough for a matatu ride, warm enough for the walk home. Sewn in small runs by a tailor collective in Eastleigh.",
    materials: "Recycled nylon shell, cotton rib trims, brass zip",
    dimensions: "Sizes S–XL · boxy fit",
    leadTime: "In store · made in small runs, ask about your size",
    hotspot: [-4.38, 3.15, -3.35],
    inspectView: { theta: Math.PI / 2, dist: 1.75 },
    model: { kind: "gltf", src: "/models/store/jacket.glb", height: 0.6, y: 1.96 },
  },
  {
    ...common,
    _id: "product-kitenge-panel-tee",
    slug: "kitenge-panel-tee",
    name: "Kitenge Panel Tee",
    category: "Tops",
    price: 2400,
    description:
      "Heavyweight cotton tee in undyed cream with a tonal sunburst print across the chest. Each print is pulled one at a time.",
    story:
      "The sunburst is screen-printed in-house, so the ink sits a little different on every shirt. Washes soft, keeps its shape.",
    materials: "240 gsm combed cotton, water-based ink",
    dimensions: "Sizes S–XXL · relaxed fit",
    leadTime: "In store · restocked weekly",
    hotspot: [4.38, 3.1, -3.35],
    inspectView: { theta: -Math.PI / 2, dist: 1.75 },
    model: { kind: "gltf", src: "/models/store/tee-nour.glb", height: 0.52, y: 2.0 },
  },
  {
    ...common,
    _id: "product-court-sneaker",
    slug: "court-sneaker",
    name: "Court Sneaker",
    category: "Footwear",
    price: 9500,
    description:
      "A washed-blue canvas high-top with cream laces and a chunky rubber sole. Wears in, doesn't wear out.",
    story:
      "Built on a classic court last and finished by hand in Nairobi. The canvas is garment-dyed, so every pair fades a little differently.",
    materials: "Garment-dyed canvas, natural rubber sole, cotton laces",
    dimensions: "EU 38–46",
    leadTime: "In store · other sizes within 5 days",
    hotspot: [-2.0, 1.75, -6.0],
    inspectView: { dist: 1.2 },
    model: { kind: "gltf", src: "/models/store/sneakers.glb", height: 0.16, y: 0.82 },
  },
  {
    ...common,
    _id: "product-dad-cap",
    slug: "mtaani-cap",
    name: "Mtaani Dad Cap",
    category: "Accessories",
    price: 1800,
    description:
      "Six-panel cotton cap with a curved brim and a tonal embroidered logo. One size, adjustable strap.",
    story: "The easiest piece in the shop to say yes to. Comes in black, sand and the burnt orange from the sign.",
    materials: "Brushed cotton twill, brass slider",
    dimensions: "One size · adjustable",
    leadTime: "In store",
    hotspot: [1.3, 2.0, -8.2],
    inspectView: { dist: 0.95 },
    model: { kind: "gltf", src: "/models/store/cap.glb", height: 0.13, y: 1.09 },
  },
  {
    ...common,
    _id: "product-resonance",
    slug: "resonance",
    name: "Resonance",
    category: "Art",
    price: 185000,
    description:
      "A brass knot suspended over a neon ring: the shop's centrepiece, lit to throw slow moving light across the floor.",
    story:
      "Resonance is a commission piece, made to be seen from every side. Enquire to commission one for your own space or to see the maker's other work.",
    materials: "Brass, steel, neon-effect LED ring",
    dimensions: "H 1.1 m on a 0.9 m plinth",
    leadTime: "Made to commission · 4–6 weeks",
    hotspot: [2.4, 2.4, -5.4],
    model: { kind: "procedural", shape: "sculpture", height: 0.55, y: 1.55 },
  },
];
