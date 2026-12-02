/**
 * Everything the RX Engine product website says. Edit here, not in the page.
 * Rule: nothing on the site may claim a client, result, testimonial or contact
 * detail that does not exist. Contact details come from environment variables.
 */
export const product = {
  name: "RX Engine",
  tagline: "Your shop, as a room people can walk into.",
  description:
    "Turn your product photos and prices into a 3D shop that runs in the browser. Customers walk in, open a product and order on WhatsApp.",
  metaTitle: "RX Engine — 3D storefronts that run in the browser",
  metaDescription:
    "Branded 3D shops for retailers: customers walk the room on their phone or laptop, open products and order on WhatsApp. Built from your photos and a spreadsheet.",
  keywords: ["3D storefront", "virtual showroom", "WhatsApp ordering", "Kenya online shop", "3D shop"],
  theme: {
    paper: "#FFFFFF",
    paperDeep: "#F2F2EF",
    ink: "#0A0A0A",
    muted: "#545454",
    line: "#0A0A0A",
    accent: "#FFD60A",
    accentInk: "#0A0A0A",
  },
} as const;

export const customerSteps = [
  { title: "Walk in", body: "The shop opens as a room. Keys or a thumb to move, a drag to look." },
  { title: "Look closer", body: "Tap a product. The camera glides over and its real photos open." },
  { title: "Order", body: "One tap sends you the product and price on WhatsApp." },
] as const;

export const features = [
  { title: "Your brand on the building", body: "Your name on the sign, your colours on the walls." },
  { title: "Your products in the room", body: "Up to six photos each, a price in KES, a place on the floor." },
  { title: "Orders on WhatsApp", body: "The message is written for the customer: item, price, link." },
  { title: "Works when 3D cannot", body: "Weak phone? A plain gallery with the same order button." },
  { title: "Edit it yourself", body: "Change names, prices and photos in the browser." },
  { title: "Knows what works", body: "Cookie-free counts of visits, opens and orders." },
] as const;

export const demos = [
  {
    href: "/demo/boutique/",
    name: "Boutique",
    line: "Calm and gallery-like. For home, gifts, beauty, books and jewellery.",
    image: "/product/demo-boutique.webp",
    alt: "Inside the demo boutique, a room with framed pictures, a chair and a vase on a plinth",
  },
  {
    href: "/demo/store/",
    name: "Clothing store",
    line: "Rails, a sneaker table and a counter. For streetwear and fashion.",
    image: "/product/demo-store.webp",
    alt: "Inside the demo clothing store, clothes on a rail and a jacket on the wall",
  },
] as const;

export const process = [
  { title: "You send the basics", body: "Name, logo, colours, contact, and a spreadsheet of products with photos." },
  { title: "We build your room", body: "We pick the kit, add your brand and import your products." },
  { title: "You get a private preview", body: "A link for your own phone, ready in about two working days." },
  { title: "You ask for changes", body: "Walk it, tell us what to move, approve when it feels right." },
  { title: "It goes live", body: "Your domain, WhatsApp ordering and a short guide to editing." },
] as const;

export const needFromYou = [
  "Shop name, logo, two brand colours",
  "WhatsApp number and an email",
  "A spreadsheet: name, price, description, one to six photos each",
  "Your domain, if you have one",
] as const;

export const kits = [
  { name: "Boutique", status: "Available", body: "Home, gifts, beauty, books, jewellery." },
  { name: "Clothing store", status: "Available", body: "Streetwear and fashion." },
  { name: "Furniture", status: "Planned", body: "Showroom floors, larger pieces." },
  { name: "Venues", status: "Planned", body: "Walk the space, see the menu." },
  { name: "Real estate", status: "Planned", body: "Walk it before the viewing." },
] as const;

/** Indicative only: confirmed in the written quote. Placeholder until the first pilots are priced. */
export const plans = [
  {
    name: "Starter",
    build: "From KES 60,000",
    monthly: "From KES 5,000 a month",
    items: [
      "One room from a kit",
      "Up to 8 products",
      "Your logo and colours",
      "WhatsApp ordering",
      "2D gallery for weak devices",
    ],
  },
  {
    name: "Studio",
    build: "From KES 150,000",
    monthly: "From KES 12,000 a month",
    featured: true,
    items: [
      "One room with custom signage and wall art",
      "Up to 25 products",
      "Analytics report",
      "One round of changes each month",
      "M-PESA checkout (when released)",
    ],
  },
  {
    name: "Flagship",
    build: "From KES 350,000",
    monthly: "From KES 30,000 a month",
    items: [
      "Two rooms or a custom layout",
      "Up to 60 products",
      "3D scanning of 10 items",
      "Priority support",
      "Remove the RX Engine mark",
    ],
  },
] as const;

export const pricingNotes = [
  "Build fee is paid 50% up front and 50% at go-live; the monthly fee starts at go-live.",
  "You supply the logo, photos and prices. Extra 3D scanning and custom models are quoted per item.",
  "Prices are indicative and confirmed in a written quote after we see your catalogue.",
] as const;

export const faqs = [
  { question: "Do customers install anything?", answer: "No. It opens in the browser from a normal link, so it fits Instagram, WhatsApp and QR codes." },
  { question: "What about slow phones?", answer: "They get a plain photo gallery with the same products, prices and order button." },
  { question: "Can customers pay in the shop?", answer: "Not yet. Orders go to your WhatsApp and email. M-PESA checkout is planned, first on Studio." },
  { question: "Are my products 3D models?", answer: "Each product stands in the room as a 3D shape in its colour, and opens its real photos. A true scanned model of your own item is quoted per item." },
  { question: "Can I change prices later?", answer: "Yes. Use the catalogue editor or send a new spreadsheet." },
  { question: "Who owns the shop?", answer: "You own your brand, photos and data. We host it while the plan runs. Terms go in a written agreement before work starts." },
  { question: "How long does it take?", answer: "A private preview within about two working days of getting your files." },
  { question: "Are the demos real?", answer: "No. Kijani House and Mtaani Supply Co. are fictional, built from the same kits as yours." },
] as const;
