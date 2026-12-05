export type Vec3 = [number, number, number];

export type ProductImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  credit: string;
  licence: string;
};

/**
 * Sanity-ready shape: every product has a stable slug + optional `_id`.
 * `body` and `gallery` can later be populated from a Sanity document without
 * changing the 3D scene or the quote panel.
 */
export type ProceduralShape = "bomber" | "tee" | "sneakers" | "cap" | "sculpture";

export type Product = {
  _id?: string;
  _type?: "product";
  /** Shop the piece belongs to when it is not Kijani House (second room). */
  shopName?: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  currency: "KES";
  description: string;
  story: string;
  materials: string;
  dimensions: string;
  leadTime: string;
  images: ProductImage[];
  hotspot: Vec3;
  /** Preferred inspect camera: angle around the piece (0 = from +z) and distance. */
  inspectView?: { theta?: number; dist?: number };
  model:
    | { kind: "gltf"; src: string; height: number; y: number; rotation?: Vec3 }
    | { kind: "pouf"; height: number; y: number }
    /** Data-driven product: a framed photo on one of the kit's wall slots. */
    | { kind: "frame"; slot: number }
    /** Data-driven product: a library shape in the product's colour on a floor plinth. */
    | { kind: "shape"; slot: number; shape: string; colour: string }
    | { kind: "procedural"; shape: ProceduralShape; height: number; y: number };
  /** Optional CMS shape for a later Sanity migration. */
  sanity?: {
    _id?: string;
    imageField?: string;
    bodyField?: string;
  };
};

export type Zone = {
  id: string;
  label: string;
  description: string;
  camera: Vec3;
  target: Vec3;
};

export type Faq = { question: string; answer: string };

export type Credit = { item: string; creator: string; licence: string; url: string };

export const shop = {
  name: "Kijani House",
  legalName: "Kijani House Limited",
  shortName: "Kijani",
  signText: "KIJANI HOUSE",
  strapline: "Objects for considered living.",
  city: "Nairobi",
  description:
    "A boutique for slow-made ceramics, warm textiles and quiet furniture, in Nairobi.",
  longDescription:
    "Kijani House is a small design shop in Westlands, Nairobi. We work with ceramicists, weavers and furniture makers across East Africa, choosing pieces that age well and feel good to live with. The room is deliberately calm: lime-washed walls, a herringbone floor, and a handful of things worth touching.",
  founded: 2020,
  address: {
    line1: "Demo storefront",
    line2: "A fictional shop, not a real address",
    country: "",
    mapUrl: "",
  },
  // The demo shop is fictional, so it has no real contact details. A real client sets all of these.
  phone: "",
  phoneHref: "",
  email: "",
  whatsapp: "",
  instagram: "",
  hours: [
    { days: "Monday – Friday", time: "09:30 – 18:00" },
    { days: "Saturday", time: "10:00 – 16:00" },
    { days: "Sunday & public holidays", time: "Closed" },
  ],
  /** Page copy that used to be written into the components. Edit per client. */
  copy: {
    /** Search keywords for the page metadata. */
    keywords: ["Nairobi boutique", "Kenyan ceramics", "slow furniture", "Kijani House", "3D showroom"],
    /** Neighbourhood, used in structured data and captions. */
    area: "Westlands",
    /** Price range string for structured data. */
    priceRange: "KES 4,200–48,500",
    hero: {
      kickerTags: "Ceramics · Textiles · Furniture",
      titleBefore: "Objects for",
      titleEmphasis: "considered",
      titleAfter: "living.",
      leadExtra: "Step inside the room below, or take your time with the collection first.",
      primaryCta: "Enter the showroom",
      secondaryCta: "Browse the collection",
      imageTag: "The room, at four in the afternoon",
      scrollLabel: "Scroll to the showroom",
    },
    collection: {
      eyebrow: "The collection",
      titleLine1: "Four things,",
      titleLine2: "made to be kept.",
      intro:
        "Each piece is chosen for how it ages: stoneware that softens, brass that darkens, wool that holds the light. Prices include a conversation about delivery in Nairobi.",
    },
    about: {
      eyebrow: "The shop",
      title: "A small room, slowly assembled.",
      secondParagraph:
        "We open five days a week and keep the kettle on. If you are choosing something for a particular corner, bring the measurements — or a photograph. We would rather find the right thing than sell you the nearest one.",
      stats: [
        { value: "14", label: "Makers & studios" },
        { value: "years", label: "Years in Westlands" },
        { value: "3", label: "Disciplines, one room" },
      ],
    },
    /** Heading and intro on the flat gallery shown when 3D is not available. */
    gallery: {
      eyebrow: "The collection, flat",
      title: "Four things worth living with.",
      intro:
        "The same pieces, photographed in the daylight of the studio. Open any one to read its story, or come and see the room in person.",
    },
    visit: { eyebrow: "Visit", title: "Come and pick things up." },
    faq: {
      eyebrow: "Good to know",
      title: "Questions, answered plainly.",
      intro:
        "Delivery, care, and how to see a piece in person. Anything else, write to us — a person replies, not a bot.",
    },
  },
  appointmentNote: "Private viewings are welcome before opening hours. Ask us for a time.",
  metaTitle: "Kijani House — Objects for considered living",
  metaDescription:
    "A Nairobi boutique for slow-made ceramics, warm textiles and quiet furniture. Step inside the 3D showroom or browse the collection.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://showroom-demo.pages.dev",
  theme: {
    bg: "#EFE7DA",
    surface: "#FBF7F1",
    ink: "#23211D",
    muted: "#6B6358",
    line: "#D5CAB9",
    accent: "#A6533B",
    accentDeep: "#743626",
    olive: "#58624C",
    brass: "#B28A4A",
    cream: "#E4D7C5",
    glass: "#A9C2B9",
  },
  interior: {
    target: [0, 1.32, -5] as Vec3,
    minDistance: 1.9,
    maxDistance: 4.15,
    minPolarAngle: 0.65,
    maxPolarAngle: 1.52,
  },
  zones: [
    {
      id: "entrance",
      label: "Entrance",
      description: "The threshold, the long view in, and the first display.",
      camera: [0, 1.55, -1.3] as Vec3,
      target: [0, 1.15, -5.6] as Vec3,
    },
    {
      id: "display-a",
      label: "Display A",
      description: "Ceramics and a place to pause.",
      camera: [1.4, 1.6, -3.4] as Vec3,
      target: [-3.4, 1.15, -5.2] as Vec3,
    },
    {
      id: "counter",
      label: "Counter",
      description: "Furniture, fabrics and the maker's table.",
      camera: [-2.4, 1.7, -3.4] as Vec3,
      target: [3.0, 1.0, -6.3] as Vec3,
    },
    {
      id: "atelier",
      label: "Atelier",
      description: "Small objects and the working end of the room.",
      camera: [0.2, 1.7, -6.3] as Vec3,
      target: [-3.4, 1.15, -8.2] as Vec3,
    },
  ] satisfies Zone[],
  products: [
    {
      _id: "product-nyota-vase",
      _type: "product",
      slug: "nyota-vase",
      name: "Nyota Vase",
      category: "Ceramics",
      price: 6800,
      currency: "KES",
      description:
        "A hand-thrown stoneware vase with a soft, matte oat glaze. Made one at a time in Karen.",
      story:
        "Nyota means star. The silhouette is drawn from the small wild grasses that appear across the Nairobi escarpment after rain. Each vase is thrown, trimmed and glazed by hand, so no two sit exactly alike.",
      materials: "Stoneware, food-safe matte glaze",
      dimensions: "H 26 cm × Ø 13 cm",
      leadTime: "In stock · collection or delivery in Nairobi within 2–3 days",
      images: [
        {
          src: "/images/products/nyota-vase-1.webp",
          alt: "A pale ceramic vase holding dried grasses against a muted green wall",
          width: 1100,
          height: 1100,
          credit: "Mikhail Nilov / Pexels",
          licence: "Pexels License",
        },
        {
          src: "/images/products/nyota-vase-2.webp",
          alt: "Close-up of a dark textured ceramic vase",
          width: 1100,
          height: 1100,
          credit: "RDNE Stock project / Pexels",
          licence: "Pexels License",
        },
        {
          src: "/images/products/nyota-vase-3.webp",
          alt: "A sculptural white vase with a dried branch in a bright room",
          width: 1100,
          height: 1100,
          credit: "Anete Lusina / Pexels",
          licence: "Pexels License",
        },
      ],
      hotspot: [-3.5, 1.82, -5.0],
      model: { kind: "gltf", src: "/models/ceramic_vase_01.glb", height: 0.56, y: 0.8 },
      sanity: { _id: "product-nyota-vase", imageField: "images", bodyField: "story" },
    },
    {
      _id: "product-mara-chair",
      _type: "product",
      slug: "mara-chair",
      name: "Mara Lounge Chair",
      category: "Furniture",
      price: 48500,
      currency: "KES",
      description:
        "A low, deep lounge chair in solid mvuli and a natural linen cushion. Built to be repaired, not replaced.",
      story:
        "The Mara chair is made in a small workshop in Limuru. The frame is joined by hand; the cushion is filled with locally sourced cotton and covered in a washed linen that softens with every year.",
      materials: "Solid mvuli, washed linen, cotton fill",
      dimensions: "W 72 cm × D 78 cm × H 74 cm",
      leadTime: "Made to order · 5–6 weeks",
      images: [
        {
          src: "/images/products/mara-chair-1.webp",
          alt: "A timber lounge chair with a pale cushion in a sheltered courtyard",
          width: 1100,
          height: 1100,
          credit: "Max Vakhtbovycn / Pexels",
          licence: "Pexels License",
        },
        {
          src: "/images/products/mara-chair-2.webp",
          alt: "A cream bouclé seating group in a warm, softly lit room",
          width: 1100,
          height: 1100,
          credit: "Rachel Claire / Pexels",
          licence: "Pexels License",
        },
        {
          src: "/images/products/mara-chair-3.webp",
          alt: "A woven yellow chair detail showing texture and stitching",
          width: 1100,
          height: 1100,
          credit: "Max Vakhtbovycn / Pexels",
          licence: "Pexels License",
        },
      ],
      hotspot: [3.15, 1.36, -6.1],
      model: { kind: "gltf", src: "/models/mid_century_lounge_chair.glb", height: 0.98, y: 0 },
      sanity: { _id: "product-mara-chair", imageField: "images", bodyField: "story" },
    },
    {
      _id: "product-ember-candles",
      _type: "product",
      slug: "ember-candles",
      name: "Ember Candle Pair",
      category: "Objects",
      price: 4200,
      currency: "KES",
      description:
        "Two turned brass candlesticks with beeswax pillars. A little height, a little light.",
      story:
        "Turned by a third-generation metalworker in Nairobi's Industrial Area. The brass is left unlacquered so it will deepen and patina; a soft cloth is all it needs.",
      materials: "Solid brass, locally poured beeswax",
      dimensions: "H 34 cm and H 42 cm",
      leadTime: "In stock · collection or delivery in Nairobi within 2–3 days",
      images: [
        {
          src: "/images/products/ember-candles-1.webp",
          alt: "Two ornate brass candlesticks on a pale surface",
          width: 1100,
          height: 1100,
          credit: "Julia Filirovska / Pexels",
          licence: "Pexels License",
        },
        {
          src: "/images/products/ember-candles-2.webp",
          alt: "A single lit candle in a slender brass holder on a wooden table",
          width: 1100,
          height: 1100,
          credit: "Ivan Samkov / Pexels",
          licence: "Pexels License",
        },
        {
          src: "/images/products/ember-candles-3.webp",
          alt: "A warm leather sofa in a sunlit room",
          width: 1100,
          height: 1100,
          credit: "Max Vakhtbovycn / Pexels",
          licence: "Pexels License",
        },
      ],
      hotspot: [-3.65, 1.9, -8.05],
      model: { kind: "gltf", src: "/models/brass_candleholders.glb", height: 0.48, y: 1.12 },
      sanity: { _id: "product-ember-candles", imageField: "images", bodyField: "story" },
    },
    {
      _id: "product-loom-pouf",
      _type: "product",
      slug: "loom-pouf",
      name: "Loom Pouf",
      category: "Textiles",
      price: 18500,
      currency: "KES",
      description:
        "A generous, low pouf in undyed wool bouclé. Dense enough to sit on, soft enough to leave out.",
      story:
        "Woven on a floor loom in Kikuyu, then finished by hand. The wool comes from a small mill in Naivasha and is left undyed, with the natural variation of the fleece showing through.",
      materials: "Undyed wool bouclé, cotton canvas base",
      dimensions: "Ø 62 cm × H 38 cm",
      leadTime: "Made to order · 3–4 weeks",
      images: [
        {
          src: "/images/products/loom-pouf-1.webp",
          alt: "A round cream bouclé pouf with a book resting on top",
          width: 1100,
          height: 1100,
          credit: "Max Vakhtbovycn / Pexels",
          licence: "Pexels License",
        },
        {
          src: "/images/products/loom-pouf-2.webp",
          alt: "A calm interior with pale seating and warm timber",
          width: 1100,
          height: 1100,
          credit: "Max Vakhtbovycn / Pexels",
          licence: "Pexels License",
        },
        {
          src: "/images/products/loom-pouf-3.webp",
          alt: "A close detail of woven yellow upholstery",
          width: 1100,
          height: 1100,
          credit: "Max Vakhtbovycn / Pexels",
          licence: "Pexels License",
        },
      ],
      hotspot: [2.4, 1.12, -3.1],
      model: { kind: "pouf", height: 0.4, y: 0 },
      sanity: { _id: "product-loom-pouf", imageField: "images", bodyField: "story" },
    },
  ] satisfies Product[],
  faqs: [
    {
      question: "Can I see a piece in person before buying?",
      answer:
        "Yes. The showroom is open during the hours above, and private viewings can be arranged before opening. Call or email us and we will set aside time.",
    },
    {
      question: "Do you deliver outside Nairobi?",
      answer:
        "We ship across Kenya using trusted couriers. Furniture and larger ceramics are quoted individually because packing and distance vary. Ask us for a cost before ordering.",
    },
    {
      question: "How do I care for brass and ceramics?",
      answer:
        "Brass can be left to patina or polished with a soft, dry cloth. Avoid abrasive cleaners. Stoneware is dishwasher-safe on a low setting, but hand washing keeps the matte glaze looking its best.",
    },
    {
      question: "Are the pieces made locally?",
      answer:
        "Almost all of them. Our ceramics come from a studio in Karen, furniture from Limuru, and textiles from Kikuyu. Every maker is named on the piece's story card in the showroom.",
    },
  ],
  credits: [
    { item: "3D models (Kijani House)", creator: "Poly Haven contributors", licence: "CC0", url: "https://polyhaven.com/models" },
    {
      item: "3D models (Mtaani Supply Co.)",
      creator:
        "Polygonal Mind, Nour, J-Toastie, Poly by Google, reyshapes, iPoly3D, TRASH-TANUKI, MilkAndBanana / Poly Pizza; Poly Haven contributors",
      licence: "CC0 1.0 and CC BY 3.0",
      url: "https://poly.pizza",
    },
    {
      item: "3D garments and fixtures (Mtaani Supply Co. expansion)",
      creator: "Innerscene",
      licence: "CC0 1.0",
      url: "https://www.innerscene.com/tools/library/3d-parts",
    },
    { item: "HDRI lighting", creator: "Greg Zaal / Poly Haven", licence: "CC0", url: "https://polyhaven.com/a/spruit_sunrise" },
    {
      item: "Floor textures",
      creator: "Poly Haven contributors (herringbone parquet, terrazzo tiles)",
      licence: "CC0",
      url: "https://polyhaven.com/textures",
    },
    { item: "Product photography", creator: "Mikhail Nilov, RDNE Stock project, Anete Lusina, Max Vakhtbovycn, Rachel Claire, Julia Filirovska, Ivan Samkov / Pexels", licence: "Pexels License", url: "https://www.pexels.com/license/" },
    { item: "Typefaces", creator: "Fraunces by Undercase Type, Manrope by Mikhail Sharanda", licence: "SIL Open Font License 1.1", url: "https://fonts.google.com" },
  ] satisfies Credit[],
} as const;

type Widen<T> = T extends string
  ? string
  : T extends number
    ? number
    : T extends boolean
      ? boolean
      : T extends readonly [number, number, number]
        ? Vec3
        : T extends readonly (infer U)[]
          ? readonly Widen<U>[]
          : T extends object
            ? { readonly [K in keyof T]: Widen<T[K]> }
            : T;

/** The shape of a client's brand block (the demo's literals widened to plain types). */
export type Shop = Widen<typeof shop>;
