import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

await mkdir('public', { recursive: true });
const base = sharp('public/images/products/mara-chair-2.webp')
  .resize(1200, 630, { fit: 'cover', position: 'centre' })
  .modulate({ brightness: 0.82, saturation: 0.9 })
  .blur(1.4);

const overlay = Buffer.from(`
<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#181613" stop-opacity="0.88"/>
      <stop offset="0.62" stop-color="#181613" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#181613" stop-opacity="0.18"/>
    </linearGradient>
    <linearGradient id="b" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.55" stop-color="#181613" stop-opacity="0"/>
      <stop offset="1" stop-color="#181613" stop-opacity="0.7"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <rect width="1200" height="630" fill="url(#b)"/>
  <rect x="72" y="74" width="52" height="4" fill="#c88b5e"/>
  <text x="72" y="130" fill="#e9dbc7" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="700" letter-spacing="6">KIJANI HOUSE  ·  NAIROBI</text>
  <text x="72" y="268" fill="#f7f0e5" font-family="Georgia, 'Times New Roman', serif" font-size="86">Objects for</text>
  <text x="72" y="364" fill="#f7f0e5" font-family="Georgia, 'Times New Roman', serif" font-size="86" font-style="italic">considered living.</text>
  <text x="72" y="452" fill="#d9c8b2" font-family="Arial, Helvetica, sans-serif" font-size="24" letter-spacing="1">A 3D boutique showroom for slow-made ceramics,</text>
  <text x="72" y="486" fill="#d9c8b2" font-family="Arial, Helvetica, sans-serif" font-size="24" letter-spacing="1">textiles and furniture in Westlands.</text>
  <text x="72" y="560" fill="#c88b5e" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" letter-spacing="5">SCROLL TO ENTER  ?</text>
</svg>`);

await base.composite([{ input: overlay, top: 0, left: 0 }]).jpeg({ quality: 88, mozjpeg: true }).toFile('public/og.jpg');
console.log('wrote public/og.jpg');
