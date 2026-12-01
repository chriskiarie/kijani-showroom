# Operations runbook

How to run RX Engine as a service. Commands run from the repository root.

## 1. Deploy the product website

1. Vercel project from this repo, framework Next.js, build command `npm run build`, output `out`.
2. Environment: leave `NEXT_PUBLIC_CLIENT` **unset**. Set `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_RX_WHATSAPP`, `NEXT_PUBLIC_RX_EMAIL`, `NEXT_PUBLIC_WEB3FORMS_KEY`.
3. Open the preview URL. Send a test preview request and confirm it arrives.
4. When ready for the public, set `NEXT_PUBLIC_INDEXABLE=1` and redeploy.

## 2. Onboard a client

| Step | Action | Time |
| --- | --- | --- |
| 1 | Send the client `/templates/rx-products-template.csv` and ask for logo, two brand colours, WhatsApp number, email, domain and one photo per product | n/a |
| 2 | `npm run new-client -- <id> "<Shop Name>" --kit boutique` (or `clothing-store`) | 5 min |
| 3 | Edit the TODOs in `src/config/clients/<id>.ts`: tagline, copy, colours, sign text, WhatsApp number, hours, address | 45 min |
| 4 | Put the client's CSV and photos in `data/<id>/`, run `node scripts/import-catalogue.mjs <id> data/<id>/products.csv` and fix any errors it lists | 30 min |
| 5 | Log every supplied photo or logo in `assets-ledger.json` (licence `Owner-supplied`); `npm run check:assets` must pass | 10 min |
| 6 | `NEXT_PUBLIC_CLIENT=<id> npm run build`, then `npm run serve` and walk the shop on a real phone | 30 min |
| 7 | New Vercel project from the same repo with `NEXT_PUBLIC_CLIENT=<id>` and `NEXT_PUBLIC_SITE_URL`; send the preview link | 15 min |
| 8 | After approval and the deposit: add the client's domain in Vercel, set `NEXT_PUBLIC_INDEXABLE=1` | 15 min |

Always check the client's own phone number in the WhatsApp link before sending the preview.

## 3. Update a live client

Client edits prices and photos in `/admin`, downloads the zip and sends it. Unzip into `data/<id>/`, run the importer, commit to master; the client's Vercel project redeploys.

## 4. Before every release

`npm run verify`. Then open the product site and each live client on a real phone.

## 5. Not built yet

M-PESA checkout, a login on `/admin`, one-click publishing, real 3D clothing models, per-client favicons. See the Build Plan document for status.
