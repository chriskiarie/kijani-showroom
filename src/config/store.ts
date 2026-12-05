import type { Product, Zone } from "./shop";

/**
 * Second room: a clothing store with a record-shop attitude.
 * The architecture is procedural; the rack garments, hero garments,
 * sneakers, cap, mannequin and record-shop props are CC0 / CC-BY glTF models
 * (see CREDITS.md). Poster art is original, generated canvas work.
 */
export const storeBrand = {
  name: "Mtaani Supply Co.",
  signText: "MTAANI",
  signSub: "SUPPLY CO.  ·  CLOTHING & SOUND",
  wordmark: "Mtaani",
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
    description: "Hoodies, jackets and the pieces we restock first.",
    camera: [-0.4, 1.7, -3.2],
    target: [-3.85, 1.3, -3.6],
  },
  {
    id: "art",
    label: "Plants",
    description: "A green corner to slow down in, between the rails and the counter.",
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
    _id: "product-ridge-hoodie",
    slug: "ridge-hoodie",
    name: "Ridge Hoodie",
    category: "Tops",
    price: 5200,
    description:
      "A heavyweight fleece-back hoodie in moss, with a deep kangaroo pocket, flat cotton drawcords and ribbed cuffs and hem.",
    story:
      "Cut roomy through the shoulder so it layers over a tee, and sewn in small runs. The hood stands up on its own.",
    materials: "380 gsm brushed cotton fleece, cotton rib trims",
    dimensions: "Sizes S–XXL · relaxed fit",
    leadTime: "In store · restocked weekly",
    hotspot: [-4.38, 3.2, -3.35],
    inspectView: { theta: Math.PI / 2, dist: 1.75 },
    model: { kind: "gltf", src: "/models/store/hoodie.glb", height: 0.78, y: 1.95 },
  },
  {
    ...common,
    _id: "product-indigo-jeans",
    slug: "indigo-jeans",
    name: "Indigo Straight Jeans",
    category: "Bottoms",
    price: 6400,
    description:
      "Mid-rise straight jeans in rigid indigo denim, with a button fly, copper rivets and a single-turn hem you can leave or let down.",
    story:
      "The denim starts stiff and breaks in to your shape. Wash them rarely, and they fade the way you walk.",
    materials: "12 oz rigid cotton denim, copper rivets",
    dimensions: "Waist 28–38 · 32 in leg, unhemmed on request",
    leadTime: "In store · other sizes within 5 days",
    hotspot: [4.38, 3.2, -3.35],
    inspectView: { theta: -Math.PI / 2, dist: 1.75 },
    model: { kind: "gltf", src: "/models/store/jeans.glb", height: 0.96, y: 1.85 },
  },
  {
    ...common,
    _id: "product-linen-sundress",
    slug: "linen-sundress",
    name: "Linen Sundress",
    category: "Dresses",
    price: 5800,
    description:
      "A fitted bodice on thin straps, a waist tie and a pleated full skirt, in washed terracotta linen. Falls to the knee.",
    story:
      "Linen softens with every wash and dries in the sun in an hour. Made for long afternoons and short notice.",
    materials: "Washed European linen, pearl buttons",
    dimensions: "Sizes XS–XL · knee length",
    leadTime: "In store · made to order in 4 days",
    hotspot: [1.9, 1.75, -2.8],
    inspectView: { theta: 0.2, dist: 2.2 },
    model: { kind: "gltf", src: "/models/store/dress.glb", height: 1.12, y: 0.34 },
  },
  {
    ...common,
    _id: "product-utility-shorts",
    slug: "utility-shorts",
    name: "Utility Shorts",
    category: "Bottoms",
    price: 3600,
    description:
      "Knee-length shorts in sand linen blend with a relaxed leg, belt loops, button fly and two flapless back pockets.",
    story: "The shorts for hot days in the city. They hold a crease just long enough, then forget it.",
    materials: "Linen-cotton blend, corozo button",
    dimensions: "Waist 28–38 · 11 in inseam",
    leadTime: "In store",
    hotspot: [-1.8, 1.9, -2.2],
    inspectView: { theta: -0.15, dist: 1.5 },
    model: { kind: "gltf", src: "/models/store/shorts.glb", height: 0.5, y: 0.8 },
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
];
