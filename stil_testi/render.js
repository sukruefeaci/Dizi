// Stil testi: 3 örnek kare -> stil_testi/out/kare1..3.png
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { kaan } = require('../karakterler/kaan');
const { sokakArka, motor } = require('../mekanlar/sokak_gece');

const W = 1080, H = 1920, INK = '#1b1410';

function altyazi(metin, y = 1290) {
  return `<text x="540" y="${y}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="104"
    fill="#fff" stroke="${INK}" stroke-width="22" stroke-linejoin="round" paint-order="stroke" letter-spacing="1">${metin}</text>`;
}

function svg(ic) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${ic}</svg>`;
}

const bulanikArka = (b = 14, karartma = 0.35) => `
  <defs><filter id="bul" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="${b}"/></filter></defs>
  <g filter="url(#bul)">${sokakArka()}</g>
  <rect width="${W}" height="${H}" fill="#0b0a1c" opacity="${karartma}"/>`;

const telefonIsigi = (cx, cy, r) => `
  <defs><radialGradient id="tIsik" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#9fd6ff" stop-opacity="0.5"/><stop offset="1" stop-color="#9fd6ff" stop-opacity="0"/></radialGradient></defs>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#tIsik)" style="mix-blend-mode:screen"/>`;

// KARE 1 — yakın plan, şaşkın
const kare1 = svg(`
  ${bulanikArka(16, 0.3)}
  <g transform="translate(540,800) scale(2.15)">${kaan({ ifade: 'saskin', agiz: 'o', kollar: null, bacak: false, id: 'k1' })}</g>
  ${telefonIsigi(540, 1500, 900)}
  <rect width="${W}" height="${H}" fill="url(#vinyet)"/>
  ${altyazi('YARININ HABERİ', 1330)}
`);

// KARE 2 — mekân, geniş plan
const kare2 = svg(`
  ${sokakArka()}
  ${motor(760, 1640, 0.92)}
  <ellipse cx="360" cy="1566" rx="185" ry="20" fill="#000" opacity="0.35"/>
  <g transform="translate(360,620) scale(0.6)">${kaan({ ifade: "korkmus", agiz: "o", kollar: 'telefon', id: 'k2' })}</g>
  ${telefonIsigi(360, 960, 280)}
  <rect width="${W}" height="${H}" fill="url(#vinyet)"/>
  ${altyazi('SAAT 03:12', 1250)}
`);

// KARE 3 — telefon ekranı
function kazaGorseli(x, y, w, h) {
  return `<g>
    <clipPath id="gorsel"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18"/></clipPath>
    <g clip-path="url(#gorsel)">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#20223a"/>
      <rect x="${x}" y="${y + h * 0.55}" width="${w}" height="${h * 0.45}" fill="#2c2d3a"/>
      <rect x="${x + 40}" y="${y + h * 0.75}" width="90" height="10" fill="#d9d4c0" opacity="0.7"/>
      <rect x="${x + 300}" y="${y + h * 0.75}" width="90" height="10" fill="#d9d4c0" opacity="0.7"/>
      <circle cx="${x + w * 0.2}" cy="${y + 40}" r="70" fill="#3e8ed0" opacity="0.35"/>
      <circle cx="${x + w * 0.85}" cy="${y + 50}" r="70" fill="#d9534f" opacity="0.35"/>
      <g transform="translate(${x + w * 0.42},${y + h * 0.86}) rotate(-24) scale(0.5)">
        <circle cx="-190" cy="-70" r="72" fill="#17171c" stroke="${INK}" stroke-width="8"/>
        <circle cx="190" cy="-70" r="72" fill="#17171c" stroke="${INK}" stroke-width="8"/>
        <path d="M -250,-120 Q -230,-190 -150,-190 L 60,-150 Q 140,-150 160,-200 L 250,-200 Q 290,-150 270,-110 L 120,-100 Q 60,-80 -60,-90 Q -140,-140 -250,-120 Z" fill="#d23a2e" stroke="${INK}" stroke-width="8"/>
      </g>
      <g transform="translate(${x + w * 0.74},${y + h * 0.78}) rotate(18)">
        <rect x="-60" y="-52" width="120" height="104" rx="10" fill="#1d6b70" stroke="${INK}" stroke-width="5"/>
        <rect x="-44" y="-16" width="88" height="28" rx="5" fill="#fff"/>
        <text x="0" y="5" text-anchor="middle" font-family="Inter" font-weight="900" font-size="16" fill="#c45a1c">KAPINDA</text>
      </g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000" opacity="0.1"/>
    </g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="none" stroke="#d9dce3" stroke-width="2"/>
  </g>`;
}

function haberSatiri(x, y, saat, baslik1, baslik2, renk) {
  return `<g>
    <rect x="${x}" y="${y}" width="640" height="132" rx="20" fill="#fff" stroke="#e3e6ec" stroke-width="2"/>
    <rect x="${x + 20}" y="${y + 20}" width="92" height="92" rx="14" fill="${renk}"/>
    <text x="${x + 134}" y="${y + 52}" font-family="Inter" font-weight="700" font-size="27" fill="#1d2230">${baslik1}</text>
    <text x="${x + 134}" y="${y + 86}" font-family="Inter" font-weight="700" font-size="27" fill="#1d2230">${baslik2}</text>
    <text x="${x + 134}" y="${y + 116}" font-family="Inter" font-weight="500" font-size="21" fill="#8a90a0">13 Aralık · ${saat}</text>
  </g>`;
}

const PX = 160, PY = 230, PW = 760, PH = 1560;
const SX = PX + 26, SY = PY + 26, SW = PW - 52;
const kare3 = svg(`
  ${bulanikArka(18, 0.45)}
  <!-- kollar alttan -->
  <path d="M 120,2000 Q 150,1700 230,1560" fill="none" stroke="${INK}" stroke-width="210" stroke-linecap="round"/>
  <path d="M 120,2000 Q 150,1700 230,1560" fill="none" stroke="#e8732a" stroke-width="194" stroke-linecap="round"/>
  <path d="M 960,2000 Q 930,1700 850,1560" fill="none" stroke="${INK}" stroke-width="210" stroke-linecap="round"/>
  <path d="M 960,2000 Q 930,1700 850,1560" fill="none" stroke="#c45a1c" stroke-width="194" stroke-linecap="round"/>
  <!-- telefon -->
  <rect x="${PX - 8}" y="${PY - 8}" width="${PW + 16}" height="${PH + 16}" rx="92" fill="${INK}"/>
  <rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="86" fill="#25272e"/>
  <rect x="${PX + 8}" y="${PY + 8}" width="${PW - 16}" height="${PH - 16}" rx="80" fill="#0e0f13"/>
  <clipPath id="ekran"><rect x="${SX}" y="${SY}" width="${SW}" height="${PH - 52}" rx="64"/></clipPath>
  <g clip-path="url(#ekran)">
    <rect x="${SX}" y="${SY}" width="${SW}" height="${PH}" fill="#f3f4f7"/>
    <!-- uygulama üst bandı -->
    <rect x="${SX}" y="${SY}" width="${SW}" height="420" fill="#b3261e"/>
    <text x="${SX + 60}" y="${SY + 66}" font-family="Inter" font-weight="700" font-size="30" fill="#fff">03:12</text>
    <g fill="#fff"><rect x="${SX + SW - 160}" y="${SY + 44}" width="8" height="20"/><rect x="${SX + SW - 148}" y="${SY + 38}" width="8" height="26"/><rect x="${SX + SW - 136}" y="${SY + 32}" width="8" height="32"/>
      <rect x="${SX + SW - 110}" y="${SY + 36}" width="54" height="26" rx="6" fill="none" stroke="#fff" stroke-width="3"/><rect x="${SX + SW - 106}" y="${SY + 40}" width="16" height="18" rx="3"/></g>
    <circle cx="${SX + SW / 2}" cy="${SY + 48}" r="16" fill="#0e0f13"/>
    <circle cx="${SX + 76}" cy="${SY + 290}" r="34" fill="#fff"/>
    <text x="${SX + 76}" y="${SY + 305}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="40" fill="#b3261e">Y</text>
    <text x="${SX + 128}" y="${SY + 306}" font-family="Inter" font-weight="900" font-size="46" fill="#fff" letter-spacing="2">YARIN HABER</text>
    <rect x="${SX + 50}" y="${SY + 342}" width="400" height="56" rx="28" fill="#fff" opacity="0.18"/>
    <text x="${SX + 76}" y="${SY + 380}" font-family="Inter" font-weight="700" font-size="28" fill="#fff">13 Aralık 2026, Pazar</text>
    <!-- manşet kartı -->
    <rect x="${SX + 34}" y="${SY + 450}" width="${SW - 68}" height="720" rx="26" fill="#fff" stroke="#e3e6ec" stroke-width="2"/>
    <rect x="${SX + 60}" y="${SY + 478}" width="196" height="44" rx="10" fill="#b3261e"/>
    <text x="${SX + 158}" y="${SY + 509}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="25" fill="#fff">SON DAKİKA</text>
    <text x="${SX + SW - 60}" y="${SY + 510}" text-anchor="end" font-family="Inter" font-weight="600" font-size="25" fill="#8a90a0">21:47</text>
    ${kazaGorseli(SX + 60, SY + 544, SW - 120, 380)}
    <text x="${SX + 60}" y="${SY + 986}" font-family="Inter" font-weight="900" font-size="40" fill="#11141c">Moda'da kurye kazası:</text>
    <text x="${SX + 60}" y="${SY + 1036}" font-family="Inter" font-weight="900" font-size="40" fill="#11141c">Turuncu montlu genç</text>
    <text x="${SX + 60}" y="${SY + 1086}" font-family="Inter" font-weight="900" font-size="40" fill="#11141c">ağır yaralandı</text>
    <text x="${SX + 60}" y="${SY + 1136}" font-family="Inter" font-weight="500" font-size="25" fill="#6b7180">Kırmızı motosikletine çarpan araç kaçtı…</text>
    ${haberSatiri(SX + 34, SY + 1200, '18:05', 'Kadıköy sahilinde büfeye', 'büyük ikramiye çıktı', '#f0ad4e')}
  </g>
  <!-- bildirim -->
  <g transform="translate(${SX + 22},${SY + 96})">
    <rect x="4" y="8" width="${SW - 44}" height="142" rx="34" fill="#000" opacity="0.25"/>
    <rect x="0" y="0" width="${SW - 44}" height="142" rx="34" fill="#fbfbfd" stroke="#d7dae2" stroke-width="2"/>
    <rect x="26" y="28" width="44" height="44" rx="12" fill="#b3261e"/><text x="48" y="61" text-anchor="middle" font-family="Inter" font-weight="900" font-size="28" fill="#fff">Y</text>
    <text x="86" y="58" font-family="Inter" font-weight="700" font-size="26" fill="#11141c">Yarın Haber</text>
    <text x="${SW - 76}" y="58" text-anchor="end" font-family="Inter" font-weight="500" font-size="23" fill="#8a90a0">şimdi</text>
    <text x="28" y="108" font-family="Inter" font-weight="600" font-size="27" fill="#2b2f3a">13 Aralık manşetleri hazır. Bugün değil… yarın.</text>
  </g>
  <!-- eller -->
  <ellipse cx="190" cy="1665" rx="92" ry="120" fill="#e7b087" stroke="${INK}" stroke-width="8"/>
  <path d="M 160,1595 Q 200,1505 250,1485" fill="none" stroke="${INK}" stroke-width="66" stroke-linecap="round"/>
  <path d="M 160,1595 Q 200,1505 250,1485" fill="none" stroke="#e7b087" stroke-width="50" stroke-linecap="round"/>
  <ellipse cx="890" cy="1665" rx="92" ry="120" fill="#cf9469" stroke="${INK}" stroke-width="8"/>
  <path d="M 920,1595 Q 880,1505 830,1485" fill="none" stroke="${INK}" stroke-width="66" stroke-linecap="round"/>
  <path d="M 920,1595 Q 880,1505 830,1485" fill="none" stroke="#cf9469" stroke-width="50" stroke-linecap="round"/>
  ${altyazi('BU BEN MİYİM?', 1880)}
`);

(async () => {
  const out = path.join(__dirname, 'out');
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const kareler = { kare1, kare2, kare3 };
  for (const [ad, s] of Object.entries(kareler)) {
    // vinyet degradesi tüm karelerde kullanılsın diye sokakArka defs'i gerekli; kare3/1 bulanık grubun içinde tanımlı
    await page.setContent(`<html><body style="margin:0;background:#000">${s}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(out, `${ad}.png`) });
    fs.writeFileSync(path.join(out, `${ad}.svg`), s);
  }
  await browser.close();
  console.log('ok');
})();
