// YouTube kapağı 1280x720: node araclar/kapak.js bolum1
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { ciz } = require('../karakterler/karakter');
const BOLUM = path.resolve(process.argv[2] || 'bolum1');
const INK = '#1b1410';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a0f4a"/><stop offset="0.55" stop-color="#16123a"/><stop offset="1" stop-color="#070a1f"/></linearGradient>
  <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ff9a3c" stop-opacity="0.85"/><stop offset="0.5" stop-color="#ff5a2c" stop-opacity="0.3"/><stop offset="1" stop-color="#ff5a2c" stop-opacity="0"/></radialGradient>
  <radialGradient id="glow2" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#6fd0ff" stop-opacity="0.8"/><stop offset="1" stop-color="#6fd0ff" stop-opacity="0"/></radialGradient>
  <filter id="beyaz" x="-20%" y="-20%" width="140%" height="140%">
    <feMorphology in="SourceAlpha" operator="dilate" radius="9" result="d"/>
    <feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/>
    <feMerge><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="doygun"><feColorMatrix type="saturate" values="1.35"/></filter>
</defs>
<rect width="1280" height="720" fill="url(#bg)"/>
${Array.from({ length: 14 }, (_, i) => `<path d="M 330,360 L ${330 + Math.cos(i / 14 * Math.PI * 2) * 1200},${360 + Math.sin(i / 14 * Math.PI * 2) * 1200} L ${330 + Math.cos((i + 0.45) / 14 * Math.PI * 2) * 1200},${360 + Math.sin((i + 0.45) / 14 * Math.PI * 2) * 1200} Z" fill="#ffffff" opacity="0.035"/>`).join('')}
<circle cx="330" cy="380" r="380" fill="url(#glow)"/>
<g filter="url(#beyaz)"><g filter="url(#doygun)" transform="translate(330,330) scale(1.12)">${ciz('mert', { ifade: 'korkmus', agiz: 'o', kollar: null, bacak: false, id: 'kp', lw: 1.3, kafaAci: -6 })}</g></g>
<g fill="#9fe0ff" stroke="#1b1410" stroke-width="5">
  <path d="M 560,170 q 22,34 0,50 q -22,-16 0,-50 Z"/><path d="M 600,250 q 16,26 0,38 q -16,-12 0,-38 Z"/><path d="M 90,190 q 18,28 0,42 q -18,-14 0,-42 Z"/></g>
<circle cx="1020" cy="480" r="250" fill="url(#glow2)"/>
<g transform="translate(1020,500) rotate(9)" filter="url(#beyaz)">
  <rect x="-150" y="-260" width="300" height="520" rx="40" fill="#15171c" stroke="${INK}" stroke-width="8"/>
  <rect x="-134" y="-244" width="268" height="488" rx="30" fill="#f3f4f7"/>
  <path d="M -134,-214 Q -134,-244 -104,-244 L 104,-244 Q 134,-244 134,-214 L 134,-120 L -134,-120 Z" fill="#b3261e"/>
  <text x="0" y="-176" text-anchor="middle" font-family="Inter" font-weight="900" font-size="34" fill="#fff">YARIN HABER</text>
  <text x="0" y="-136" text-anchor="middle" font-family="Inter" font-weight="800" font-size="24" fill="#ffd23f">13 ARALIK</text>
  <rect x="-112" y="-100" width="224" height="130" rx="12" fill="#20223a"/>
  <g transform="translate(-10,10) rotate(-24) scale(0.22)"><circle cx="-190" cy="-70" r="72" fill="#17171c"/><circle cx="190" cy="-70" r="72" fill="#17171c"/>
    <path d="M -250,-120 Q -230,-190 -150,-190 L 60,-150 Q 140,-150 160,-200 L 250,-200 Q 290,-150 270,-110 L 120,-100 Q 60,-80 -60,-90 Q -140,-140 -250,-120 Z" fill="#d23a2e"/></g>
  <rect x="-112" y="44" width="140" height="34" rx="8" fill="#b3261e"/><text x="-42" y="68" text-anchor="middle" font-family="Inter" font-weight="900" font-size="18" fill="#fff">SON DAKİKA</text>
  <text x="-112" y="118" font-family="Inter" font-weight="900" font-size="30" fill="#11141c">Kurye kazası:</text>
  <text x="-112" y="156" font-family="Inter" font-weight="900" font-size="30" fill="#11141c">Turuncu montlu</text>
  <text x="-112" y="194" font-family="Inter" font-weight="900" font-size="30" fill="#b3261e">genç…</text>
</g>
<g font-family="Inter" font-weight="900" text-anchor="middle" stroke="${INK}" stroke-linejoin="round" paint-order="stroke">
  <text x="980" y="118" font-size="104" fill="#ffd23f" stroke-width="22" transform="rotate(-4 980 118)">YARININ</text>
  <text x="980" y="226" font-size="112" fill="#ffffff" stroke-width="22" transform="rotate(-4 980 226)">HABERİ</text>
</g>
<g transform="translate(700,600) rotate(-8)"><rect x="-70" y="-46" width="140" height="92" rx="18" fill="#e8452c" stroke="${INK}" stroke-width="6"/>
  <text x="0" y="22" text-anchor="middle" font-family="Inter" font-weight="900" font-size="64" fill="#fff">?!</text></g>
</svg>`;

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.setContent(`<body style="margin:0">${svg}</body>`); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(BOLUM, 'kapak.png') });
  await p.setViewportSize({ width: 1280, height: 720 });
  await b.close();
})();
