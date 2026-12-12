// Arka plan PNG'lerini üretir: <bolum>/arkaplan/*.png
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { sokakSVG } = require('../mekanlar/sokak_gece');
const ARKA = {
  genis:        [[405, 500, 675, 1200], { kontur: 1.3 }],
  sokak_orta:   [[560, 1000, 360, 640], { blur: 9, karart: 0.15 }],
  bufe_ic:      [[652, 960, 316, 562], { blur: 4, karart: 0.05 }],
  bulanik:      [[0, 0, 1080, 1920], { blur: 16, karart: 0.32 }],
  bulanik_koyu: [[0, 0, 1080, 1920], { blur: 18, karart: 0.5 }],
  kanca:        [[100, 700, 760, 1351], { blur: 14, karart: 0.45, karartRenk: '#1a0610' }],
};
(async () => {
  const out = path.join(process.argv[2] || 'bolum1', 'arkaplan'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [ad, [vb, o]] of Object.entries(ARKA)) {
    await pg.setContent(`<body style="margin:0">${sokakSVG(vb, o)}</body>`);
    await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.join(out, ad + '.png') });
  }
  await b.close();
})();
module.exports = { ARKA };
