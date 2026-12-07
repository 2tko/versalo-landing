// Renders public/og-image.png (1200x630) from an inline SVG. Run with: npm run og
import sharp from 'sharp';

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="glow" cx="85%" cy="15%" r="60%">
      <stop offset="0" stop-color="#34d399" stop-opacity="0.22"/>
      <stop offset="1" stop-color="#34d399" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#ffffff"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect x="0" y="0" width="1200" height="10" fill="#047857"/>
  <g transform="translate(80 84)">
    <rect width="56" height="56" rx="14" fill="#0b1b3a"/>
    <path d="M14 16.6 28 40.25l14-23.65" fill="none" stroke="#34d399" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="76" y="40" font-family="Helvetica Neue, Arial, sans-serif" font-size="38" font-weight="700" fill="#0b1b3a">Versalo</text>
  </g>
  <text font-family="Helvetica Neue, Arial, sans-serif" font-weight="800" font-size="92" fill="#0b1b3a" letter-spacing="-3">
    <tspan x="80" y="290">Sell in 30 languages</tspan>
    <tspan x="80" y="392">by Friday</tspan>
  </text>
  <text x="80" y="478" font-family="Helvetica Neue, Arial, sans-serif" font-size="34" fill="#4b5a78">One-click translation for Shopify stores. Starter $19/month.</text>
  <g font-family="Helvetica Neue, Arial, sans-serif" font-size="22" font-weight="700">
    ${['EN', 'DE', 'FR', 'ES', 'JA', '+25'].map((code, i) => `
      <rect x="${80 + i * 92}" y="530" width="76" height="44" rx="22" fill="${i === 5 ? '#047857' : '#ecfdf5'}" stroke="#a7f3d0"/>
      <text x="${118 + i * 92}" y="559" text-anchor="middle" fill="${i === 5 ? '#ffffff' : '#065f46'}">${code}</text>`).join('')}
  </g>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true }).toFile('public/og-image.png');
console.log('public/og-image.png written');
