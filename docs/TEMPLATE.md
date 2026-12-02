# RX Engine template core

One codebase, many clients. A client site is the shared engine plus one config file.

## Two kinds of deployment

- **Product site** (`NEXT_PUBLIC_CLIENT` unset): the RX Engine website at `/`, with the two fictional demo stores at `/demo/boutique/` and `/demo/store/`. Wording lives in `src/config/product.ts`; styles in `src/app/product.css`. Contact details come from `NEXT_PUBLIC_RX_WHATSAPP` and `NEXT_PUBLIC_RX_EMAIL`; if blank they are hidden. Pricing in `product.ts` is indicative. The site is `noindex` until `NEXT_PUBLIC_INDEXABLE=1`.
- **Client site** (`NEXT_PUBLIC_CLIENT=<id>`): that client's own store at `/`. The `/demo/` routes redirect to `/`.

The demo shop has no real phone, email, address or WhatsApp number. Its order button shows the message a real store would send.

## Pieces

| Piece | File | What it is |
| --- | --- | --- |
| Room kit | `src/config/kits.ts` | Reusable floor plan: spawn, door, walkable area, blockers. No client content. Kits: `boutique`, `clothing-store`. |
| Client config | `src/config/client.ts` | The `ClientConfig` type and `validateClient()`. |
| Clients | `src/config/clients/*.ts` | One file per client. `demo.ts` is the example. |
| Registry | `src/config/clients/index.ts` | Maps client id to config. `NEXT_PUBLIC_CLIENT` picks one at build time. |
| Rooms | `src/config/rooms.ts` | Builds each room from client + kit. Do not edit per client. |

## Add a client

Fastest: `npm run new-client -- <id> "<Shop Name>" [--kit boutique|clothing-store] [--city X]`. It writes the client config, registers it, creates `data/<id>/products.csv` with placeholder photos and runs the importer. Then edit the TODOs in the config, replace the CSV and photos, and set `NEXT_PUBLIC_CLIENT=<id>` on Vercel. Room ids are free-form strings. The boutique kit has 10 frame slots, the clothing store 6; the store's built-in garments stay in every store client.

By hand:

1. Copy `src/config/clients/demo.ts` to `src/config/clients/<id>.ts`.
2. Fill in `brand` (name, contact, hours, theme colours), then each room: `kit`, `label`, `blurb`, `zones`, `products`.
3. Register it in `src/config/clients/index.ts`.
4. Build for that client: `NEXT_PUBLIC_CLIENT=<id> npm run build`.

`validateClient()` runs during the build and lists every problem at once (duplicate slugs, missing zones, bad coordinates, model paths without a leading `/`), so a broken config fails the deploy.

## Theming a room

Each room can set `theme` (any of the colours above, partial is fine) and `sign` (`text`, `sub`, `wordmark`) in its client config. Unset colours fall back to the kit default. Site-wide colours come from `brand.theme`.

## Import products from a spreadsheet

1. Fill a CSV with the columns: `slug,name,category,price,description,story,materials,dimensions,leadTime,image,imageAlt,credit,licence,shape,colour`. `image` holds one to six paths relative to the CSV, separated by `|`. `shape` (optional: vase, bowl, mug, bottle, jar, book, box, lamp, cushion, basket) and `colour` (hex) make the product stand on a floor plinth in the room as a 3D stand-in; blank means a framed photo on a wall. See `data/sample/products.csv`.
2. Run `node scripts/import-catalogue.mjs <client-id> <products.csv> [room-id]`. It checks every row (empty fields, bad slug, bad price, duplicates, missing image, image over 400 KB after compression) and lists all problems at once.
3. It writes `src/config/clients/<client-id>/<room-id>.json` and optimised images to `public/clients/<client-id>/`.
4. In the client file, use `productsFromCatalogue(rows, kit, brand.name)`. Products are hung on the kit's wall slots (`frameSlots`) in CSV order. A room with more products than slots fails the build and says how many to move.

`src/config/clients/sample.ts` is a whole client built this way. Build it with `NEXT_PUBLIC_CLIENT=sample npm run build`.

## Catalogue editor (/admin)

`/admin` is a browser-only editor for the active client's products (not linked from the site, `noindex`, and the site already disallows crawlers). The client can edit names, prices, text, reorder wall slots, add or replace photos (shrunk to webp in the browser, max 400 KB) or load their own CSV. It validates with the same rules as the importer and downloads a zip: `products.csv` plus `images/`. Drafts are kept in the browser's local storage.

Publishing stays with the developer: unzip, run `node scripts/import-catalogue.mjs <client> products.csv <room>`, commit. The page has no login because it cannot publish anything; a real save-to-site flow (accounts, a database, a deploy hook) is a later phase.

## Selling on WhatsApp

Every product panel and 2D card has an **Order on WhatsApp** button. It opens a chat with the client's number and a typed message: shop, product, price and a link `/?product=<slug>` that opens that product's panel for anyone who taps it. The number comes from `commerce.whatsapp` in the client config (falls back to `brand.whatsapp`); Kenyan `07…`/`01…` numbers are converted to `254…`. Set `NEXT_PUBLIC_SITE_URL` per client so the link points at their real domain.

## Analytics

Privacy-friendly and cookie-free, so no consent banner is needed. Set per client in the environment: `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` (and `NEXT_PUBLIC_PLAUSIBLE_SRC` if self-hosted) or `NEXT_PUBLIC_UMAMI_ID` (and `NEXT_PUBLIC_UMAMI_SRC`). With neither set nothing loads and nothing is sent.

Events (`src/lib/analytics.ts`): `mode_detected` (3d or 2d), `room_switch`, `product_view`, `whatsapp_click` (panel or card), `enquiry_sent`. They carry a product slug or room id only, never names, emails or phone numbers. Page views come from the provider's script. In Plausible, add each event name as a goal to see it in the dashboard.

## Asset ledger

Every file in `public/` must have an entry in `assets-ledger.json` (creator, licence, source). `npm run check:assets` runs automatically before each build and fails on unlisted files, licences outside the allow-list (CC0, CC BY 3.0, Pexels, OFL, Original, Owner-supplied) and stale entries. Client photos are covered by the `public/clients/` entry; the contract makes the client warrant those rights. Before a public launch run `npm run check:assets -- --launch`.

## Page copy

All headings and paragraphs on the 2D page live in `brand.copy` (hero, collection, about with stats, visit, FAQ intro, keywords, price range, area name). The about stat with value `"years"` is computed from `founded`. See the override block in `src/config/clients/sample.ts`.

## Known limits (next steps)

- `RoomId` is still the union `"showroom" | "store"`; a new client with other room ids needs it widened to `string` (Phase 2 follow-up).
- Per-room theme covers wall, backWall, facade, panel, ink, accent, accentDeep and the sign text/wordmark. Floors, furniture, plants and lighting are still kit-owned.
- Products still carry their 3D placement (hotspot, model) in the config; the CSV import (Phase 3) will generate the data and place products into kit slots automatically.
