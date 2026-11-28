import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://localhost:4173";
const OUT = "shots";
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({
  args: [
    "--use-gl=angle",
    "--use-angle=d3d11",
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

async function scrollToProgress(page, p) {
  await page.evaluate((progress) => {
    const section = document.querySelector("#showroom-experience");
    if (!section) return;
    const top = window.scrollY + section.getBoundingClientRect().top;
    const distance = section.offsetHeight - window.innerHeight;
    window.scrollTo(0, top + distance * progress);
  }, p);
  await settle(page, 1500);
}

async function runDesktop() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(`desktop console: ${msg.text()}`);
  });
  page.on("pageerror", (error) => problems.push(`desktop pageerror: ${error.message}`));

  await page.goto(`${BASE}/?view=3d`, { waitUntil: "networkidle" });
  await hideLoader(page);
  await settle(page, 900);
  await page.screenshot({ path: `${OUT}/01-hero-desktop.png`, timeout: 120000 });

  await scrollToProgress(page, 0);
  await page.screenshot({ path: `${OUT}/02-exterior-desktop.png`, timeout: 120000 });

  await scrollToProgress(page, 0.31);
  await page.screenshot({ path: `${OUT}/03-door-desktop.png`, timeout: 120000 });

  await scrollToProgress(page, 0.56);
  await page.screenshot({ path: `${OUT}/04-interior-desktop.png`, timeout: 120000 });

  await scrollToProgress(page, 0.82);
  const hotspots = await page.locator(".hotspot").count();
  if (hotspots === 0) problems.push("desktop: no hotspots found inside the room");
  await page.screenshot({ path: `${OUT}/05-orbit-desktop.png`, timeout: 120000 });

  const first = page.locator(".hotspot").first();
  if (await first.count()) {
    // Hotspots are 3D-projected; the first one may sit outside the viewport at
    // this exact framing, so dispatch the click instead of pointer-clicking.
    await first.dispatchEvent("click");
    await page.waitForSelector(".product-panel", { timeout: 5000 }).catch(() => {
      problems.push("desktop: product panel did not open");
    });
    await settle(page, 700);
    const panelFocus = await page.evaluate(() => document.activeElement?.getAttribute("aria-label"));
    if (panelFocus !== "Close details") problems.push("desktop: focus did not move into the panel");
    await page.screenshot({ path: `${OUT}/06-panel-desktop.png`, timeout: 120000 });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);
    const panelClosed = (await page.locator(".product-panel").count()) === 0;
    if (!panelClosed) problems.push("desktop: Escape did not close the panel");
  }

  // Keyboard zone navigation + Enter to open the zone's piece.
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(1200);
  const zoneAfterArrow = await page.evaluate(() =>
    document.querySelector('.zone-nav button[aria-pressed="true"]')?.textContent?.trim(),
  );
  if (!zoneAfterArrow || zoneAfterArrow === "Entrance") {
    problems.push(`desktop: ArrowRight did not change zone (got ${zoneAfterArrow})`);
  }
  await page.keyboard.press("Enter");
  await page.waitForTimeout(900);
  if ((await page.locator(".product-panel").count()) === 0) {
    problems.push("desktop: Enter did not open a product panel");
  } else {
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
  }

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

  await page.goto(`${BASE}/?view=3d`, { waitUntil: "networkidle" });
  await hideLoader(page);
  await settle(page, 700);
  await page.screenshot({ path: `${OUT}/07-hero-mobile.png`, timeout: 120000 });

  await scrollToProgress(page, 0.3);
  await page.screenshot({ path: `${OUT}/08-door-mobile.png`, timeout: 120000 });

  await scrollToProgress(page, 0.85);
  await page.screenshot({ path: `${OUT}/09-orbit-mobile.png`, timeout: 120000 });

  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    hotspots: document.querySelectorAll(".hotspot").length,
    zoneNav: Boolean(document.querySelector(".zone-nav")),
  }));
  console.log("mobile metrics", metrics);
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

