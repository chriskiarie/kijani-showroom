#!/usr/bin/env node
/**
 * Smoke test for a built site (run `npm run build` first).
 *   npm run qa
 * Starts the static server, then checks the product site and both demo rooms.
 * Exits non-zero on any failure. Needs Playwright (npm i -D playwright, or a global install).
 */
import { spawn } from "node:child_process";

let chromium;
try {
  // A preinstalled Playwright with matching browsers (CI images) wins over the local package.
  ({ chromium } = await import("/opt/npm-tools/node_modules/playwright/index.mjs"));
} catch {
  ({ chromium } = await import("playwright"));
}

const PORT = 4179;
const base = `http://localhost:${PORT}`;
const server = spawn("node", ["scripts/serve-out.mjs"], { env: { ...process.env, PORT: String(PORT) }, stdio: "ignore" });
await new Promise((r) => setTimeout(r, 1500));

const results = [];
const check = (name, ok, detail = "") => {
  results.push(ok);
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
};

const browser = await chromium.launch({
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});

async function page(viewport) {
  const ctx = await browser.newContext({ viewport });
  const p = await ctx.newPage();
  const errors = [];
  let bytes = 0;
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  p.on("response", async (r) => {
    try {
      bytes += (await r.body()).length;
    } catch {}
  });
  return { p, errors, bytes: () => bytes, close: () => ctx.close() };
}

try {
  // 1. Plain files
  for (const path of ["/robots.txt", "/sitemap.xml", "/templates/rx-products-template.csv", "/og-product.jpg", "/credits/"]) {
    const res = await fetch(base + path);
    check(`GET ${path}`, res.ok, String(res.status));
  }
  const missing = await fetch(base + "/no-such-page/");
  check("unknown page returns the 404 page", missing.status === 404 && (await missing.text()).includes("does not exist"));

  // 2. Product landing page, desktop and phone
  for (const [label, vp] of [["desktop", { width: 1280, height: 800 }], ["phone", { width: 390, height: 800 }]]) {
    const t = await page(vp);
    await t.p.goto(base + "/");
    await t.p.waitForTimeout(1200);
    const h1 = await t.p.locator("h1").first().innerText();
    check(`landing ${label}: headline`, /walk into/i.test(h1), h1.replace(/\n/g, " "));
    const overflow = await t.p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(`landing ${label}: no sideways scroll`, overflow <= 0, `${overflow}px`);
    check(`landing ${label}: no console errors`, t.errors.length === 0, t.errors[0] ?? "");
    check(`landing ${label}: weight under 1.5 MB`, t.bytes() < 1.5 * 1024 * 1024, `${Math.round(t.bytes() / 1024)} KB`);
    if (label === "desktop") {
      const contact = await t.p.locator('a[href^="tel:"]').count();
      check("landing: no invented phone numbers", contact === 0);
      await t.p.locator("#faq summary").first().click();
      check("landing: FAQ opens", await t.p.locator("#faq details[open]").count() === 1);
    }
    await t.close();
  }

  // 3. Demo rooms
  for (const path of ["/demo/boutique/", "/demo/store/"]) {
    const t = await page({ width: 1280, height: 800 });
    // ?view=3d&debug=1 opens the 3D room directly and exposes the player state.
    await t.p.goto(`${base}${path}?view=3d&debug=1`);
    const loaded = await t.p.waitForFunction(() => Boolean(window.__kijani), { timeout: 90000 }).then(() => true, () => false);
    await t.p.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => {});
    await t.p.waitForTimeout(1500);
    check(`${path}: room loads`, loaded);
    check(`${path}: canvas present`, (await t.p.locator("canvas").count()) > 0);
    check(`${path}: no console errors`, t.errors.length === 0, t.errors[0] ?? "");
    const payload = await t.p.evaluate(() =>
      performance.getEntriesByType("resource").reduce((sum, e) => sum + (e.encodedBodySize || e.decodedBodySize || 0), 0),
    );
    check(`${path}: room payload under 8 MB`, payload < 8 * 1024 * 1024, `${(payload / 1048576).toFixed(1)} MB`);
    check(`${path}: demo notice bar`, (await t.p.locator(".demo-bar").count()) === 1);
    check(
      `${path}: no real contact details`,
      (await t.p.locator('a[href^="tel:"], a[href^="mailto:"], a[href*="wa.me"]').count()) === 0,
    );
    await t.close();
  }

  // 3b. One click from the site lands in the room: no landing page, no second "enter" button.
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    // A 4-core, 4 GB laptop must still get the 3D room.
    await ctx.addInitScript(() => {
      Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 4 });
      Object.defineProperty(navigator, "deviceMemory", { get: () => 4 });
    });
    const p = await ctx.newPage();
    await p.goto(`${base}/demo/boutique/`);
    await p.waitForSelector("canvas", { timeout: 60000 }).catch(() => {});
    check("demo opens straight into the 3D room", (await p.locator("canvas").count()) > 0);
    check("no 2D landing page in front of the room", (await p.locator(".hero").count()) === 0);
    check("no 'try the 3D room' gate on a 4-core laptop", (await p.getByText(/try the 3d room/i).count()) === 0);
    await ctx.close();
  }

  // 4. Demo ordering shows the message instead of a real number
  {
    const t = await page({ width: 1280, height: 800 });
    await t.p.goto(base + "/demo/boutique/");
    await t.p.waitForTimeout(1000);
    await t.p.locator(".product-card__link", { hasText: "Order on WhatsApp" }).first().click();
    const text = await t.p.locator(".demo-order").first().innerText().catch(() => "");
    check("demo WhatsApp button previews the message", /I'd like to order/.test(text));
    await t.close();
  }
} finally {
  await browser.close();
  server.kill();
}

const failed = results.filter((r) => !r).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
