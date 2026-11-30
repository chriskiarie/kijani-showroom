/**
 * CSV helpers for the catalogue admin. The column order and rules must match
 * scripts/import-catalogue.mjs, which is what reads the exported file.
 */
export const CSV_COLUMNS = [
  "slug", "name", "category", "price", "description", "story",
  "materials", "dimensions", "leadTime", "image", "imageAlt", "credit", "licence",
] as const;

export type AdminRow = Record<(typeof CSV_COLUMNS)[number], string>;

export const emptyRow = (): AdminRow => ({
  slug: "", name: "", category: "", price: "", description: "", story: "",
  materials: "", dimensions: "", leadTime: "", image: "", imageAlt: "", credit: "", licence: "",
});

export const slugify = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const quote = (value: string) => (/[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

export function toCsv(rows: AdminRow[]): string {
  const lines = [CSV_COLUMNS.join(",")];
  for (const row of rows) lines.push(CSV_COLUMNS.map((c) => quote(row[c] ?? "")).join(","));
  return lines.join("\r\n") + "\r\n";
}

/** RFC-4180 parser: quotes, escaped quotes, commas and newlines inside fields. */
export function parseCsv(input: string): string[][] {
  const text = input.replace(/^﻿/, "");
  const rows: string[][] = [];
  let row: string[] = [];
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

export function rowsFromCsv(text: string): { rows: AdminRow[]; errors: string[] } {
  const [header, ...body] = parseCsv(text);
  if (!header) return { rows: [], errors: ["The file is empty."] };
  const cols = header.map((h) => h.trim());
  const missing = ["slug", "name", "category", "price", "description"].filter((c) => !cols.includes(c));
  if (missing.length) return { rows: [], errors: [`Missing column${missing.length > 1 ? "s" : ""}: ${missing.join(", ")}`] };
  const rows = body.map((cells) => {
    const row = emptyRow();
    cols.forEach((c, n) => {
      if (c in row) (row as Record<string, string>)[c] = (cells[n] ?? "").trim();
    });
    return row;
  });
  return { rows, errors: [] };
}

/** Plain-language problems per row index, same rules as the importer. */
export function validateRows(rows: AdminRow[], hasImage: (row: AdminRow) => boolean): Map<number, string[]> {
  const out = new Map<number, string[]>();
  const seen = new Map<string, number>();
  rows.forEach((row, i) => {
    const errs: string[] = [];
    if (!row.name.trim()) errs.push("Name is empty");
    if (!row.category.trim()) errs.push("Category is empty");
    if (!row.description.trim()) errs.push("Description is empty");
    if (!row.slug) errs.push("Web name is empty");
    else if (!/^[a-z0-9-]+$/.test(row.slug)) errs.push("Web name may only use lowercase letters, digits and dashes");
    else if (seen.has(row.slug)) errs.push(`Web name is already used by product ${seen.get(row.slug)! + 1}`);
    if (row.slug) seen.set(row.slug, seen.get(row.slug) ?? i);
    const price = Number(row.price.replace(/[, ]/g, ""));
    if (!row.price.trim() || !Number.isFinite(price) || price < 0) errs.push("Price must be a number");
    if (!hasImage(row)) errs.push("Add a photo");
    if (errs.length) out.set(i, errs);
  });
  return out;
}
