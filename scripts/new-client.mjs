#!/usr/bin/env node
/**
 * Scaffold a new client.
 *   npm run new-client -- <client-id> "<Shop Name>" [--kit boutique|clothing-store] [--city Nairobi]
 *
 * Creates src/config/clients/<id>.ts, registers it, and generates a starter
 * data/<id>/products.csv with placeholder photos, already imported so the
 * site builds straight away. Replace the TODO values, then build with
 *   NEXT_PUBLIC_CLIENT=<id> npm run build
 */
import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import sharp from "sharp";

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return fallback;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const kit = flag("kit", "boutique");
const city = flag("city", "Nairobi");
const [id, name] = args;

const die = (m) => { console.error(`Error: ${m}`); process.exit(1); };
if (!id || !name) die('usage: npm run new-client -- <client-id> "<Shop Name>" [--kit boutique|clothing-store] [--city Nairobi]');
if (!/^[a-z0-9-]+$/.test(id)) die("client-id must be lowercase letters, digits and dashes");
if (!["boutique", "clothing-store"].includes(kit)) die(`unknown kit "${kit}" (boutique or clothing-store)`);
const exists = (p) => access(p).then(() => true, () => false);
if (await exists(`src/config/clients/${id}.ts`)) die(`src/config/clients/${id}.ts already exists`);

const camel = id.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const roomId = kit === "boutique" ? "showroom" : "store";
const zonesImport = kit === "boutique" ? "" : 'import { storeZones } from "../store";\n';
const zones = kit === "boutique" ? "shop.zones" : "storeZones";
const blurb = kit === "boutique" ? "Design shop" : "Clothing store";
const q = JSON.stringify;

const file = `import type { ClientConfig } from "../client";
import { productsFromCatalogue, type CatalogueRow } from "../catalogue";
import { shop } from "../shop";
${zonesImport}import rows from "./${id}/${roomId}.json";

/**
 * ${name}. Scaffolded by scripts/new-client.mjs.
 * Everything marked TODO is a placeholder to replace with the client's own details.
 * Products: edit data/${id}/products.csv, then run
 *   node scripts/import-catalogue.mjs ${id} data/${id}/products.csv ${roomId}
 */
const brand = {
  ...shop,
  name: ${q(name)},
  legalName: ${q(name + " Limited")}, // TODO
  shortName: ${q(name)},
  signText: ${q(name.toUpperCase())},
  strapline: "TODO: a short line under the name",
  city: ${q(city)},
  description: "TODO: one or two sentences about the shop.",
  longDescription: "TODO: a short paragraph about the shop.",
  founded: ${new Date().getFullYear()}, // TODO
  address: { line1: "TODO street address", line2: ${q(city)}, country: "Kenya", mapUrl: "https://www.google.com/maps" }, // TODO
  phone: "+254 700 000 000", // TODO
  phoneHref: "+254700000000", // TODO
  email: "hello@example.co.ke", // TODO
  whatsapp: "+254700000000", // TODO: orders arrive here
  instagram: "https://instagram.com/", // TODO
  hours: [
    { days: "Monday – Saturday", time: "09:00 – 18:00" }, // TODO
    { days: "Sunday", time: "Closed" },
  ],
  metaTitle: ${q(name + " — a 3D shop")},
  metaDescription: ${q("Walk into " + name + " and order on WhatsApp.")},
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.co.ke", // TODO: set NEXT_PUBLIC_SITE_URL on the deploy
  products: [] as never[],
  faqs: [
    { question: "How do I order?", answer: "Tap Order on WhatsApp on any product and send the message. We confirm availability and delivery." }, // TODO
    { question: "Where do you deliver?", answer: "TODO: delivery areas and times." },
  ],
  copy: {
    ...shop.copy,
    keywords: [${q(name.toLowerCase())}, "3D shop", ${q(city.toLowerCase())}],
    area: ${q(city)}, // TODO: neighbourhood
    priceRange: "KES TODO", // TODO
    hero: { ...shop.copy.hero, kickerTags: "TODO", titleBefore: "Welcome to", titleEmphasis: ${q(name)}, titleAfter: "", imageTag: "TODO" },
    collection: { ...shop.copy.collection, titleLine1: "The collection,", titleLine2: "on the walls.", intro: "TODO: a sentence about what you sell." },
    about: {
      ...shop.copy.about,
      title: "TODO: about headline",
      secondParagraph: "TODO: the shop's own story.",
      stats: [{ value: "years", label: "Years trading" }],
    },
    gallery: { eyebrow: "The collection, flat", title: "TODO: gallery headline", intro: "TODO: one sentence shown when 3D is unavailable." },
    visit: { ...shop.copy.visit },
    faq: { ...shop.copy.faq },
  },
};

export const ${camel}Client: ClientConfig = {
  id: ${q(id)},
  brand,
  rooms: [
    {
      id: ${q(roomId)},
      kit: ${q(kit)},
      label: brand.name,
      blurb: ${q(blurb)},
      // theme: { wall: "#...", facade: "#..." }, // TODO: optional per-room colours
      sign: { text: brand.signText, sub: ${q(city.toUpperCase())} },
      zones: ${zones},
      products: productsFromCatalogue(rows as CatalogueRow[], ${q(kit)}, brand.name),
    },
  ],
  commerce: { whatsapp: brand.whatsapp },
};
`;
await writeFile(`src/config/clients/${id}.ts`, file);

// Register
const regPath = "src/config/clients/index.ts";
let reg = await readFile(regPath, "utf8");
reg = reg.replace(/(import \{ sampleClient \} from "\.\/sample";\n)/, `$1import { ${camel}Client } from "./${id}";\n`);
reg = reg.replace(/(  sample: sampleClient,\n)/, `$1  ${q(id)}: ${camel}Client,\n`);
if (!reg.includes(`${camel}Client } from`)) die("could not register the client in src/config/clients/index.ts (add it by hand)");
await writeFile(regPath, reg);

// Starter catalogue with placeholder photos
const dir = `data/${id}`;
await mkdir(`${dir}/images`, { recursive: true });
const items = [
  ["product-one", "Product One", "TODO category", "5000"],
  ["product-two", "Product Two", "TODO category", "8500"],
  ["product-three", "Product Three", "TODO category", "12000"],
];
const csv = ["slug,name,category,price,description,story,materials,dimensions,leadTime,image,imageAlt,credit,licence"];
for (const [slug, title, cat, price] of items) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000"><rect width="1000" height="1000" fill="#d8d2c6"/><text x="500" y="500" font-family="Georgia, serif" font-size="56" text-anchor="middle" fill="#6b6358">Photo goes here</text><text x="500" y="570" font-family="Georgia, serif" font-size="36" text-anchor="middle" fill="#6b6358">${title}</text></svg>`;
  await sharp(Buffer.from(svg)).webp({ quality: 80 }).toFile(`${dir}/images/${slug}.webp`);
  csv.push([slug, title, cat, price, "TODO: short description", "", "", "", "In store", `images/${slug}.webp`, `${title} (placeholder)`, "Placeholder", "Original"].join(","));
}
await writeFile(`${dir}/products.csv`, csv.join("\n") + "\n");
execFileSync("node", ["scripts/import-catalogue.mjs", id, `${dir}/products.csv`, roomId], { stdio: "inherit" });

console.log(`
Client "${id}" created (${kit} kit).

Next:
  1. Edit src/config/clients/${id}.ts and replace every TODO.
  2. Put the client's products in ${dir}/products.csv (or send them the /admin editor),
     then: node scripts/import-catalogue.mjs ${id} ${dir}/products.csv ${roomId}
  3. Preview:   NEXT_PUBLIC_CLIENT=${id} npm run build && npm run serve
  4. Deploy:    a Vercel project for this client with the env vars
                NEXT_PUBLIC_CLIENT=${id}, NEXT_PUBLIC_SITE_URL=<their domain>,
                and (optional) NEXT_PUBLIC_PLAUSIBLE_DOMAIN.
  5. Before launch: npm run check:assets -- --launch
`);
