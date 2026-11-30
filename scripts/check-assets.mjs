#!/usr/bin/env node
/**
 * Fails if any file under public/ has no entry in assets-ledger.json, or an
 * entry uses a licence that is not on the allow-list. `--launch` also fails
 * on entries flagged confirmRights, so a public launch cannot skip them.
 *   npm run check:assets [-- --launch]
 */
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const launch = process.argv.includes("--launch");
const ledger = JSON.parse(await readFile("assets-ledger.json", "utf8"));
const problems = [];

for (const e of ledger.entries) {
  if (!ledger.allowedLicences.includes(e.licence)) problems.push(`${e.path}: licence "${e.licence}" is not on the allow-list`);
  if (!e.creator || !e.source) problems.push(`${e.path}: creator and source are required`);
  if (launch && e.confirmRights) problems.push(`${e.path}: rights not yet confirmed for launch (${e.what})`);
}

async function walk(dir) {
  const out = [];
  for (const d of await readdir(dir, { withFileTypes: true })) {
    const p = path.posix.join(dir, d.name);
    if (d.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

for (const file of await walk("public")) {
  if (file.endsWith(".DS_Store") || file === "public/.gitkeep") continue;
  const hit = ledger.entries.some((e) => (e.path.endsWith("/") || e.path.endsWith("-") ? file.startsWith(e.path) : file === e.path));
  if (!hit) problems.push(`${file}: no entry in assets-ledger.json`);
}

// Entries that point at nothing are stale.
for (const e of ledger.entries) {
  if (e.path.startsWith("public/clients/")) continue;
  const files = await walk("public");
  const any = files.some((f) => (e.path.endsWith("/") || e.path.endsWith("-") ? f.startsWith(e.path) : f === e.path));
  if (!any) problems.push(`${e.path}: ledger entry matches no file (stale)`);
}

if (problems.length) {
  console.error(`Asset check failed:\n  - ${problems.join("\n  - ")}`);
  process.exit(1);
}
console.log(`Asset check ok${launch ? " (launch mode)" : ""}: ${ledger.entries.length} ledger entries.`);
