import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
const out = 'public/images/products';
await mkdir(out,{recursive:true});
const map = {
  'nyota-vase': [40213476,4611227,4207892],
  'mara-chair': [38278216,29383085,31361660],
  'ember-candles': [38800613,8085960,1866149],
  'loom-pouf': [27495833,1571460,31361660],
};
for (const [slug, ids] of Object.entries(map)) {
  for (let i=0;i<ids.length;i++) {
    const src = `assets-src/photos/pexels-${ids[i]}.jpg`;
    await sharp(src).resize(1100,1100,{fit:'cover',position:'centre'}).webp({quality:82}).toFile(path.join(out,`${slug}-${i+1}.webp`));
    console.log(slug, i+1, ids[i]);
  }
}
// Floor maps: diffuse/arm 1024, normal 512.
const tex = 'assets-src/textures/herringbone_parquet';
await mkdir('public/textures',{recursive:true});
await sharp(path.join(tex,'herringbone_parquet_diff_1k.jpg')).resize(1024,1024).webp({quality:80}).toFile('public/textures/herringbone-diffuse.webp');
await sharp(path.join(tex,'herringbone_parquet_arm_1k.jpg')).resize(1024,1024).webp({quality:80}).toFile('public/textures/herringbone-arm.webp');
await sharp(path.join(tex,'herringbone_parquet_nor_gl_1k.jpg')).resize(512,512).webp({quality:80}).toFile('public/textures/herringbone-normal.webp');

// Store floor: Poly Haven terrazzo tiles (CC0). Diffuse 1024, normal 512, ARM 1024.
const terrazzo = 'assets-src/store/textures';
await sharp(path.join(terrazzo,'terrazzo-diffuse.jpg')).resize(1024,1024).webp({quality:82}).toFile('public/textures/terrazzo-diffuse.webp');
await sharp(path.join(terrazzo,'terrazzo-arm.jpg')).resize(1024,1024).webp({quality:80}).toFile('public/textures/terrazzo-arm.webp');
await sharp(path.join(terrazzo,'terrazzo-normal.jpg')).resize(512,512).webp({quality:80}).toFile('public/textures/terrazzo-normal.webp');
console.log('terrazzo floor maps');
