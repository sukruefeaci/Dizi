// Devir Teslim kapakları, 1280x720: node araclar/kapak_dt.js devir_teslim/bolum1
const path = require('path');
const { chromium } = require('playwright');
const { ciz } = require('../karakterler/karakter');
const BOLUM = path.resolve(process.argv[2] || 'devir_teslim/bolum1');
const N = parseInt(path.basename(BOLUM).replace(/\D/g, ''));
const INK = '#1b1410';

const AYAR = {
  1: { k: [['tunc', { ifade: 'mutlu', agiz: 'gulumseme', kollar: 'tut', esya: 'kart', kafaAci: 4 }, 640, 0.5, 300],
           ['can', { ifade: 'saskin', agiz: 'o', kollar: 'tut', esya: 'anahtar', kafaAci: -6 }, 290, 0.72, 330]],
       yazi: ['BÜFEYİ', 'SATIYOR?!'], glow: '#ff9a3c', glow2: '#ff4a6a' },
};

const A = AYAR[N];
const karakterler = A.k.map(([ad, d, x, s, y], i) =>
  `<g filter="url(#beyaz)"><g filter="url(#doygun)" transform="translate(${x},${y}) scale(${s})">${ciz(ad, { bacak: false, id: 'kp' + i, lw: 1.3, ...d })}</g></g>`).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a0f4a"/><stop offset="0.55" stop-color="#16123a"/><stop offset="1" stop-color="#070a1f"/></linearGradient>
  <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${A.glow}" stop-opacity="0.85"/><stop offset="0.5" stop-color="${A.glow}" stop-opacity="0.3"/><stop offset="1" stop-color="${A.glow}" stop-opacity="0"/></radialGradient>
  <radialGradient id="glow2" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${A.glow2}" stop-opacity="0.7"/><stop offset="1" stop-color="${A.glow2}" stop-opacity="0"/></radialGradient>
  <filter id="beyaz" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="9" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMerge><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="doygun"><feColorMatrix type="saturate" values="1.35"/></filter>
</defs>
<rect width="1280" height="720" fill="url(#bg)"/>
${Array.from({ length: 14 }, (_, i) => `<path d="M 330,360 L ${330 + Math.cos(i / 14 * Math.PI * 2) * 1400},${360 + Math.sin(i / 14 * Math.PI * 2) * 1400} L ${330 + Math.cos((i + 0.45) / 14 * Math.PI * 2) * 1400},${360 + Math.sin((i + 0.45) / 14 * Math.PI * 2) * 1400} Z" fill="#ffffff" opacity="0.035"/>`).join('')}
<circle cx="700" cy="420" r="230" fill="url(#glow2)"/>
<circle cx="310" cy="400" r="390" fill="url(#glow)"/>
<g transform="translate(560,610) rotate(-8)" filter="url(#beyaz)"><rect x="-150" y="-62" width="300" height="124" rx="10" fill="#e8452c" stroke="${INK}" stroke-width="6"/>
  <text x="0" y="-8" text-anchor="middle" font-family="Inter" font-weight="900" font-size="54" fill="#fff">BÜFE 24</text>
  <text x="0" y="40" text-anchor="middle" font-family="Inter" font-weight="900" font-size="32" fill="#ffd23f">SATILIK?</text></g>
${karakterler}
<g font-family="Inter" font-weight="900" text-anchor="middle" stroke="${INK}" stroke-linejoin="round" paint-order="stroke">
  <text x="1000" y="300" font-size="118" fill="#ffffff" stroke-width="24" transform="rotate(-4 1000 300)">${A.yazi[0]}</text>
  <text x="1000" y="420" font-size="${A.yazi[1].length > 8 ? 100 : 118}" fill="#ffd23f" stroke-width="24" transform="rotate(-4 1000 420)">${A.yazi[1]}</text>
</g>
<g transform="translate(1000,560) rotate(-4)"><rect x="-190" y="-34" width="380" height="68" rx="14" fill="#2f8a6a" stroke="${INK}" stroke-width="6"/>
  <text x="0" y="14" text-anchor="middle" font-family="Inter" font-weight="900" font-size="38" fill="#fff" letter-spacing="3">DEVİR TESLİM</text></g>
<g transform="translate(96,74) rotate(-6)"><rect x="-70" y="-40" width="150" height="80" rx="16" fill="#e8452c" stroke="${INK}" stroke-width="6"/>
  <text x="5" y="18" text-anchor="middle" font-family="Inter" font-weight="900" font-size="50" fill="#fff">${N}. BÖL.</text></g>
</svg>`;

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.setContent(`<body style="margin:0">${svg}</body>`); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(BOLUM, 'kapak.png') });
  await b.close();
})();
