// Bölüm kapakları (2. bölüm ve sonrası), 1280x720: node araclar/kapak2.js bolum2
const path = require('path');
const { chromium } = require('playwright');
const { ciz } = require('../karakterler/karakter');
const BOLUM = path.resolve(process.argv[2] || 'bolum2');
const N = parseInt(path.basename(BOLUM).replace(/\D/g, ''));
const INK = '#1b1410';

const AYAR = {
  2: { k: [['mert', { ifade: 'korkmus', agiz: 'bagir', kollar: 'uzan', kafaAci: -5 }]], yazi: ['21:47', 'KAÇ!'], glow: '#ff9a3c',
       tel: { tip: 'sayac', tarih: '13 ARALIK', satirlar: ['ŞU AN', '21:46:59'], vurgu: '21:47' } },
  3: { k: [['mert', { ifade: 'korkmus', agiz: 'o', kafaAci: 6 }]], yazi: ['ŞÜPHELİ', 'BEN Mİ?!'], glow: '#ff5a5a',
       tel: { tip: 'haber', tarih: '14 ARALIK', gorsel: 'mert', satirlar: ['Bileti çalan', 'kurye', 'yakalandı'] } },
  4: { k: [['hakan', { ifade: 'korkmus', agiz: 'o', kafaAci: -4 }]], yazi: ['SİYAH', 'SEDAN'], glow: '#7a8cff',
       tel: { tip: 'plaka', tarih: '14 ARALIK', satirlar: ['Plaka:', '34 HK', '2147'] } },
  5: { k: [['mert', { ifade: 'korkmus', agiz: 'bagir', kollar: null, kafaAci: 4 }]], yazi: ['03:00', 'YANGIN!'], glow: '#ff6a1a',
       tel: { tip: 'haber', tarih: '15 ARALIK', gorsel: 'yangin', satirlar: ['BÜFE 24', 'kül oldu'] } },
  6: { k: [['mert', { ifade: 'saskin', agiz: 'o', kollar: null, kafaAci: -7 }]], yazi: ['BEN', 'SENİM?!'], glow: '#4fc3ff',
       tel: { tip: 'mesaj', tarih: 'M.Y.', satirlar: ['Ben senim.', 'Bir yıl', 'sonrasından.'] } },
  7: { k: [['riza', { ifade: 'uzgun', agiz: 'kapali', kafaAci: 5 }, -215, 0.92], ['mert', { ifade: 'korkmus', agiz: 'bagir', kollar: 'uzan', kafaAci: -4 }, 95, 1]], yazi: ['SON', 'MANŞET'], glow: '#ffcc33',
       tel: { tip: 'soru', tarih: 'FİNAL', satirlar: ['Yarını bilmek', 'ister misin?'] } },
};

function telefon(t) {
  let ic = '';
  const sat = (l, i, y0 = 118, renk) => `<text x="-112" y="${y0 + i * 38}" font-family="Inter" font-weight="900" font-size="30" fill="${renk || (i === t.satirlar.length - 1 ? '#b3261e' : '#11141c')}">${l}</text>`;
  if (t.tip === 'haber') {
    const g = t.gorsel === 'yangin'
      ? `<rect x="-112" y="-100" width="224" height="130" rx="12" fill="#1a1020"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M ${-90 + i * 36},20 Q ${-72 + i * 36},${-70 - (i % 2) * 20} ${-54 + i * 36},20 Z" fill="${i % 2 ? '#ff9a2e' : '#ffd23f'}"/>`).join('')}`
      : `<rect x="-112" y="-100" width="224" height="130" rx="12" fill="#3a3d48"/><path d="M -40,30 Q -40,-20 -20,-30 L 20,-30 Q 40,-20 40,30 Z" fill="#e8732a"/><circle cx="0" cy="-52" r="22" fill="#f1e9dc"/>${[-18, -6, 6, 18].map(d => `<circle cx="${d}" cy="-72" r="11" fill="#2a1d14"/>`).join('')}<rect x="-14" y="-56" width="28" height="8" fill="#000"/><circle cx="-96" cy="-84" r="6" fill="#e53935"/>`;
    ic = g + `<rect x="-112" y="44" width="140" height="34" rx="8" fill="#b3261e"/><text x="-42" y="68" text-anchor="middle" font-family="Inter" font-weight="900" font-size="18" fill="#fff">SON DAKİKA</text>` + t.satirlar.map((l, i) => sat(l, i)).join('');
  } else if (t.tip === 'sayac') {
    ic = `<rect x="-134" y="-120" width="268" height="364" fill="#140b10"/><text x="0" y="-60" text-anchor="middle" font-family="Inter" font-weight="800" font-size="26" fill="#ff9a8a">${t.satirlar[0]}</text>
      <text x="0" y="0" text-anchor="middle" font-family="Inter" font-weight="900" font-size="52" fill="#fff">${t.satirlar[1]}</text>
      <text x="0" y="70" text-anchor="middle" font-family="Inter" font-weight="800" font-size="22" fill="#ff9a8a">HABERDEKİ SAAT</text>
      <text x="0" y="160" text-anchor="middle" font-family="Inter" font-weight="900" font-size="88" fill="#ff3b30">${t.vurgu}</text>`;
  } else if (t.tip === 'plaka') {
    ic = `<g transform="rotate(-6)"><rect x="-120" y="-40" width="240" height="70" rx="8" fill="#f4f4f0" stroke="#111" stroke-width="5"/><rect x="-120" y="-40" width="30" height="70" fill="#1f4f9a"/>
      <text x="14" y="10" text-anchor="middle" font-family="Inter" font-weight="900" font-size="38" fill="#111">34 HK 2147</text></g>
      <text x="0" y="110" text-anchor="middle" font-family="Inter" font-weight="900" font-size="32" fill="#b3261e">Ezik tampon…</text>`;
  } else if (t.tip === 'mesaj') {
    ic = `<rect x="-134" y="-120" width="268" height="364" fill="#eef0f5"/><rect x="-116" y="-90" width="220" height="170" rx="24" fill="#fff" stroke="#d7dae2" stroke-width="3"/>
      <text x="-96" y="-56" font-family="Inter" font-weight="800" font-size="22" fill="#b3261e">M.Y.</text>${t.satirlar.map((l, i) => `<text x="-96" y="${-16 + i * 36}" font-family="Inter" font-weight="800" font-size="30" fill="#11141c">${l}</text>`).join('')}`;
  } else if (t.tip === 'soru') {
    ic = `<rect x="-134" y="-120" width="268" height="364" fill="#140b10"/>${t.satirlar.map((l, i) => `<text x="0" y="${-30 + i * 44}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="32" fill="#fff">${l}</text>`).join('')}
      <rect x="-116" y="90" width="106" height="64" rx="18" fill="#2e9e5b"/><text x="-63" y="133" text-anchor="middle" font-family="Inter" font-weight="900" font-size="28" fill="#fff">EVET</text>
      <rect x="10" y="90" width="106" height="64" rx="18" fill="#4a4f5c"/><text x="63" y="133" text-anchor="middle" font-family="Inter" font-weight="900" font-size="28" fill="#fff">HAYIR</text>`;
  }
  return `<rect x="-150" y="-260" width="300" height="520" rx="40" fill="#15171c" stroke="${INK}" stroke-width="8"/>
  <rect x="-134" y="-244" width="268" height="488" rx="30" fill="#f3f4f7"/>
  <path d="M -134,-214 Q -134,-244 -104,-244 L 104,-244 Q 134,-244 134,-214 L 134,-120 L -134,-120 Z" fill="#b3261e"/>
  <text x="0" y="-176" text-anchor="middle" font-family="Inter" font-weight="900" font-size="34" fill="#fff">YARIN HABER</text>
  <text x="0" y="-136" text-anchor="middle" font-family="Inter" font-weight="800" font-size="24" fill="#ffd23f">${t.tarih}</text>${ic}`;
}

const A = AYAR[N];
const karakterler = A.k.map(([ad, d, dx = 0, s = 1.12], i) =>
  `<g filter="url(#beyaz)"><g filter="url(#doygun)" transform="translate(${330 + dx},${330 + (s < 1 ? 30 : 0)}) scale(${A.k.length > 1 ? s * 0.92 : s})">${ciz(ad, { bacak: false, id: 'kp' + i, lw: 1.3, kollar: null, ...d })}</g></g>`).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a0f4a"/><stop offset="0.55" stop-color="#16123a"/><stop offset="1" stop-color="#070a1f"/></linearGradient>
  <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${A.glow}" stop-opacity="0.85"/><stop offset="0.5" stop-color="${A.glow}" stop-opacity="0.3"/><stop offset="1" stop-color="${A.glow}" stop-opacity="0"/></radialGradient>
  <radialGradient id="glow2" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#6fd0ff" stop-opacity="0.8"/><stop offset="1" stop-color="#6fd0ff" stop-opacity="0"/></radialGradient>
  <filter id="beyaz" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="9" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMerge><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="doygun"><feColorMatrix type="saturate" values="1.35"/></filter>
</defs>
<rect width="1280" height="720" fill="url(#bg)"/>
${Array.from({ length: 14 }, (_, i) => `<path d="M 330,360 L ${330 + Math.cos(i / 14 * Math.PI * 2) * 1200},${360 + Math.sin(i / 14 * Math.PI * 2) * 1200} L ${330 + Math.cos((i + 0.45) / 14 * Math.PI * 2) * 1200},${360 + Math.sin((i + 0.45) / 14 * Math.PI * 2) * 1200} Z" fill="#ffffff" opacity="0.035"/>`).join('')}
<circle cx="330" cy="380" r="380" fill="url(#glow)"/>
${karakterler}
<circle cx="1020" cy="480" r="250" fill="url(#glow2)"/>
<g transform="translate(1020,500) rotate(9)" filter="url(#beyaz)">${telefon(A.tel)}</g>
<g font-family="Inter" font-weight="900" text-anchor="middle" stroke="${INK}" stroke-linejoin="round" paint-order="stroke">
  <text x="960" y="118" font-size="${A.yazi[0].length > 6 ? 96 : 112}" fill="#ffd23f" stroke-width="22" transform="rotate(-4 960 118)">${A.yazi[0]}</text>
  <text x="960" y="226" font-size="${A.yazi[1].length > 7 ? 96 : 112}" fill="#ffffff" stroke-width="22" transform="rotate(-4 960 226)">${A.yazi[1]}</text>
</g>
<g transform="translate(86,74) rotate(-6)"><rect x="-70" y="-40" width="${N === 7 ? 170 : 150}" height="80" rx="16" fill="#e8452c" stroke="${INK}" stroke-width="6"/>
  <text x="${N === 7 ? 15 : 5}" y="18" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${N === 7 ? 44 : 50}" fill="#fff">${N === 7 ? 'FİNAL' : N + '. BÖL.'}</text></g>
</svg>`;

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.setContent(`<body style="margin:0">${svg}</body>`); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(BOLUM, 'kapak.png') });
  await b.close();
})();
