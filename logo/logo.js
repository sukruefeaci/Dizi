// @parmakdizi logo seçenekleri: node logo/logo.js  -> logo/logo_1.png, logo_2.png, logo_3.png (1080x1080)
const { chromium } = require('playwright');
const path = require('path');
const INK = '#15121c';

const arka = (id) => `
  <defs>
    <radialGradient id="bg${id}" cx="50%" cy="45%" r="70%">
      <stop offset="0" stop-color="#4a2a8a"/><stop offset="0.55" stop-color="#24154d"/><stop offset="1" stop-color="#0d0820"/>
    </radialGradient>
    <radialGradient id="glow${id}" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#ff8a2a" stop-opacity="0.75"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ekran${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffa53a"/><stop offset="1" stop-color="#ff6a1a"/>
    </linearGradient>
  </defs>
  <rect width="1080" height="1080" fill="url(#bg${id})"/>`;

// Parmak: kapsül + tırnak + boğum çizgileri; (0,0) parmak ucu, aşağı doğru uzanır
const parmak = (uz = 520) => `
  <g>
    <rect x="-82" y="0" width="164" height="${uz}" rx="82" fill="#f2b98c" stroke="${INK}" stroke-width="18"/>
    <rect x="-50" y="22" width="100" height="110" rx="46" fill="#ffe1c9" stroke="${INK}" stroke-width="10"/>
    <path d="M-44 210 Q0 226 44 210" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
    <path d="M-36 238 Q0 250 36 238" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
    <path d="M-48 390 Q0 404 48 390" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
  </g>`;

const oynat = (s = 1, renk = '#fff') => `
  <path transform="scale(${s})" d="M-55 -75 L85 0 L-55 75 Z" fill="${renk}" stroke="${INK}" stroke-width="${16 / s}" stroke-linejoin="round"/>`;

// 1) Dikey telefon + dokunan parmak
const logo1 = `
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080">${arka(1)}
  <circle cx="540" cy="520" r="400" fill="url(#glow1)"/>
  <g transform="translate(520 500) rotate(-8)">
    <rect x="-215" y="-360" width="430" height="720" rx="70" fill="${INK}"/>
    <rect x="-200" y="-345" width="400" height="690" rx="58" fill="#fff"/>
    <rect x="-178" y="-300" width="356" height="600" rx="30" fill="url(#ekran1)"/>
    <circle cx="0" cy="-322" r="9" fill="${INK}"/>
    <g transform="translate(0 -20)">${oynat(1.35)}</g>
    <rect x="-120" y="190" width="240" height="18" rx="9" fill="#fff" opacity="0.85"/>
    <rect x="-120" y="190" width="150" height="18" rx="9" fill="#ffd23f"/>
    <circle cx="30" cy="199" r="20" fill="#ffd23f" stroke="${INK}" stroke-width="7"/>
  </g>
  <g transform="translate(700 690) rotate(-28)">${parmak(560)}</g>
  <g fill="none" stroke="#ffd23f" stroke-width="14" stroke-linecap="round">
    <path d="M610 600 a70 70 0 0 1 60 -60"/><path d="M580 610 a110 110 0 0 1 95 -100"/>
  </g>
</svg>`;

// 2) Parmak izi çizgileri + ortada oynat
let iz = '';
for (let i = 0; i < 10; i++) {
  const rx = 60 + i * 34, ry = rx * 1.3, c = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  const kir = [0.0, 0.12, 0.05, 0.2, 0.09, 0.15, 0.03, 0.18, 0.07, 0.11][i];
  const a = c * (0.62 + kir), b = c - a;
  iz += `<ellipse cx="0" cy="${i * 6}" rx="${rx}" ry="${ry}" fill="none" stroke="${i % 2 ? '#ff8a2a' : '#ffb347'}" stroke-width="19"
    stroke-linecap="round" stroke-dasharray="${(a * 0.55).toFixed(0)} 34 ${(a * 0.45 - 34).toFixed(0)} ${b.toFixed(0)}" stroke-dashoffset="${(c * (0.3 + kir)).toFixed(0)}"/>`;
}
const logo2 = `
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080">${arka(2)}
  <defs><clipPath id="iz"><ellipse cx="540" cy="545" rx="380" ry="440"/></clipPath></defs>
  <circle cx="540" cy="540" r="360" fill="url(#glow2)" opacity="0.6"/>
  <g clip-path="url(#iz)"><g transform="translate(540 545)">${iz}</g></g>
  <circle cx="540" cy="545" r="118" fill="url(#ekran2)" stroke="${INK}" stroke-width="16"/>
  <g transform="translate(552 545)">${oynat(0.95)}</g>
</svg>`;

// 3) Yazı logosu: PARMAK / DİZİ, İ noktaları parmak ucu
const ucu = (x, y) => `<g transform="translate(${x} ${y}) scale(0.42)">
  <rect x="-82" y="0" width="164" height="190" rx="82" fill="#f2b98c" stroke="${INK}" stroke-width="22"/>
  <rect x="-50" y="22" width="100" height="100" rx="46" fill="#ffe1c9" stroke="${INK}" stroke-width="12"/></g>`;
const yazi = (t, x, y, fs, renk, ls = 0) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Inter" font-weight="900"
  font-size="${fs}" letter-spacing="${ls}" fill="${renk}" stroke="${INK}" stroke-width="${fs * 0.11}" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
const logo3 = `
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080">${arka(3)}
  <circle cx="540" cy="560" r="420" fill="url(#glow3)" opacity="0.55"/>
  <g transform="translate(540 290)">
    <circle r="72" fill="url(#ekran3)" stroke="${INK}" stroke-width="12"/>
    ${oynat(0.48)}
  </g>
  ${yazi('PARMAK', 540, 560, 205, '#fff', 2)}
  ${yazi('D', 352, 820, 270, '#ffd23f')}${yazi('I', 494, 820, 270, '#ffd23f')}${yazi('Z', 626, 820, 270, '#ffd23f')}${yazi('I', 762, 820, 270, '#ffd23f')}
  ${ucu(494, 535)}${ucu(762, 535)}
</svg>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1080 } });
  for (const [i, svg] of [logo1, logo2, logo3].entries()) {
    await p.setContent(`<html><body style="margin:0">${svg}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(__dirname, `logo_${i + 1}.png`) });
  }
  await b.close();
})();
