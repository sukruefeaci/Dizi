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
    <text x="${180 + i * 360}" y="1260" text-anchor="middle" font-family="Inter" font-weight="700" font-size="30" fill="#555">${d.ifade} / ${d.otur ? 'otur' : d.arka ? 'arka' : d.kollar || 'yanda'}${d.esya ? ' ' + d.esya : ''}</text>`;
  });
  return s + '</svg>';
};
const P = [
  { ifade: 'notr', kollar: 'yanda' }, { ifade: 'saskin', agiz: 'o', kollar: 'telefon' },
  { ifade: 'korkmus', agiz: 'bagir', kollar: 'uzan' }, { ifade: 'mutlu', agiz: 'acik', kollar: 'havada' }, { ifade: 'uzgun', kollar: 'elsalla' },
];
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1800, height: 1300 } });
  const LISTE = process.argv[2] === 'devir' ? [
    ['can', 'CAN — plazadan büfeye', [{ ifade: 'notr', kollar: 'yanda' }, { ifade: 'mutlu', agiz: 'acik', kollar: 'anlat', sallama: 0.5 }, { ifade: 'saskin', agiz: 'o', kollar: 'tablet' }, { ifade: 'uzgun', kollar: 'bavul' }, { ifade: 'notr', otur: true }]],
    ['selin', 'SELİN — Fincan kafe', [{ ifade: 'notr', kollar: 'yanda' }, { ifade: 'mutlu', agiz: 'acik', kollar: 'tut', esya: 'tepsi' }, { ifade: 'sinirli', kollar: 'bel' }, { ifade: 'mutlu', kollar: 'kollu' }, { ifade: 'saskin', agiz: 'o', kollar: 'ikianlat' }]],
    ['nadide', 'NADİDE TEYZE — balkon', [{ ifade: 'notr', kollar: 'yanda' }, { ifade: 'saskin', agiz: 'o', kollar: 'durbun' }, { ifade: 'sinirli', agiz: 'bagir', kollar: 'havada' }, { ifade: 'mutlu', kollar: 'telefon' }, { ifade: 'notr', arka: true }]],
    ['tunc', 'BAY TUNÇ — emlakçı', [{ ifade: 'notr', kollar: 'yanda' }, { ifade: 'mutlu', kollar: 'tut', esya: 'kart' }, { ifade: 'sinirli', kollar: 'kollu' }, { ifade: 'notr', agiz: 'acik', kollar: 'anlat' }, { ifade: 'notr', arka: true }]],
    ['riza', 'RIZA ABİ', [{ ifade: 'mutlu', kollar: 'tut', esya: 'anahtar' }, { ifade: 'notr', kollar: 'tut', esya: 'defter' }]],
    ['hakan', 'HAKAN', [{ ifade: 'mutlu', kollar: 'tut', esya: 'cay' }, { ifade: 'mutlu', otur: true, kollar: 'tut', esya: 'cay' }]],
    ['patron', 'PATRON', [{ ifade: 'notr' }, { ifade: 'uzgun', kollar: 'kollu' }]],
    ['necati', 'NECATİ AMCA', [{ ifade: 'sinirli', agiz: 'bagir' }, { ifade: 'mutlu', kollar: 'tut', esya: 'cay' }]],
    ['ece', 'ECE', [{ ifade: 'korkmus', agiz: 'acik' }, { ifade: 'notr', kollar: 'telefon' }]],
    ['cemal', 'CEMAL USTA', [{ ifade: 'sinirli' }, { ifade: 'mutlu', kollar: 'bel' }]],
    ['calisan1', 'ÇALIŞAN 1', [{ ifade: 'notr' }]], ['calisan2', 'ÇALIŞAN 2', [{ ifade: 'notr' }]],
  ] : [['mert', 'MERT — kurye', P], ['riza', 'RIZA ABİ — büfeci', P], ['ayse', 'AYŞE — figüran', P], ['hakan', 'HAKAN — figüran', P]];
  for (const [ad, isim, pz] of LISTE) {
    await pg.setContent(`<body style="margin:0">${kart(ad, isim, pz)}</body>`);
    await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.join(out, (process.argv[2] === 'devir' ? 'dt_' : '') + ad + '.png') });
  }
  await b.close();
})();
