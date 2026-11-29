# Kijani House — 3D boutique showroom

A pitch-ready concept demo for a small Nairobi design shop: a first-person
walk (WASD / arrow keys / touch joystick) from the street, through a glass door
that opens as you arrive, into a 3D room with product hotspots and an enquiry
flow. The entire site is static HTML/CSS/JS
exported by Next.js, so it can live on Cloudflare Pages with no server.

> Concept demo. The shop, people and makers are fictional. Photography, models
> and type are real and used under the licences listed in [CREDITS.md](CREDITS.md).

## Stack

- **Next.js 16** (App Router) with `output: "export"` — static `out/`
- **React Three Fiber + drei + three.js** for the room
- A custom first-person controller (keyboard, drag-to-look, touch joystick) with collision
- **TypeScript**, self-hosted **Fraunces** / **Manrope** variable fonts
- **Playwright** for the screenshot/QA script

The 3D canvas is dynamically imported client-only. All headings, copy, product
grid, FAQ, contact details and JSON-LD are pre-rendered as HTML so the page is
useful before (and without) WebGL.

## Run it

```bash
npm install
npm run dev            # http://localhost:3000
```

Static production build and local preview:

```bash
npm run build          # writes out/
npm run serve          # serves out/ on http://localhost:4173
```

Quality / demo overrides (query string):

| URL | Effect |
| --- | --- |
| `/?view=3d` | Force the 3D experience even on low-end signals |
| `/?view=2d` | Force the 2D product gallery |
| `/?perf=low` | Disable shadows, cap DPR at 1 |

## Where to edit content

Everything a shop would change lives in [`src/config/shop.ts`](src/config/shop.ts):

- shop name, sign text, address, phone, email, hours, socials
- palette and brass/glass colours
- products (copy, prices, specs, photography, hotspot + model placement)
- named camera zones
- FAQ entries and the credit table

Change a product there and the 3D scene, collection grid, detail drawer and
JSON-LD all follow.

The enquiry form posts to **Web3Forms**. Copy `.env.example` to `.env.local` and
set `NEXT_PUBLIC_WEB3FORMS_KEY`; without a key the form explains that delivery
is not configured and shows the email address instead.

## What the experience does

1. **Hero + approach.** The hero is plain HTML. The 3D section is a normal
   full-height block, so the page scrolls as usual. Click or press W/A/S/D inside it
   and you are walking: W/S forward and back, A/D strafe, Shift to run, drag (or Q/E)
   to look. Arrow keys work too once you have started walking. On touch devices a
   virtual joystick replaces the keys.
2. **Door.** The glass-and-bronze pivot door opens as you walk up to it and stays
   open once you are inside. It is solid until it has swung clear.
3. **Interior.** Walls, furniture, plants and planters have collision, so you
   slide along them instead of passing through.
4. **Hotspots.** Each product has a labelled hotspot. Selecting one opens a
   detail drawer with photography, specs, story and an inline enquiry form.
5. **Zones.** Entrance / Display A / Counter / Atelier buttons glide you to framed
   viewpoints. Press Enter next to a piece (a prompt appears) to open its details.

### Second room: Mtaani Supply Co.

A room switcher at the top of the stage swaps the design shop for a clothing
store with the same controls: a glass shopfront and lit sign you can look at from
the street, a door that opens as you arrive, rails of clothes left and right, a
counter you can look behind, a wall of music posters, and a lit sculpture on the
right. It is fully procedural (shapes, canvas posters, neon), so it adds no image
or model files, and it is only downloaded when you walk over to it. Rooms are
data-driven: see `src/config/rooms.ts` (bounds, colliders, zones) and
`src/config/store.ts` (brand, zones, products).

### Fallbacks

The 3D experience is skipped — and the 2D gallery shown instead — when:

- WebGL is unavailable or the scene throws,
- the device reports ≤ 4 CPU cores or ≤ 4 GB memory (or a small screen with ≤ 6
  cores),
- `prefers-reduced-motion: reduce` is set,
- or `?view=2d` is requested.

A runtime FPS guard downgrades shadows and DPR if the average frame rate drops
below ~38 fps during the first few seconds.

## Accessibility

- Skip link; semantic landmarks; one `h1`; visible `:focus-visible` rings.
- Keyboard: arrow keys change zones, Enter opens the active piece, Esc closes
  the drawer. The drawer traps focus and restores it on close.
- A polite live region announces the current zone and keyboard hints.
- Reduced-motion users get the static gallery; all animation durations collapse
  under the media query.
- Images carry descriptive alt text; hotspots have `aria-label`s; the form has
  labels, inline errors and a honeypot.

## Performance budget

Measured from the production `out/` build:

| Asset group | Transfer size |
| --- | --- |
| 5 optimised GLB models (Meshopt + WebP) | ~2.71 MB |
| Poly Haven HDRI (1k) | ~1.43 MB |
| Herringbone PBR maps (WebP) | ~0.16 MB |
| **Total 3D payload** | **~4.30 MB** |
| Product photography (12 WebP) | ~1.03 MB |
| **Whole static export** | **~7.49 MB** |

Techniques: client-only dynamic import of the scene, product GLBs mounted only
after the visitor nears the door, per-model Suspense boundaries, DPR capped at
2, lean `MeshStandardMaterial` overrides, and disposal of renderer/material
resources on unmount. Models are compressed with `gltf-transform`
(`meshopt` + `webp`).

## Verification

```bash
npm run typecheck                 # tsc --noEmit
npm run build                     # static export
npm run serve                     # in one shell
npm run shots                     # screenshots + console/overflow/a11y checks
```

`npm run shots` uses Playwright Chromium with ANGLE/D3D11 (force the GPU, since
software rendering times out on large screenshots). Screenshots land in
`shots/` (git-ignored). It checks desktop 1440×900, mobile 390×844, the
`?view=2d` fallback and the reduced-motion fallback for console errors,
horizontal overflow and missing JSON-LD.

## Deploy to Cloudflare Pages

The project is a pure static export, so there is nothing to run at the edge.

```bash
npm run build
```

Then either:

**Dashboard** — create a Pages project, connect the repo, and set:

- Framework preset: `Next.js (Static HTML Export)`
- Build command: `npm run build`
- Build output directory: `out`
- Environment variable: `NEXT_PUBLIC_WEB3FORMS_KEY` (optional)
- Node version: 20 or later

**Wrangler** —

```bash
npx wrangler pages project create kijani-showroom
npx wrangler pages deploy out --project-name kijani-showroom
```

Set `NEXT_PUBLIC_SITE_URL` to the final Pages URL before building so canonical,
Open Graph and sitemap URLs are correct.

## Known limits / honest notes

- Prices and stock are static config; there is no CMS or checkout.
- The enquiry form needs a Web3Forms key and network access; otherwise it shows
  the email fallback.
- The 3D room is a demo-scale set (9 × 10 m) with procedural furniture; it is
  not a surveyed architectural model.
- `robots.txt` and metadata are intentionally `noindex` because this is a
  concept demo — remove that when it becomes a real shop.
- On very old integrated GPUs the first frames can be slow while shaders
  compile; the FPS guard then drops shadows/DPR.
