// "Yarın Haber" telefon ekranı. telefon(varyant, t, odak) -> 1080x1920 ekran koordinatlarında SVG içeriği
// varyant: ikramiye | kaza | siparis | guncel ; t: plan içi saniye
const INK = '#1b1410';
const PX = 160, PY = 230, PW = 760, PH = 1560;
const SX = PX + 26, SY = PY + 26, SW = PW - 52;
const yumusak = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);

function gorsel(x, y, w, h, tur, t) {
  const yanip = 0.25 + 0.2 * Math.abs(Math.sin(t * 5));
  let ic = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#20223a"/>
    <rect x="${x}" y="${y + h * 0.55}" width="${w}" height="${h * 0.45}" fill="#2c2d3a"/>
    <rect x="${x + 40}" y="${y + h * 0.75}" width="90" height="10" fill="#d9d4c0" opacity="0.7"/>
    <rect x="${x + 300}" y="${y + h * 0.75}" width="90" height="10" fill="#d9d4c0" opacity="0.7"/>
    <circle cx="${x + w * 0.2}" cy="${y + 40}" r="80" fill="#3e8ed0" opacity="${yanip}"/>
    <circle cx="${x + w * 0.85}" cy="${y + 50}" r="80" fill="#d9534f" opacity="${0.6 - yanip}"/>`;
  if (tur === 'kurye') {
    ic += `<g transform="translate(${x + w * 0.42},${y + h * 0.86}) rotate(-24) scale(0.5)">
        <circle cx="-190" cy="-70" r="72" fill="#17171c" stroke="${INK}" stroke-width="8"/><circle cx="190" cy="-70" r="72" fill="#17171c" stroke="${INK}" stroke-width="8"/>
        <path d="M -250,-120 Q -230,-190 -150,-190 L 60,-150 Q 140,-150 160,-200 L 250,-200 Q 290,-150 270,-110 L 120,-100 Q 60,-80 -60,-90 Q -140,-140 -250,-120 Z" fill="#d23a2e" stroke="${INK}" stroke-width="8"/></g>
      <g transform="translate(${x + w * 0.74},${y + h * 0.78}) rotate(18)">
        <rect x="-60" y="-52" width="120" height="104" rx="10" fill="#1d6b70" stroke="${INK}" stroke-width="5"/><rect x="-44" y="-16" width="88" height="28" rx="5" fill="#fff"/>
        <text x="0" y="5" text-anchor="middle" font-family="Inter" font-weight="900" font-size="16" fill="#c45a1c">KAPINDA</text></g>`;
  } else {
    // yolda kasket ve piyango bileti
    ic += `<g transform="translate(${x + w * 0.38},${y + h * 0.8}) rotate(-12)">
        <path d="M -70,0 C -74,-50 -36,-64 4,-63 C 46,-62 74,-46 70,-4 Z" fill="#6b5a48" stroke="${INK}" stroke-width="5"/>
        <path d="M -72,-2 Q 0,8 76,-6 Q 82,8 70,12 Q 0,22 -70,12 Q -80,6 -72,-2 Z" fill="#54463a" stroke="${INK}" stroke-width="5"/></g>
      <g transform="translate(${x + w * 0.7},${y + h * 0.82}) rotate(14)">
        <rect x="-70" y="-34" width="140" height="68" rx="6" fill="#f6e7b0" stroke="${INK}" stroke-width="4"/>
        <text x="0" y="-6" text-anchor="middle" font-family="Inter" font-weight="900" font-size="18" fill="#b3261e">PİYANGO</text>
        <text x="0" y="20" text-anchor="middle" font-family="Inter" font-weight="700" font-size="16" fill="#333">No 427 113</text></g>`;
  }
  return `<clipPath id="gorsel"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18"/></clipPath>
    <g clip-path="url(#gorsel)">${ic}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000" opacity="0.1"/></g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="none" stroke="#d9dce3" stroke-width="2"/>`;
}

function satir(x, y, saat, b1, b2, renk, vurgu) {
  return `<g>
    <rect x="${x}" y="${y}" width="640" height="132" rx="20" fill="${vurgu ? '#fff3c4' : '#fff'}" stroke="${vurgu ? '#f0ad4e' : '#e3e6ec'}" stroke-width="${vurgu ? 6 : 2}"/>
    <rect x="${x + 20}" y="${y + 20}" width="92" height="92" rx="14" fill="${renk}"/>
    <text x="${x + 66}" y="${y + 82}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="46" fill="#fff">₺</text>
    <text x="${x + 134}" y="${y + 52}" font-family="Inter" font-weight="700" font-size="27" fill="#1d2230">${b1}</text>
    <text x="${x + 134}" y="${y + 86}" font-family="Inter" font-weight="700" font-size="27" fill="#1d2230">${b2}</text>
    <text x="${x + 134}" y="${y + 116}" font-family="Inter" font-weight="500" font-size="21" fill="#8a90a0">13 Aralık · ${saat}</text>
  </g>`;
}

function bildirim(y, baslik, metin, renk, harf, alpha = 1) {
  return `<g transform="translate(${SX + 22},${y})" opacity="${alpha}">
    <rect x="4" y="8" width="${SW - 44}" height="142" rx="34" fill="#000" opacity="0.25"/>
    <rect x="0" y="0" width="${SW - 44}" height="142" rx="34" fill="#fbfbfd" stroke="#d7dae2" stroke-width="2"/>
    <rect x="26" y="28" width="44" height="44" rx="12" fill="${renk}"/><text x="48" y="61" text-anchor="middle" font-family="Inter" font-weight="900" font-size="28" fill="#fff">${harf}</text>
    <text x="86" y="58" font-family="Inter" font-weight="700" font-size="26" fill="#11141c">${baslik}</text>
    <text x="${SW - 76}" y="58" text-anchor="end" font-family="Inter" font-weight="500" font-size="23" fill="#8a90a0">şimdi</text>
    <text x="28" y="108" font-family="Inter" font-weight="600" font-size="27" fill="#2b2f3a">${metin}</text></g>`;
}

function siparisKarti(y, t) {
  const yan = Math.sin(t * 8) > 0;
  return `<g transform="translate(${SX + 22},${y})">
    <rect x="6" y="12" width="${SW - 44}" height="420" rx="36" fill="#000" opacity="0.35"/>
    <rect x="0" y="0" width="${SW - 44}" height="420" rx="36" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <path d="M 0,36 Q 0,0 36,0 L ${SW - 80},0 Q ${SW - 44},0 ${SW - 44},36 L ${SW - 44},96 L 0,96 Z" fill="#e8732a"/>
    <text x="34" y="64" font-family="Inter" font-weight="900" font-size="34" fill="#fff">KAPINDA KURYE</text>
    <text x="${SW - 78}" y="64" text-anchor="end" font-family="Inter" font-weight="900" font-size="30" fill="#fff">YENİ SİPARİŞ</text>
    <text x="34" y="160" font-family="Inter" font-weight="800" font-size="40" fill="#11141c">📍 Moda Caddesi No: 47</text>
    <text x="34" y="214" font-family="Inter" font-weight="600" font-size="30" fill="#6b7180">Kadıköy · 2,4 km</text>
    <rect x="30" y="236" width="${SW - 104}" height="70" rx="16" fill="${yan ? '#fde2df' : '#fff4f2'}"/>
    <text x="54" y="284" font-family="Inter" font-weight="900" font-size="38" fill="#b3261e">Teslimat saati: 21:45</text>
    <rect x="30" y="326" width="${(SW - 124) / 2}" height="72" rx="18" fill="#eceef2" stroke="${INK}" stroke-width="3"/>
    <text x="${30 + (SW - 124) / 4}" y="373" text-anchor="middle" font-family="Inter" font-weight="900" font-size="30" fill="#4a4f5c">REDDET</text>
    <rect x="${50 + (SW - 124) / 2}" y="326" width="${(SW - 124) / 2}" height="72" rx="18" fill="#2e9e5b" stroke="${INK}" stroke-width="3"/>
    <text x="${50 + 3 * (SW - 124) / 4}" y="373" text-anchor="middle" font-family="Inter" font-weight="900" font-size="30" fill="#fff">KABUL ET</text></g>`;
}

function telefon(varyant, t, odak) {
  const saat = { ikramiye: '03:12', kaza: '18:06', siparis: '18:07', guncel: '18:08' }[varyant];
  const nabiz = 0.5 + 0.5 * Math.sin(t * 6);
  const guncel = varyant === 'guncel';
  let s = '';
  // kollar
  for (const [x1, x2, r] of [[120, 230, '#e8732a'], [960, 850, '#c45a1c']]) {
    s += `<path d="M ${x1},2000 Q ${(x1 + x2) / 2 + (x1 < 540 ? -20 : 20)},1700 ${x2},1560" fill="none" stroke="${INK}" stroke-width="210" stroke-linecap="round"/>
          <path d="M ${x1},2000 Q ${(x1 + x2) / 2 + (x1 < 540 ? -20 : 20)},1700 ${x2},1560" fill="none" stroke="${r}" stroke-width="194" stroke-linecap="round"/>`;
  }
  s += `<rect x="${PX - 8}" y="${PY - 8}" width="${PW + 16}" height="${PH + 16}" rx="92" fill="${INK}"/>
    <rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="86" fill="#25272e"/>
    <rect x="${PX + 8}" y="${PY + 8}" width="${PW - 16}" height="${PH - 16}" rx="80" fill="#0e0f13"/>
    <clipPath id="ekran"><rect x="${SX}" y="${SY}" width="${SW}" height="${PH - 52}" rx="64"/></clipPath>
    <g clip-path="url(#ekran)">
    <rect x="${SX}" y="${SY}" width="${SW}" height="${PH}" fill="#f3f4f7"/>
    <rect x="${SX}" y="${SY}" width="${SW}" height="420" fill="#b3261e"/>
    <text x="${SX + 60}" y="${SY + 66}" font-family="Inter" font-weight="700" font-size="30" fill="#fff">${saat}</text>
    <g fill="#fff"><rect x="${SX + SW - 160}" y="${SY + 44}" width="8" height="20"/><rect x="${SX + SW - 148}" y="${SY + 38}" width="8" height="26"/><rect x="${SX + SW - 136}" y="${SY + 32}" width="8" height="32"/>
      <rect x="${SX + SW - 110}" y="${SY + 36}" width="54" height="26" rx="6" fill="none" stroke="#fff" stroke-width="3"/><rect x="${SX + SW - 106}" y="${SY + 40}" width="16" height="18" rx="3"/></g>
    <circle cx="${SX + SW / 2}" cy="${SY + 48}" r="16" fill="#0e0f13"/>
    <circle cx="${SX + 76}" cy="${SY + 290}" r="34" fill="#fff"/>
    <text x="${SX + 76}" y="${SY + 305}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="40" fill="#b3261e">Y</text>
    <text x="${SX + 128}" y="${SY + 306}" font-family="Inter" font-weight="900" font-size="46" fill="#fff" letter-spacing="2">YARIN HABER</text>
    <rect x="${SX + 50}" y="${SY + 342}" width="400" height="56" rx="28" fill="${odak === 'tarih' ? '#ffd34d' : '#fff'}" opacity="${odak === 'tarih' ? 0.75 + 0.25 * nabiz : 0.18}"/>
    <text x="${SX + 76}" y="${SY + 380}" font-family="Inter" font-weight="800" font-size="28" fill="${odak === 'tarih' ? '#5a1a10' : '#fff'}">13 Aralık 2026, Pazar</text>
    <rect x="${SX + 34}" y="${SY + 450}" width="${SW - 68}" height="720" rx="26" fill="#fff" stroke="${odak === 'manset' ? '#b3261e' : '#e3e6ec'}" stroke-width="${odak === 'manset' ? 4 + 4 * nabiz : 2}"/>
    <rect x="${SX + 60}" y="${SY + 478}" width="${guncel ? 236 : 196}" height="44" rx="10" fill="${guncel ? (nabiz > 0.5 ? '#e8732a' : '#b3261e') : '#b3261e'}"/>
    <text x="${SX + 60 + (guncel ? 118 : 98)}" y="${SY + 509}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="25" fill="#fff">${guncel ? 'GÜNCELLENDİ' : 'SON DAKİKA'}</text>
    <text x="${SX + SW - 60}" y="${SY + 510}" text-anchor="end" font-family="Inter" font-weight="600" font-size="25" fill="#8a90a0">21:47</text>
    ${gorsel(SX + 60, SY + 544, SW - 120, 380, guncel ? 'kasket' : 'kurye', t)}
    ${(guncel ? ["Moda'da kaza: 67 yaşındaki", 'büfe sahibi ağır', 'yaralandı'] : ["Moda'da kurye kazası:", 'Turuncu montlu genç', 'ağır yaralandı'])
      .map((m, i) => `<text x="${SX + 60}" y="${SY + 986 + i * 50}" font-family="Inter" font-weight="900" font-size="40" fill="#11141c">${m}</text>`).join('')}
    <text x="${SX + 60}" y="${SY + 1136}" font-family="Inter" font-weight="500" font-size="25" fill="#6b7180">${guncel ? 'Kasketli yaşlı adama çarpan araç kaçtı…' : 'Kırmızı motosikletine çarpan araç kaçtı…'}</text>
    ${satir(SX + 34, SY + 1200, '18:05', 'Kadıköy sahilinde büfeye', 'büyük ikramiye çıktı', '#f0ad4e', odak === 'ikramiye' && nabiz > 0.2)}
    </g>`;
  if (varyant === 'ikramiye') {
    const y = SY + 96 - 260 * (1 - yumusak(t / 0.45));
    s += bildirim(y, 'Yarın Haber', '13 Aralık manşetleri hazır. Bugün değil… yarın.', '#b3261e', 'Y');
  }
  if (varyant === 'siparis') {
    const y = SY + 96 - 560 * (1 - yumusak(t / 0.5));
    s += siparisKarti(y, t);
  }
  if (guncel) {
    const a = 1 - yumusak((t - 1.2) / 0.4);
    if (a > 0) s += bildirim(SY + 96 - 260 * (1 - yumusak(t / 0.4)), 'Yarın Haber', 'Manşet güncellendi: Moda\'da kaza', '#b3261e', 'Y', a);
  }
  // eller
  s += `<ellipse cx="190" cy="1665" rx="92" ry="120" fill="#e7b087" stroke="${INK}" stroke-width="8"/>
    <path d="M 160,1595 Q 200,1505 250,1485" fill="none" stroke="${INK}" stroke-width="66" stroke-linecap="round"/><path d="M 160,1595 Q 200,1505 250,1485" fill="none" stroke="#e7b087" stroke-width="50" stroke-linecap="round"/>
    <ellipse cx="890" cy="1665" rx="92" ry="120" fill="#cf9469" stroke="${INK}" stroke-width="8"/>
    <path d="M 920,1595 Q 880,1505 830,1485" fill="none" stroke="${INK}" stroke-width="66" stroke-linecap="round"/><path d="M 920,1595 Q 880,1505 830,1485" fill="none" stroke="#cf9469" stroke-width="50" stroke-linecap="round"/>`;
  return s;
}

module.exports = { telefon, EKRAN: { SX, SY, SW } };
