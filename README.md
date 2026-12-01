# RX Engine

3D storefronts that run in the browser. A shop owner sends a spreadsheet of products and photos; customers walk the shop on their phone or laptop, open a product and order on WhatsApp.

One codebase, two kinds of deployment:

| Deploy | `NEXT_PUBLIC_CLIENT` | What `/` shows |
| --- | --- | --- |
| Product website | unset | The RX Engine site, with two fictional demo stores at `/demo/boutique/` and `/demo/store/` |
| Client shop | the client id, e.g. `acme` | That client's own store |

## Stack

Next.js 16 (static export, `out/`), React 19, React Three Fiber, drei, three.js, TypeScript. Self-hosted fonts. No server: any static host works (Vercel today).

## Run it

```bash
npm install
npm run dev                         # product site at http://localhost:3000
NEXT_PUBLIC_CLIENT=demo npm run dev # the Kijani demo shop at /
npm run verify                      # typecheck, lint, build, smoke test
```

`npm run qa` expects a finished `npm run build`. It serves `out/`, then checks the landing page (desktop and phone), both demo rooms (load, errors, payload under 8 MB) and that no invented contact details are present.

## Where things live

- `src/config/product.ts`: all wording and pricing on the product website.
- `src/config/clients/`: one config per shop; `src/config/kits.ts`: the room kits.
- `scripts/new-client.mjs`: scaffold a client (`npm run new-client -- <id> "<Shop Name>" --kit boutique`).
- `scripts/import-catalogue.mjs`: spreadsheet and photos to catalogue JSON.
- `/admin`: browser catalogue editor that exports a zip.
- `docs/TEMPLATE.md`: how kits, clients, theming, import and analytics fit together.
- `docs/OPERATIONS.md`: running the business: onboarding a client, deploying, updating, support.
- `assets-ledger.json`, `CREDITS.md`: the source and licence of every file in `public/`; `npm run check:assets` fails the build if one is missing.

## Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_CLIENT` | client deploys | Which client config to build. Leave unset for the product site |
| `NEXT_PUBLIC_SITE_URL` | both | Public URL, for canonical links, sitemap and share images |
| `NEXT_PUBLIC_WEB3FORMS_KEY` | both | Enquiry form delivery. Without it the product site falls back to WhatsApp or email |
| `NEXT_PUBLIC_RX_WHATSAPP`, `NEXT_PUBLIC_RX_EMAIL` | product site | Contact details shown on the site. Blank hides them |
| `NEXT_PUBLIC_INDEXABLE` | both | Set to `1` when ready for search engines. Sites are `noindex` until then |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`, `NEXT_PUBLIC_UMAMI_ID` | both | Optional cookie-free analytics |

## Licences

Models, images and type are used under the licences in [CREDITS.md](CREDITS.md). The demo stores are fictional.
