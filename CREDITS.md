# Credits & licences

This is a concept portfolio demo. The shop, products, prices and people are
fictional; every external asset below is real and used under the stated licence.
The same list is rendered on the live `/credits/` page.

## 3D models — Poly Haven, CC0

CC0 needs no attribution, but we credit the source anyway.

| Model | Source |
| --- | --- |
| Ceramic Vase 01 | <https://polyhaven.com/a/ceramic_vase_01> |
| Mid-century Lounge Chair | <https://polyhaven.com/a/mid_century_lounge_chair> |
| Brass Candleholders | <https://polyhaven.com/a/brass_candleholders> |
| Ceramic Pot | <https://polyhaven.com/a/ceramic_pot> |
| Calathea Orbifolia | <https://polyhaven.com/a/calathea_orbifolia_01> |
| Potted Plant 01 (store) | <https://polyhaven.com/a/potted_plant_01> |
| Vintage Suitcase (store) | <https://polyhaven.com/a/vintage_suitcase> |
| Ottoman 01 (store) | <https://polyhaven.com/a/Ottoman_01> |

Optimised with `gltf-transform` (Meshopt compression + WebP textures). Original
files are in `assets-src/models/` locally and are not committed.

## 3D models — Poly Pizza (store)

The Mtaani Supply Co. props use these free models. CC BY 3.0 models are
attributed here and on the `/credits/` page; CC0 needs no attribution but is
credited anyway.

| Model | Creator | Licence | Source |
| --- | --- | --- | --- |
| Jacket (bomber) | Polygonal Mind | CC0 1.0 | <https://poly.pizza/m/eeKk3ObCbf> |
| T Shirt | Nour | CC BY 3.0 | <https://poly.pizza/m/oZOt671DyI> |
| Cap | J-Toastie | CC BY 3.0 | <https://poly.pizza/m/aWxhfEnYwl> |
| Sneakers | Poly by Google | CC BY 3.0 | <https://poly.pizza/m/2cAXk_gG3Eh> |
| Mannequin | reyshapes | CC0 1.0 | <https://poly.pizza/m/tYwjQJvcFX> |
| Record Player | Poly by Google | CC BY 3.0 | <https://poly.pizza/m/4-d0cvpHjpS> |
| Speaker | iPoly3D | CC0 1.0 | <https://poly.pizza/m/zOQOThSpuo> |
| Vinyl Stack | TRASH-TANUKI | CC BY 3.0 | <https://poly.pizza/m/7leUA3Sg4iV> |
| Hanger rail | MilkAndBanana | CC0 1.0 | <https://poly.pizza/m/hTpVcqXq4i> |

Downloaded and optimised by `scripts/fetch-store-assets.mjs` (Meshopt + WebP).
Output lives in `public/models/store/`.

## Environment & textures — Poly Haven, CC0

| Asset | Creator | Source |
| --- | --- | --- |
| Spruit Sunrise HDRI (1k) | Greg Zaal | <https://polyhaven.com/a/spruit_sunrise> |
| Herringbone Parquet (diffuse/normal/ARM) | Poly Haven contributors | <https://polyhaven.com/a/herringbone_parquet> |
| Terrazzo Tiles (diffuse/normal/ARM) | Poly Haven contributors | <https://polyhaven.com/a/terrazzo_tiles> |

## Photography — Pexels License

Product and interior photographs are free to use under the
[Pexels License](https://www.pexels.com/license/) (no attribution required, but
credited here and on each image).

| Product | Photographers |
| --- | --- |
| Nyota Vase | Mikhail Nilov, RDNE Stock project, Anete Lusina |
| Mara Lounge Chair | Max Vakhtbovycn, Rachel Claire |
| Ember Candle Pair | Julia Filirovska, Ivan Samkov, Max Vakhtbovycn |
| Loom Pouf | Max Vakhtbovycn |

Source photo IDs are recorded in `assets-src/photos/` during optimisation. Final
images are WebP in `public/images/products/`.

## Typefaces — SIL Open Font License 1.1

| Font | Designer | Source |
| --- | --- | --- |
| Fraunces | Undercase Type | <https://fonts.google.com/specimen/Fraunces> |
| Manrope | Mikhail Sharanda | <https://fonts.google.com/specimen/Manrope> |

Both are self-hosted as variable `woff2` files in `src/app/fonts/`.

## Mtaani Supply Co. (second room)

The store architecture, rails and pendant lamps are original procedural
artwork generated in code. The hanging rack garments (instanced), hero garments, sneakers,
cap, mannequin, plants, luggage and record-shop props are the free glTF models
listed above. The wall art is owner-supplied demo imagery (see below); the poster
titles and bands are fictional. Poster artwork is designed to be swapped for the
owner's own images later.

## Software

Next.js, React, React Three Fiber, drei, three.js —
MIT / Apache-2.0 licences. `gltf-transform` (MIT) for model compression.
Playwright (Apache-2.0) for QA. `sharp` (Apache-2.0) for image/OG generation.

## No affiliation

Not affiliated with any real retailer. No real orders, payments or personal data
are collected by this demo; the enquiry form only sends what a visitor types, to
the inbox configured via Web3Forms.

## Demo wall art (placeholder)
The store's back-wall prints in `public/posters/` (four album covers and the heart/Africa print) were supplied by the site owner for demo purposes only. The album covers are copyrighted by their owners and must be replaced with client-supplied artwork before public launch.

## Fonts
The Mtaani storefront wordmark uses Playfair Display Italic (SIL Open Font License 1.1), via the `@fontsource/playfair-display` package.
