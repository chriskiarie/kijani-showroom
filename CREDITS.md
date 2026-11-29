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

Optimised with `gltf-transform` (Meshopt compression + WebP textures). Original
files are in `assets-src/models/` locally and are not committed.

## Environment & textures — Poly Haven, CC0

| Asset | Creator | Source |
| --- | --- | --- |
| Spruit Sunrise HDRI (1k) | Greg Zaal | <https://polyhaven.com/a/spruit_sunrise> |
| Herringbone Parquet (diffuse/normal/ARM) | Poly Haven contributors | <https://polyhaven.com/a/herringbone_parquet> |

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

The clothing store, its sign, garments, sneakers, cap, sculpture and music
posters are original procedural artwork generated in code. The poster titles
and bands are fictional. No third-party photos or models are used in that room.

## Software

Next.js, React, React Three Fiber, drei, three.js —
MIT / Apache-2.0 licences. `gltf-transform` (MIT) for model compression.
Playwright (Apache-2.0) for QA. `sharp` (Apache-2.0) for image/OG generation.

## No affiliation

Not affiliated with any real retailer. No real orders, payments or personal data
are collected by this demo; the enquiry form only sends what a visitor types, to
the inbox configured via Web3Forms.
