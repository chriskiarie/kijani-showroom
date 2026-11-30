#!/usr/bin/env node
/**
 * Generates the demo wall posters. They are original artwork (geometric
 * colour fields with invented titles), so they carry no third-party rights.
 *   node scripts/make-posters.mjs
 */
import sharp from "sharp";

const S = 1024;
const posters = {
  "poster-sun": `
    <rect width="${S}" height="${S}" fill="#e9c9a0"/>
    <circle cx="512" cy="430" r="250" fill="#c4572f"/>
    <rect y="680" width="${S}" height="344" fill="#1f3d38"/>
    <rect y="680" width="${S}" height="14" fill="#e9c9a0"/>
    <g fill="#e9c9a0" font-family="Georgia, serif"><text x="64" y="900" font-size="64" font-style="italic">Golden Hour</text>
    <text x="64" y="950" font-size="26" letter-spacing="8">MTAANI SESSIONS · VOL. 1</text></g>`,
  "poster-arch": `
    <rect width="${S}" height="${S}" fill="#1f3d38"/>
    <path d="M232 880V470a280 280 0 0 1 560 0v410Z" fill="#e9c9a0"/>
    <path d="M332 880V490a180 180 0 0 1 360 0v390Z" fill="#c4572f"/>
    <path d="M422 880V500a90 90 0 0 1 180 0v380Z" fill="#14110e"/>
    <g fill="#e9c9a0" font-family="Georgia, serif"><text x="64" y="960" font-size="26" letter-spacing="8">THE ARCH · EDITION 02</text></g>`,
  "poster-grid": `
    <rect width="${S}" height="${S}" fill="#f1ebde"/>
    ${[0,1,2,3].flatMap((r)=>[0,1,2,3].map((c)=>{
      const cols=["#c4572f","#1f3d38","#e9c9a0","#14110e","#b28a4a"];
      const shape=(r*4+c)%3;
      const x=96+c*208,y=96+r*208;
      return shape===0?`<rect x="${x}" y="${y}" width="160" height="160" fill="${cols[(r+c*2)%5]}"/>`
        :shape===1?`<circle cx="${x+80}" cy="${y+80}" r="80" fill="${cols[(r*2+c)%5]}"/>`
        :`<path d="M${x} ${y+160}A160 160 0 0 1 ${x+160} ${y+160}Z" fill="${cols[(r+c)%5]}"/>`;
    })).join("")}`,
  "poster-wave": `
    <rect width="${S}" height="${S}" fill="#c4572f"/>
    ${[0,1,2,3,4,5].map((i)=>`<path d="M0 ${300+i*90}Q256 ${220+i*90} 512 ${300+i*90}T1024 ${300+i*90}V1024H0Z" fill="${["#d98a52","#e9c9a0","#b28a4a","#1f3d38","#14110e","#0b2622"][i]}" opacity="${i<3?0.95:1}"/>`).join("")}
    <g fill="#f1ebde" font-family="Georgia, serif"><text x="64" y="150" font-size="72" font-style="italic">Long Rains</text>
    <text x="66" y="200" font-size="26" letter-spacing="8">MTAANI SUPPLY CO.</text></g>`,
};

for (const [name, body] of Object.entries(posters)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">${body}</svg>`;
  await sharp(Buffer.from(svg)).webp({ quality: 82 }).toFile(`public/posters/${name}.webp`);
  console.log("wrote", name);
}
