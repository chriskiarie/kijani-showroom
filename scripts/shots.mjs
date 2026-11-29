import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
import { mkdir } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://localhost:4173";
const OUT = "shots";
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader","--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ],
});

const problems = [];

async function settle(page, ms = 1400) {
  await page.waitForTimeout(ms);
}

async function hideLoader(page) {
  await page
    .waitForFunction(
      () => {
        const loader = document.querySelector(".loader");
        return !loader || loader.getAttribute("data-done") === "true";
      },
      { timeout: 30000 },
    )
    .catch(() => problems.push("loader did not finish within 30s"));
}

/** Scroll the 3D section into view (the page itself scrolls normally now). */
async function focusExperience(page) {
  await page.evaluate(() => document.querySelector("#showroom-experience")?.scrollIntoView());
  await settle(page, 900);
}

async function player(page) {
  return page.evaluate(() => window.__kijani ?? null);
}

/** Hold keys until the debug player state satisfies `done` (or time runs out). */
async function walk(page, keys, done, timeout = 60000) {
  for (const key of keys) await page.keyboard.down(key);
  const start = Date.now();
  let state = null;
  while (Date.now() - start < timeout) {
    state = await player(page);
    if (state && done(state)) break;
    await page.waitForTimeout(200);
  }
  for (const key of keys) await page.keyboard.up(key);
  return state;
}

async function runDesktop() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(`desktop console: ${msg.text()}`);
  });
  page.on("pageerror", (error) => problems.push(`desktop pageerror: ${error.message}`));

  await page.goto(`${BASE}/?view=3d&debug=1`, { waitUntil: "networkidle" });
  await hideLoader(page);
  await settle(page, 900);
  await page.screenshot({ path: `${OUT}/01-hero-desktop.png`, timeout: 120000 });

  await focusExperience(page);
  await page.screenshot({ path: `${OUT}/02-exterior-desktop.png`, timeout: 120000 });

  // Walk from the street to the door with the keyboard.
  const atDoor = await walk(page, ["KeyW", "ShiftLeft"], (s) => s.z < 1.2);
  if (!atDoor || atDoor.z > 1.5) problems.push("desktop: W did not walk the player to the door");
  await settle(page, 900);
  await page.screenshot({ path: `${OUT}/03-door-desktop.png`, timeout: 120000 });

  const inside = await walk(page, ["KeyW", "ShiftLeft"], (s) => s.z < -3);
  if (!inside || inside.z > -2.5) problems.push("desktop: player never got inside");
  await settle(page, 700);
  await page.screenshot({ path: `${OUT}/04-interior-desktop.png`, timeout: 120000 });

  // Collision: keep walking into the back wall, the player must stop at the bounds.
  const wall = await walk(page, ["KeyW", "ShiftLeft"], (s) => s.z <= -9.19, 40000);
  if (wall && wall.z < -9.21) problems.push(`desktop: walked through the back wall (z=${wall.z})`);

  const hotspots = await page.locator(".hotspot").count();
  if (hotspots === 0) problems.push("desktop: no hotspots found inside the room");
  await page.screenshot({ path: `${OUT}/05-inside-desktop.png`, timeout: 120000 });

  const first = page.locator(".hotspot").first();
  if (await first.count()) {
    // Hotspots are 3D-projected; the first one may sit outside the viewport at
    // this exact framing, so dispatch the click instead of pointer-clicking.
    await first.dispatchEvent("click");
    // A hotspot glides the camera onto the piece (inspect mode).
    await page.waitForSelector(".inspect-bar", { timeout: 5000 }).catch(() => {
      problems.push("desktop: hotspot did not enter inspect mode");
    });
    await page.waitForTimeout(3500);
    await page.screenshot({ path: `${OUT}/06-inspect-desktop.png`, timeout: 120000 });

    // Orbit with D, zoom with W, then open the details with Enter.
    const before = await page.screenshot({ timeout: 120000 });
    await page.keyboard.down("KeyD");
    await page.waitForTimeout(1500);
    await page.keyboard.up("KeyD");
    await page.keyboard.down("KeyW");
    await page.waitForTimeout(1500);
    await page.keyboard.up("KeyW");
    const after = await page.screenshot({ path: `${OUT}/07-inspect-orbit-desktop.png`, timeout: 120000 });
    if (before.equals(after)) problems.push("desktop: A/D/W did not move the inspect camera");

    await page.keyboard.press("Enter");
    await page.waitForSelector(".product-panel", { timeout: 5000 }).catch(() => {
      problems.push("desktop: Enter did not open the product panel");
    });
    await settle(page, 700);
    const panelFocus = await page.evaluate(() => document.activeElement?.getAttribute("aria-label"));
    if (panelFocus !== "Close details") problems.push("desktop: focus did not move into the panel");
    await page.screenshot({ path: `${OUT}/08-panel-desktop.png`, timeout: 120000 });

    // First Escape closes the panel and keeps the piece in view, the second leaves inspect.
    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);
    if ((await page.locator(".product-panel").count()) !== 0) problems.push("desktop: Escape did not close the panel");
    if ((await page.locator(".inspect-bar").count()) === 0) problems.push("desktop: panel Escape also left inspect mode");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(3500);
    if ((await page.locator(".inspect-bar").count()) !== 0) problems.push("desktop: second Escape did not leave inspect mode");
    const back = await player(page);
    if (!back || back.z > -0.5) problems.push("desktop: player was not returned inside the room after inspecting");
  }

  // Zone buttons glide the player to a viewpoint.
  await page.locator(".zone-nav button").nth(2).dispatchEvent("click");
  await page.waitForTimeout(4000);
  const zoneAfter = await page.evaluate(() =>
    document.querySelector('.zone-nav button[aria-pressed="true"]')?.textContent?.trim(),
  );
  if (zoneAfter !== "Counter") problems.push(`desktop: zone button did not select Counter (got ${zoneAfter})`);

  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    title: document.title,
    h1: document.querySelector("h1")?.textContent?.trim(),
    jsonLd: Boolean(document.querySelector('script[type="application/ld+json"]')),
    hotspots: document.querySelectorAll(".hotspot").length,
    loaderPresent: Boolean(document.querySelector(".loader")),
  }));
  console.log("desktop metrics", metrics);
  if (metrics.scrollWidth > metrics.clientWidth + 1) {
    problems.push(`desktop: horizontal overflow ${metrics.scrollWidth} > ${metrics.clientWidth}`);
  }
  if (!metrics.jsonLd) problems.push("desktop: JSON-LD missing");
  await page.close();
}

async function runStore() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(`store console: ${msg.text()}`);
  });
  page.on("pageerror", (error) => problems.push(`store pageerror: ${error.message}`));

  await page.goto(`${BASE}/?view=3d&debug=1`, { waitUntil: "networkidle" });
  await hideLoader(page);
  await focusExperience(page);

  // Switch rooms with the room switcher.
  await page.locator(".room-switch button").nth(1).click();
  await page.waitForFunction(() => !document.querySelector(".loader"), null, { timeout: 90000 }).catch(() => {
    problems.push("store: loader never finished after switching rooms");
  });
  await settle(page, 1200);
  const pressed = await page.locator('.room-switch button[aria-pressed="true"]').textContent();
  if (!pressed?.includes("Mtaani")) problems.push(`store: room switcher shows "${pressed}" instead of the store`);
  await page.screenshot({ path: `${OUT}/11-store-exterior-desktop.png`, timeout: 120000 });

  const start = await player(page);
  if (!start || start.z < 18) problems.push("store: player did not respawn on the street");

  const atDoor = await walk(page, ["KeyW", "ShiftLeft"], (s) => s.z < 3);
  await settle(page, 900);
  await page.screenshot({ path: `${OUT}/12-store-door-desktop.png`, timeout: 120000 });
  const inside = await walk(page, ["KeyW", "ShiftLeft"], (s) => s.z < -2);
  if (!inside || inside.z > -1.5) problems.push(`store: never got inside (z=${atDoor?.z} then ${inside?.z})`);
  await settle(page, 900);
  await page.screenshot({ path: `${OUT}/13-store-interior-desktop.png`, timeout: 120000 });

  const hotspots = await page.locator(".hotspot").count();
  if (hotspots !== 4) problems.push(`store: expected 4 hotspots, found ${hotspots}`);

  // Collision: the counter blocks the way to the back wall (centre aisle).
  const blocked = await walk(page, ["KeyW", "ShiftLeft"], (s) => s.z < -9, 25000);
  if (blocked && blocked.z < -7.4) problems.push(`store: walked through the counter (z=${blocked.z})`);

  for (const name of ["Court Sneaker", "Mtaani Dad Cap"]) {
    await page.locator(`.hotspot[aria-label^="${name}"]`).dispatchEvent("click");
    await page.waitForSelector(".inspect-bar", { timeout: 5000 }).catch(() => {
      problems.push(`store: ${name} did not enter inspect mode`);
    });
    await page.waitForTimeout(3500);
    await page.screenshot({ path: `${OUT}/14-store-${name.split(" ")[0].toLowerCase()}-desktop.png`, timeout: 120000 });
    if (name === "Mtaani Dad Cap") {
      await page.keyboard.press("Enter");
      await page.waitForSelector(".product-panel", { timeout: 5000 }).catch(() => {
        problems.push("store: product panel did not open for Resonance");
      });
      await settle(page, 600);
      await page.screenshot({ path: `${OUT}/15-store-panel-desktop.png`, timeout: 120000 });
      await page.keyboard.press("Escape");
      await page.waitForTimeout(400);
    }
    await page.keyboard.press("Escape");
    await page.waitForTimeout(3500);
  }

  // And back to the design shop.
  await page.locator(".room-switch button").nth(0).click();
  await page.waitForFunction(() => !document.querySelector(".loader"), null, { timeout: 90000 }).catch(() => {
    problems.push("store: loader never finished after switching back");
  });
  await settle(page, 1000);
  const back = await page.locator('.room-switch button[aria-pressed="true"]').textContent();
  if (!back?.includes("Kijani")) problems.push("store: could not switch back to Kijani House");
  await page.close();
}

async function runMobile() {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(`mobile console: ${msg.text()}`);
  });
  page.on("pageerror", (error) => problems.push(`mobile pageerror: ${error.message}`));

  await page.goto(`${BASE}/?view=3d&debug=1`, { waitUntil: "networkidle" });
  await hideLoader(page);
  await settle(page, 700);
  await page.screenshot({ path: `${OUT}/16-hero-mobile.png`, timeout: 120000 });

  await focusExperience(page);
  await page.screenshot({ path: `${OUT}/17-exterior-mobile.png`, timeout: 120000 });

  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    joystick: Boolean(document.querySelector(".joystick")),
  }));
  console.log("mobile metrics", metrics);
  if (!metrics.joystick) problems.push("mobile: virtual joystick missing");
  if (metrics.scrollWidth > metrics.clientWidth + 1) {
    problems.push(`mobile: horizontal overflow ${metrics.scrollWidth} > ${metrics.clientWidth}`);
  }
  await page.close();
}

async function runFallback() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${BASE}/?view=2d`, { waitUntil: "networkidle" });
  await settle(page, 500);
  const section = page.locator("#showroom-experience");
  await section.scrollIntoViewIfNeeded();
  await settle(page, 400);
  await page.screenshot({ path: `${OUT}/10-fallback-2d.png`, timeout: 120000 });
  const note = await page.locator(".fallback__note").innerText().catch(() => "");
  console.log("fallback note:", note.replace(/\s+/g, " ").trim());
  await page.close();
}

async function runReducedMotion() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await settle(page, 700);
  const hasFallback = await page.locator(".fallback").count();
  console.log("reduced motion fallback:", hasFallback > 0);
  if (!hasFallback) problems.push("reduced motion: expected 2D fallback");
  await page.close();
}

try {
  await runDesktop();
  await runStore();
  await runMobile();
  await runFallback();
  await runReducedMotion();
} finally {
  await browser.close();
}

if (problems.length) {
  console.log("\nPROBLEMS:");
  for (const problem of problems) console.log(" -", problem);
  process.exitCode = 1;
} else {
  console.log("\nNo console errors, overflow or missing UI detected.");
}

