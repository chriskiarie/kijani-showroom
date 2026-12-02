/**
 * Everything the RX Engine product website says. Edit here, not in the page.
 * Rule: nothing on the site may claim a client, result, testimonial or contact
 * detail that does not exist. Contact details come from environment variables.
 */
export const product = {
  name: "RX Engine",
  tagline: "Your shop, as a room people can walk into.",
  description:
    "RX Engine turns your product photos and prices into a 3D storefront that runs in the browser. Customers walk the room, open a product and order on WhatsApp. No app to install.",
  metaTitle: "RX Engine — 3D storefronts that run in the browser",
  metaDescription:
    "Branded 3D shops for retailers: customers walk the room on their phone or laptop, open products and order on WhatsApp. Built from your photos and a spreadsheet.",
  keywords: ["3D storefront", "virtual showroom", "WhatsApp ordering", "Kenya online shop", "3D shop"],
  theme: {
    paper: "#F3EFE6",
    paperDeep: "#E9E3D5",
    ink: "#0F0F0E",
    muted: "#5E5A52",
    line: "#D6CFBF",
    accent: "#B33808",
    accentInk: "#FFFFFF",
  },
} as const;

export const customerSteps = [
  {
    title: "Walk in",
    body: "The shop opens as a room. On a laptop they move with the keyboard or mouse; on a phone, a thumb joystick and a drag to look.",
  },
  {
    title: "Look closer",
    body: "Tap a product and the camera glides to it. A panel opens with its real photos, price and details, plus sizes or lead time where you set them.",
  },
  {
    title: "Order",
    body: "One tap opens WhatsApp to your number with the product and price already typed. Or they send an enquiry form that lands in your inbox.",
  },
] as const;

export const features = [
  {
    title: "Your brand on the building",
    body: "Your name on the sign, your colours on the walls, your logo in the room. Each shop looks like yours, not like a template.",
  },
  {
    title: "Your products in the room",
    body: "Send a spreadsheet with up to six photos per product. Each product has its own place in the room and opens a gallery of its real photos, with the price in KES.",
  },
  {
    title: "Orders through WhatsApp",
    body: "The order button builds the message for the customer: product, price and a link back to the item. You keep talking to buyers where you already do.",
  },
  {
    title: "Works when 3D cannot",
    body: "Weak phone, no WebGL or a blocked script: visitors get a plain photo gallery with the same products and the same order button.",
  },
  {
    title: "Edit it yourself",
    body: "A catalogue editor lets you change names, prices and photos in the browser and export the update. No developer needed for a price change.",
  },
  {
    title: "Knows what is working",
    body: "Cookie-free analytics count rooms entered, products opened, WhatsApp taps and enquiries sent. No visitor is tracked by name.",
  },
] as const;

export const demos = [
  {
    href: "/demo/boutique/",
    name: "Boutique kit",
    line: "A calm gallery-style room for ceramics, homeware, jewellery and small objects. Ten framed slots on the walls, a glass door that opens as you approach.",
    image: "/product/demo-boutique.webp",
    alt: "Inside the demo boutique, a lime-washed room with framed pictures and a chair",
  },
  {
    href: "/demo/store/",
    name: "Clothing store kit",
    line: "A streetwear-style shop with rails, shelves and a counter. Six framed slots for your own photos beside the built-in displays.",
    image: "/product/demo-store.webp",
    alt: "Inside the demo clothing store, clothes on a rail and a jacket on the wall",
  },
] as const;

export const process = [
  {
    title: "You send the basics",
    body: "Shop name, logo, colours, contact and hours, plus a spreadsheet of products with one to six photos each: front, back, detail, worn, in use. We give you the spreadsheet template.",
  },
  {
    title: "We build your room",
    body: "We pick the kit that fits, set your brand, import your products and check every price and photo.",
  },
  {
    title: "You get a private preview",
    body: "A link you can open on your own phone and share with a friend. We aim to have it ready within two working days of getting your files.",
  },
  {
    title: "You ask for changes",
    body: "Walk it, tell us what to move or fix, and approve when it feels right.",
  },
  {
    title: "It goes live",
    body: "We connect your domain or a subdomain, switch on WhatsApp ordering and analytics, and hand over a short guide to editing products.",
  },
] as const;

export const needFromYou = [
  "Shop name, logo and two brand colours",
  "WhatsApp number for orders and an email for enquiries",
  "A spreadsheet: name, price, category and description, with one to six photos per product",
  "Your domain name, if you have one",
] as const;

export const kits = [
  { name: "Boutique", status: "Available", body: "Homeware, ceramics, jewellery, art and gifts." },
  { name: "Clothing store", status: "Available", body: "Streetwear, fashion and accessories." },
  { name: "Furniture and interiors", status: "Planned", body: "Showroom floors with larger pieces." },
  { name: "Restaurant and venues", status: "Planned", body: "Walk the space, see the menu, book." },
  { name: "Real estate", status: "Planned", body: "Walk a property before the viewing." },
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
  {
    question: "Do my customers need to install anything?",
    answer: "No. The shop opens in the phone or laptop browser from a normal link, so you can share it on Instagram, WhatsApp or a QR code.",
  },
  {
    question: "What if a customer's phone is too slow for 3D?",
    answer: "The shop checks the device. On a weak phone, or without WebGL, it shows a plain photo gallery with the same products, prices and order button.",
  },
  {
    question: "Can customers pay in the shop?",
    answer: "Not yet. Today orders and enquiries go to your WhatsApp and email, and you take payment as you do now. M-PESA checkout is planned and will arrive on the Studio plan first.",
  },
  {
    question: "Are my products 3D models?",
    answer: "In the demo stores the featured products are 3D models. For your shop, every product sits in the room and opens a gallery of its real photos. A true 3D model of one of your own items can be made by scanning it, quoted per item.",
  },
  {
    question: "Can I change prices later?",
    answer: "Yes. Use the catalogue editor, or send us the new spreadsheet. We republish the shop.",
  },
  {
    question: "Who owns the shop?",
    answer: "You own your brand, photos and product data. We host and maintain the shop while the monthly plan runs. The terms will be set out in a written agreement before any work starts.",
  },
  {
    question: "How long does it take?",
    answer: "We aim for a private preview within two working days of receiving your files, and a live shop once you have approved it.",
  },
  {
    question: "Are the demo stores real?",
    answer: "No. Kijani House and Mtaani Supply Co. are fictional stores built from the same kits to show what yours could be. Their products cannot be bought.",
  },
] as const;
