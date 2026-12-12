// Karakter kartları: karakterler/kartlar/*.png
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { ciz } = require('../karakterler/karakter');
const out = path.join(__dirname, '..', 'karakterler', 'kartlar');
fs.mkdirSync(out, { recursive: true });
const kart = (ad, isim, pozlar) => {
  const w = 1800, h = 1300;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#efe6d6"/>
  <text x="40" y="80" font-family="Inter" font-weight="900" font-size="64" fill="#1b1410">${isim}</text>`;
  pozlar.forEach((d, i) => {
    s += `<g transform="translate(${180 + i * 360},${330}) scale(0.5)">${ciz(ad, d)}</g>
    <text x="${180 + i * 360}" y="1260" text-anchor="middle" font-family="Inter" font-weight="700" font-size="30" fill="#555">${d.ifade} / ${d.kollar}</text>`;
  });
  return s + '</svg>';
};
const P = [
  { ifade: 'notr', kollar: 'yanda' }, { ifade: 'saskin', agiz: 'o', kollar: 'telefon' },
  { ifade: 'korkmus', agiz: 'bagir', kollar: 'uzan' }, { ifade: 'mutlu', agiz: 'acik', kollar: 'havada' }, { ifade: 'uzgun', kollar: 'elsalla' },
];
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1800, height: 1300 } });
  for (const [ad, isim] of [['mert', 'MERT — kurye'], ['riza', 'RIZA ABİ — büfeci'], ['ayse', 'AYŞE — figüran'], ['hakan', 'HAKAN — figüran']]) {
    await pg.setContent(`<body style="margin:0">${kart(ad, isim, P)}</body>`);
    await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.join(out, ad + '.png') });
  }
  await b.close();
})();
