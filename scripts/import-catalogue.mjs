#!/usr/bin/env node
/**
 * CSV -> catalogue JSON + optimised product images.
 *
 *   node scripts/import-catalogue.mjs <client-id> <products.csv> [room-id]
 *
 * Writes src/config/clients/<client-id>/<room-id>.json and
 * public/clients/<client-id>/<slug>.webp. Every problem is listed at once.
 * Columns: slug,name,category,price,description,story,materials,dimensions,
 *          leadTime,image,imageAlt,credit,licence
 * Optional: shape (a library name: vase, bowl, mug, bottle, jar, book, box, lamp, cushion, basket) and
 * colour (hex). A product with a shape stands on a plinth in the room; without one it hangs as a framed photo.
 * `image` is a path relative to the CSV file. Give one to six photos separated by |
 * (main photo first); `imageAlt` may carry one description per photo, also separated by |.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const [clientId, csvPath, roomId = "showroom"] = process.argv.slice(2);
if (!clientId || !csvPath) {
  console.error("usage: node scripts/import-catalogue.mjs <client-id> <products.csv> [room-id]");
  process.exit(2);
}

/** Minimal RFC-4180 parser: quotes, escaped quotes, commas and newlines in fields. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((f) => f.trim() !== "")) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f.trim() !== "")) rows.push(row);
  return rows;
}

// Keep in sync with src/config/shapes.ts
const SHAPES = ["vase", "bowl", "mug", "bottle", "jar", "book", "box", "lamp", "cushion", "basket"];
const REQUIRED = ["slug", "name", "category", "price", "description", "image"];
const errors = [];
const text = (await readFile(csvPath, "utf8")).replace(/^﻿/, "");
const [header, ...body] = parseCsv(text);
const cols = header.map((h) => h.trim());
for (const c of REQUIRED) if (!cols.includes(c)) errors.push(`missing column "${c}"`);
if (errors.length) fail();

const seen = new Set();
const rows = [];
await mkdir(path.resolve("public/clients", clientId), { recursive: true });

for (const [i, raw] of body.entries()) {
  const line = i + 2;
  const r = Object.fromEntries(cols.map((c, n) => [c, (raw[n] ?? "").trim()]));
  const at = (m) => errors.push(`row ${line} (${r.slug || "?"}): ${m}`);
  for (const c of REQUIRED) if (!r[c]) at(`"${c}" is empty`);
  if (r.slug && !/^[a-z0-9-]+$/.test(r.slug)) at(`slug must be lowercase letters, digits, dashes`);
  if (seen.has(r.slug)) at("duplicate slug");
  seen.add(r.slug);
  const price = Number(r.price.replace(/[, ]/g, ""));
  if (!Number.isFinite(price) || price < 0) at(`price "${r.price}" is not a number`);

  const shape = (r.shape || "").toLowerCase();
  if (shape && !SHAPES.includes(shape)) at(`shape "${r.shape}" is not in the library (${SHAPES.join(", ")}); leave it blank for a framed photo`);
  const colour = r.colour || "";
  if (colour && !/^#[0-9a-fA-F]{6}$/.test(colour)) at(`colour "${colour}" must be a hex colour like #7a4b2a`);

  const images = [];
  const files = r.image ? r.image.split("|").map((f) => f.trim()).filter(Boolean) : [];
  const alts = r.imageAlt ? r.imageAlt.split("|").map((f) => f.trim()) : [];
  if (files.length > 6) at(`at most 6 photos per product (found ${files.length})`);
  for (const [n, file] of files.slice(0, 6).entries()) {
    try {
      const src = path.resolve(path.dirname(csvPath), file);
      const name = n === 0 ? r.slug : `${r.slug}-${n + 1}`;
      const out = `public/clients/${clientId}/${name}.webp`;
      const info = await sharp(src).rotate().resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.resolve(out));
      if (info.size > 400 * 1024) at(`photo ${n + 1} is ${(info.size / 1024).toFixed(0)} KB after compression (limit 400 KB); use a simpler photo`);
      images.push({
        src: `/clients/${clientId}/${name}.webp`,
        alt: alts[n] || (alts.length === 1 && n === 0 ? alts[0] : n === 0 ? r.name : `${r.name}, photo ${n + 1}`),
        width: info.width,
        height: info.height,
        credit: r.credit || "Client photo",
        licence: r.licence || "Supplied by client",
      });
    } catch (e) {
      at(`cannot read photo "${file}" (${e.message})`);
    }
  }
  rows.push({
    slug: r.slug, name: r.name, category: r.category, price,
    description: r.description,
    story: r.story || r.description,
    materials: r.materials || "",
    dimensions: r.dimensions || "",
    leadTime: r.leadTime || "Ask in store",
    images,
    ...(shape && SHAPES.includes(shape) ? { shape, colour: colour || undefined } : {}),
  });
}
if (errors.length) fail();

const outDir = path.resolve("src/config/clients", clientId);
await mkdir(outDir, { recursive: true });
await writeFile(path.join(outDir, `${roomId}.json`), JSON.stringify(rows, null, 2) + "\n");
console.log(`ok: ${rows.length} products -> src/config/clients/${clientId}/${roomId}.json`);

function fail() {
  console.error(`Import failed:\n  - ${errors.join("\n  - ")}`);
  process.exit(1);
}
