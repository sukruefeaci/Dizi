// Veriyle sürülen "Yarın Haber" telefon ekranı (2. bölüm ve sonrası).
// ekran(spec, t) -> 1080x1920 SVG içeriği (eller + telefon). spec alanları senaryo.json "ekranlar" içinde.
const INK = '#1b1410';
const PX = 160, PY = 230, PW = 760, PH = 1560;
const SX = PX + 26, SY = PY + 26, SW = PW - 52;
const yum = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const T = (x, y, s, fs, renk = '#11141c', w = 900, ek = '') => `<text x="${x}" y="${y}" font-family="Inter" font-weight="${w}" font-size="${fs}" fill="${renk}" ${ek}>${esc(s)}</text>`;

function gorsel(x, y, w, h, tur, t) {
  const yanip = 0.25 + 0.2 * Math.abs(Math.sin(t * 5));
  let ic = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#20223a"/><rect x="${x}" y="${y + h * 0.55}" width="${w}" height="${h * 0.45}" fill="#2c2d3a"/>`;
  const polis = `<circle cx="${x + w * 0.2}" cy="${y + 40}" r="80" fill="#3e8ed0" opacity="${yanip}"/><circle cx="${x + w * 0.85}" cy="${y + 50}" r="80" fill="#d9534f" opacity="${0.6 - yanip}"/>`;
  const cx = x + w / 2, cy = y + h / 2;
  if (tur === 'kurye' || tur === 'kasket') {
    ic += polis + `<rect x="${x + 40}" y="${y + h * 0.75}" width="90" height="10" fill="#d9d4c0" opacity="0.7"/><rect x="${x + 300}" y="${y + h * 0.75}" width="90" height="10" fill="#d9d4c0" opacity="0.7"/>`;
    if (tur === 'kurye') ic += `<g transform="translate(${x + w * 0.45},${y + h * 0.86}) rotate(-24) scale(0.5)"><circle cx="-190" cy="-70" r="72" fill="#17171c" stroke="${INK}" stroke-width="8"/><circle cx="190" cy="-70" r="72" fill="#17171c" stroke="${INK}" stroke-width="8"/>
        <path d="M -250,-120 Q -230,-190 -150,-190 L 60,-150 Q 140,-150 160,-200 L 250,-200 Q 290,-150 270,-110 L 120,-100 Q 60,-80 -60,-90 Q -140,-140 -250,-120 Z" fill="#d23a2e" stroke="${INK}" stroke-width="8"/></g>`;
    else ic += `<g transform="translate(${x + w * 0.38},${y + h * 0.8}) rotate(-12)"><path d="M -70,0 C -74,-50 -36,-64 4,-63 C 46,-62 74,-46 70,-4 Z" fill="#6b5a48" stroke="${INK}" stroke-width="5"/>
        <path d="M -72,-2 Q 0,8 76,-6 Q 82,8 70,12 Q 0,22 -70,12 Q -80,6 -72,-2 Z" fill="#54463a" stroke="${INK}" stroke-width="5"/></g>`;
  } else if (tur === 'mert') {
    // güvenlik kamerası karesi: kıvırcık saçlı, turuncu montlu bulanık figür
    ic = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#3a3d48"/><rect x="${x}" y="${y + h * 0.62}" width="${w}" height="${h * 0.38}" fill="#4a4c55"/>
      <g transform="translate(${cx},${y + h * 0.98})"><path d="M -120,0 Q -120,-150 -80,-180 L 80,-180 Q 120,-150 120,0 Z" fill="#e8732a"/>
      <circle cx="0" cy="-240" r="62" fill="#f1e9dc"/>${[-50, -25, 0, 25, 50].map(d => `<circle cx="${d}" cy="${-290 + Math.abs(d) * 0.3}" r="26" fill="#2a1d14"/>`).join('')}
      <rect x="-26" y="-250" width="52" height="16" fill="#000"/></g>
      ${Array.from({ length: 30 }, (_, i) => `<rect x="${x}" y="${y + i * h / 30}" width="${w}" height="2" fill="#fff" opacity="0.06"/>`).join('')}
      <circle cx="${x + 34}" cy="${y + 34}" r="10" fill="#e53935" opacity="${0.5 + 0.5 * Math.sign(Math.sin(t * 6))}"/>${T(x + 54, y + 44, 'KAMERA 2 · 21:47', 26, '#fff', 700)}`;
  } else if (tur === 'yangin') {
    ic = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1a1020"/>
      <rect x="${cx - 140}" y="${y + h * 0.42}" width="280" height="${h * 0.5}" fill="#2a1a12"/><path d="M ${cx - 170},${y + h * 0.42} L ${cx + 170},${y + h * 0.42} L ${cx + 140},${y + h * 0.32} L ${cx - 140},${y + h * 0.32} Z" fill="#3a2418"/>`;
    for (let i = 0; i < 9; i++) { const fx = cx - 160 + i * 40, fh = 120 + 60 * Math.abs(Math.sin(t * 7 + i * 1.7)); ic += `<path d="M ${fx - 30},${y + h * 0.5} Q ${fx},${y + h * 0.5 - fh * 1.4} ${fx + 30},${y + h * 0.5} Z" fill="${i % 2 ? '#ff9a2e' : '#ffd23f'}" opacity="0.9"/>`; }
    ic += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ff6a00" opacity="0.12"/>${T(cx, y + h * 0.88, 'BÜFE 24', 40, '#fff', 900, 'text-anchor="middle"')}`;
  } else if (tur === 'sedan') {
    ic += `<g transform="translate(${cx},${y + h * 0.82})"><path d="M -220,0 L -220,-70 Q -200,-90 -140,-96 L -90,-160 Q -60,-176 60,-176 Q 110,-170 140,-100 L 210,-90 Q 230,-80 230,-40 L 230,0 Z" fill="#16161c" stroke="#555" stroke-width="3"/>
      <circle cx="-130" cy="0" r="42" fill="#0a0a0c" stroke="#666" stroke-width="4"/><circle cx="130" cy="0" r="42" fill="#0a0a0c" stroke="#666" stroke-width="4"/>
      <ellipse cx="218" cy="-62" rx="16" ry="12" fill="#fff4c9"/><path d="M 230,-62 L ${w / 2},-140 L ${w / 2},20 Z" fill="#fff4c9" opacity="0.25"/></g>`;
  } else if (tur === 'mezar') {
    ic = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1c1c22"/><g transform="translate(${cx},${cy + 30})"><rect x="-90" y="-60" width="180" height="40" rx="8" fill="#000"/>
      <circle cx="0" cy="-130" r="70" fill="#2a2a32"/>${T(0, 80, 'FOTOĞRAF YOK', 30, '#888', 800, 'text-anchor="middle"')}</g>
      <path d="M ${x + w - 80},${y} L ${x + w},${y} L ${x + w},${y + 80} Z" fill="#000"/>`;
  } else {
    ic += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e3e6ec"/>`;
  }
  return `<clipPath id="gorsel"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18"/></clipPath>
    <g clip-path="url(#gorsel)">${ic}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000" opacity="0.1"/></g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="none" stroke="#d9dce3" stroke-width="2"/>`;
}

function bildirim(y, baslik, metin, renk, harf, alpha = 1) {
  return `<g transform="translate(${SX + 22},${y})" opacity="${alpha.toFixed(3)}">
    <rect x="4" y="8" width="${SW - 44}" height="142" rx="34" fill="#000" opacity="0.25"/>
    <rect x="0" y="0" width="${SW - 44}" height="142" rx="34" fill="#fbfbfd" stroke="#d7dae2" stroke-width="2"/>
    <rect x="26" y="28" width="44" height="44" rx="12" fill="${renk}"/>${T(48, 61, harf, 28, '#fff', 900, 'text-anchor="middle"')}
    ${T(86, 58, baslik, 26, '#11141c', 700)}${T(SW - 76, 58, 'şimdi', 23, '#8a90a0', 500, 'text-anchor="end"')}
    ${T(28, 108, metin, metin.length > 40 ? 23 : 27, '#2b2f3a', 600)}</g>`;
}

function ustBar(saat, renk = '#b3261e', baslik = 'YARIN HABER', tarih = '', odakTarih = false, nabiz = 0) {
  return `<rect x="${SX}" y="${SY}" width="${SW}" height="420" fill="${renk}"/>
    ${T(SX + 60, SY + 66, saat, 30, '#fff', 700)}
    <g fill="#fff"><rect x="${SX + SW - 160}" y="${SY + 44}" width="8" height="20"/><rect x="${SX + SW - 148}" y="${SY + 38}" width="8" height="26"/><rect x="${SX + SW - 136}" y="${SY + 32}" width="8" height="32"/>
      <rect x="${SX + SW - 110}" y="${SY + 36}" width="54" height="26" rx="6" fill="none" stroke="#fff" stroke-width="3"/><rect x="${SX + SW - 106}" y="${SY + 40}" width="16" height="18" rx="3"/></g>
    <circle cx="${SX + SW / 2}" cy="${SY + 48}" r="16" fill="#0e0f13"/>
    <circle cx="${SX + 76}" cy="${SY + 290}" r="34" fill="#fff"/>${T(SX + 76, SY + 305, 'Y', 40, renk, 900, 'text-anchor="middle"')}
    ${T(SX + 128, SY + 306, baslik, 46, '#fff', 900, 'letter-spacing="2"')}
    ${tarih ? `<rect x="${SX + 50}" y="${SY + 342}" width="${Math.max(300, tarih.length * 16 + 60)}" height="56" rx="28" fill="${odakTarih ? '#ffd34d' : '#fff'}" opacity="${odakTarih ? 0.75 + 0.25 * nabiz : 0.18}"/>
    ${T(SX + 76, SY + 380, tarih, 28, odakTarih ? '#5a1a10' : '#fff', 800)}` : ''}`;
}

function haber(s, t, nabiz) {
  const odak = s.odak;
  let r = ustBar(s.saat || '21:40', '#b3261e', 'YARIN HABER', s.tarih, odak === 'tarih', nabiz);
  const rozet = s.rozet || 'SON DAKİKA', rw = rozet.length * 17 + 40;
  r += `<rect x="${SX + 34}" y="${SY + 450}" width="${SW - 68}" height="720" rx="26" fill="#fff" stroke="${odak === 'manset' ? '#b3261e' : '#e3e6ec'}" stroke-width="${odak === 'manset' ? 4 + 4 * nabiz : 2}"/>
    <rect x="${SX + 60}" y="${SY + 478}" width="${rw}" height="44" rx="10" fill="${s.rozetYanip && nabiz > 0.5 ? '#e8732a' : '#b3261e'}"/>
    ${T(SX + 60 + rw / 2, SY + 509, rozet, 25, '#fff', 900, 'text-anchor="middle"')}
    ${s.haberSaat ? T(SX + SW - 60, SY + 510, s.haberSaat, 25, '#8a90a0', 600, 'text-anchor="end"') : ''}
    ${gorsel(SX + 60, SY + 544, SW - 120, 380, s.gorsel || 'bos', t)}`;
  (s.manset || []).forEach((m, i) => { r += T(SX + 60, SY + 986 + i * 50, m, m.length > 24 ? 36 : 40, odak === 'isim' && /Mert|Rıza|RIZA|MERT/.test(m) ? '#b3261e' : '#11141c'); });
  if (s.alt) r += T(SX + 60, SY + 1136, s.alt, 25, '#6b7180', 500);
  if (s.liste) r += `<rect x="${SX + 34}" y="${SY + 1200}" width="640" height="132" rx="20" fill="#fff" stroke="#e3e6ec" stroke-width="2"/>
      <rect x="${SX + 54}" y="${SY + 1220}" width="92" height="92" rx="14" fill="${s.liste.renk || '#f0ad4e'}"/>
      ${T(SX + 168, SY + 1252, s.liste.b1, 27, '#1d2230', 700)}${T(SX + 168, SY + 1286, s.liste.b2 || '', 27, '#1d2230', 700)}${T(SX + 168, SY + 1316, s.liste.saat || '', 21, '#8a90a0', 500)}`;
  return r;
}

function sayac(s, t, nabiz) {
  // büyük geri sayım: s.bas "21:40:00" -> t ile ilerler, s.hedef "21:47"
  const [h, m, sn] = (s.bas || '21:44:00').split(':').map(Number);
  const top = h * 3600 + m * 60 + sn + Math.floor(t * (s.hiz || 1));
  const hh = String(Math.floor(top / 3600) % 24).padStart(2, '0'), mm = String(Math.floor(top / 60) % 60).padStart(2, '0'), ss = String(top % 60).padStart(2, '0');
  let r = ustBar(`${hh}:${mm}`, '#7a1410', 'YARIN HABER', s.tarih || '');
  r += `<rect x="${SX}" y="${SY + 420}" width="${SW}" height="${PH}" fill="#140b10"/>
    ${T(SX + SW / 2, SY + 600, 'ŞU AN', 40, '#ff9a8a', 800, 'text-anchor="middle" letter-spacing="6"')}
    ${T(SX + SW / 2, SY + 800, `${hh}:${mm}:${ss}`, 150, '#fff', 900, 'text-anchor="middle"')}
    ${T(SX + SW / 2, SY + 960, 'HABERDEKİ SAAT', 40, '#ff9a8a', 800, 'text-anchor="middle" letter-spacing="6"')}
    ${T(SX + SW / 2, SY + 1140, s.hedef || '21:47', 150, nabiz > 0.5 ? '#ff3b30' : '#b3261e', 900, 'text-anchor="middle"')}
    ${s.alt ? T(SX + SW / 2, SY + 1280, s.alt, 32, '#c9c2c8', 700, 'text-anchor="middle"') : ''}`;
  return r;
}

function mesaj(s, t) {
  let r = ustBar(s.saat || '11:20', '#2b2d42', s.baslik || 'MESAJLAR', s.tarih || '');
  r += `<rect x="${SX}" y="${SY + 420}" width="${SW}" height="${PH}" fill="#eef0f5"/>`;
  let y = SY + 480;
  (s.balonlar || []).forEach((b, i) => {
    const gor = yum((t - (b.gecikme ?? i * 0.9)) / 0.35);
    if (gor <= 0) return;
    const sat = b.metin.split('\n'), h = sat.length * 46 + 54, w = SW - 140;
    const x = b.ben ? SX + SW - 40 - w : SX + 40;
    r += `<g opacity="${gor.toFixed(3)}" transform="translate(0,${((1 - gor) * 30).toFixed(1)})"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="30" fill="${b.ben ? '#3e8ed0' : '#fff'}" stroke="#d7dae2" stroke-width="2"/>
      ${b.kim ? T(x + 30, y + 40, b.kim, 24, b.ben ? '#dfeeff' : '#b3261e', 800) : ''}
      ${sat.map((l, j) => T(x + 30, y + (b.kim ? 84 : 66) + j * 46, l, 34, b.ben ? '#fff' : '#11141c', 700)).join('')}</g>`;
    y += h + (b.kim ? 50 : 30);
  });
  return r;
}

function ayar(s, t, nabiz) {
  let r = ustBar(s.saat || '11:05', '#b3261e', 'UYGULAMA BİLGİSİ', '');
  r += `<rect x="${SX}" y="${SY + 420}" width="${SW}" height="${PH}" fill="#f3f4f7"/>`;
  (s.satirlar || []).forEach(([k, v], i) => {
    const y = SY + 470 + i * 150, vurgu = s.vurgu === i;
    r += `<rect x="${SX + 34}" y="${y}" width="${SW - 68}" height="126" rx="22" fill="${vurgu ? '#fff3c4' : '#fff'}" stroke="${vurgu ? '#f0ad4e' : '#e3e6ec'}" stroke-width="${vurgu ? 4 + 4 * nabiz : 2}"/>
      ${T(SX + 66, y + 50, k, 26, '#8a90a0', 600)}${T(SX + 66, y + 98, v, 38, '#11141c', 900)}`;
  });
  return r;
}

function soru(s, t, nabiz) {
  let r = ustBar(s.saat || '09:00', '#b3261e', 'YARIN HABER', s.tarih || '');
  const a = yum(t / 0.5);
  r += `<rect x="${SX}" y="${SY + 420}" width="${SW}" height="${PH}" fill="#140b10"/>
    <g opacity="${a.toFixed(3)}">${(s.satirlar || []).map((l, i) => T(SX + SW / 2, SY + 640 + i * 66, l, 46, '#fff', 900, 'text-anchor="middle"')).join('')}
    <rect x="${SX + 60}" y="${SY + 1080}" width="${(SW - 150) / 2}" height="120" rx="30" fill="#2e9e5b" stroke="#fff" stroke-width="${s.secili === 'evet' ? 4 + 6 * nabiz : 0}"/>
    ${T(SX + 60 + (SW - 150) / 4, SY + 1158, 'EVET', 48, '#fff', 900, 'text-anchor="middle"')}
    <rect x="${SX + 90 + (SW - 150) / 2}" y="${SY + 1080}" width="${(SW - 150) / 2}" height="120" rx="30" fill="#4a4f5c" stroke="#fff" stroke-width="${s.secili === 'hayir' ? 4 + 6 * nabiz : 0}"/>
    ${T(SX + 90 + 3 * (SW - 150) / 4, SY + 1158, 'HAYIR', 48, '#fff', 900, 'text-anchor="middle"')}</g>`;
  return r;
}

function silindi(s, t) {
  const p = Math.min(1, t / (s.sure || 3));
  let r = `<rect x="${SX}" y="${SY}" width="${SW}" height="${PH}" fill="#f3f4f7"/>`;
  r += `<g transform="translate(${SX + SW / 2},${SY + 560})"><circle r="110" fill="#fff" stroke="#e3e6ec" stroke-width="4"/>${T(0, 40, 'Y', 120, '#b3261e', 900, 'text-anchor="middle"')}</g>`;
  (s.satirlar || ['Yarın henüz yazılmadı.']).forEach((l, i) => { r += T(SX + SW / 2, SY + 820 + i * 64, l, i ? 34 : 50, i ? '#6b7180' : '#11141c', 900, 'text-anchor="middle"'); });
  r += `<rect x="${SX + 80}" y="${SY + 1100}" width="${SW - 160}" height="22" rx="11" fill="#e3e6ec"/><rect x="${SX + 80}" y="${SY + 1100}" width="${((SW - 160) * p).toFixed(1)}" height="22" rx="11" fill="#b3261e"/>
    ${T(SX + SW / 2, SY + 1180, p < 1 ? `Uygulama kaldırılıyor… %${Math.floor(p * 100)}` : 'Uygulama kaldırıldı.', 32, '#8a90a0', 700, 'text-anchor="middle"')}`;
  return r;
}

function bos(s) {
  let r = `<rect x="${SX}" y="${SY}" width="${SW}" height="${PH}" fill="#1e2a3a"/>`;
  for (let i = 0; i < 16; i++) { const c = i % 4, rr = Math.floor(i / 4); r += `<rect x="${SX + 60 + c * 165}" y="${SY + 260 + rr * 200}" width="120" height="120" rx="30" fill="${['#3e8ed0', '#5cb85c', '#f0ad4e', '#9b59b6', '#e8732a', '#1abc9c'][i % 6]}" opacity="0.85"/>`; }
  r += T(SX + 60, SY + 80, s.saat || '10:12', 30, '#fff', 700);
  if (s.alt) r += `<rect x="${SX + 40}" y="${SY + 1150}" width="${SW - 80}" height="120" rx="30" fill="#000" opacity="0.6"/>${T(SX + SW / 2, SY + 1225, s.alt, 34, '#fff', 800, 'text-anchor="middle"')}`;
  return r;
}

function siparis(s, t) {
  const y = SY + 96 - 560 * (1 - yum(t / 0.5)), yan = Math.sin(t * 8) > 0;
  return `<g transform="translate(${SX + 22},${y})">
    <rect x="6" y="12" width="${SW - 44}" height="420" rx="36" fill="#000" opacity="0.35"/><rect x="0" y="0" width="${SW - 44}" height="420" rx="36" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <path d="M 0,36 Q 0,0 36,0 L ${SW - 80},0 Q ${SW - 44},0 ${SW - 44},36 L ${SW - 44},96 L 0,96 Z" fill="#e8732a"/>
    ${T(34, 64, 'KAPINDA KURYE', 34, '#fff')}${T(SW - 78, 64, 'YENİ SİPARİŞ', 30, '#fff', 900, 'text-anchor="end"')}
    ${T(34, 160, s.adres, 38, '#11141c', 800)}${T(34, 214, s.not || 'Kadıköy', 30, '#6b7180', 600)}
    <rect x="30" y="236" width="${SW - 104}" height="70" rx="16" fill="${yan ? '#fde2df' : '#fff4f2'}"/>${T(54, 284, s.saatYazi, 38, '#b3261e')}
    <rect x="30" y="326" width="${(SW - 124) / 2}" height="72" rx="18" fill="#eceef2" stroke="${INK}" stroke-width="3"/>${T(30 + (SW - 124) / 4, 373, 'REDDET', 30, '#4a4f5c', 900, 'text-anchor="middle"')}
    <rect x="${50 + (SW - 124) / 2}" y="326" width="${(SW - 124) / 2}" height="72" rx="18" fill="#2e9e5b" stroke="${INK}" stroke-width="3"/>${T(50 + 3 * (SW - 124) / 4, 373, 'KABUL ET', 30, '#fff', 900, 'text-anchor="middle"')}</g>`;
}

function notKagidi(s, t) {
  const a = yum(t / 0.4);
  let r = `<g transform="translate(540,1080) rotate(${(-3 + Math.sin(t * 1.3) * 0.6).toFixed(2)}) translate(-540,-1080)" opacity="${a.toFixed(3)}">
    <rect x="170" y="420" width="740" height="1060" rx="10" fill="#000" opacity="0.3" transform="translate(12,14)"/>
    <rect x="170" y="420" width="740" height="1060" rx="10" fill="#f6efd9" stroke="${INK}" stroke-width="6"/>`;
  for (let i = 0; i < 16; i++) r += `<line x1="210" y1="${540 + i * 58}" x2="870" y2="${540 + i * 58}" stroke="#c9d6e8" stroke-width="3"/>`;
  (s.satirlar || []).forEach((l, i) => { r += `<text x="230" y="${528 + i * 116}" font-family="Inter" font-style="italic" font-weight="700" font-size="54" fill="#2a3a7a">${esc(l)}</text>`; });
  r += `</g><ellipse cx="200" cy="1500" rx="110" ry="130" fill="#e7b087" stroke="${INK}" stroke-width="8"/><ellipse cx="880" cy="1500" rx="110" ry="130" fill="#cf9469" stroke="${INK}" stroke-width="8"/>`;
  return r;
}

function ekran(s, t) {
  if (s.tip === 'not') return notKagidi(s, t);
  const nabiz = 0.5 + 0.5 * Math.sin(t * 6);
  let s2 = '';
  const kol = s.kol || ['#e8732a', '#c45a1c'], ten = s.ten || ['#e7b087', '#cf9469'];
  for (const [x1, x2, r] of [[120, 230, kol[0]], [960, 850, kol[1]]]) {
    const d = `M ${x1},2000 Q ${(x1 + x2) / 2 + (x1 < 540 ? -20 : 20)},1700 ${x2},1560`;
    s2 += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="210" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${r}" stroke-width="194" stroke-linecap="round"/>`;
  }
  s2 += `<rect x="${PX - 8}" y="${PY - 8}" width="${PW + 16}" height="${PH + 16}" rx="92" fill="${INK}"/><rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="86" fill="#25272e"/>
    <rect x="${PX + 8}" y="${PY + 8}" width="${PW - 16}" height="${PH - 16}" rx="80" fill="#0e0f13"/>
    <clipPath id="ekran"><rect x="${SX}" y="${SY}" width="${SW}" height="${PH - 52}" rx="64"/></clipPath><g clip-path="url(#ekran)">
    <rect x="${SX}" y="${SY}" width="${SW}" height="${PH}" fill="#f3f4f7"/>`;
  const tip = s.tip || 'haber';
  s2 += ({ haber, sayac, mesaj, ayar, soru, silindi, bos, siparis: (x, tt) => haber(x.arka || {}, tt, nabiz) + siparis(x, tt) })[tip](s, t, nabiz);
  if (s.bildirim) {
    const b = s.bildirim, g0 = b.gecikme || 0, kal = b.kalis ?? 99;
    const a = 1 - yum((t - g0 - kal) / 0.4);
    if (t >= g0 && a > 0) s2 += bildirim(SY + 96 - 260 * (1 - yum((t - g0) / 0.45)), b.baslik || 'Yarın Haber', b.metin, b.renk || '#b3261e', b.harf || 'Y', a);
  }
  if (s.parazit) for (let i = 0; i < 6; i++) { const yy = SY + ((t * 900 + i * 260) % PH); s2 += `<rect x="${SX}" y="${yy.toFixed(0)}" width="${SW}" height="${8 + (i % 3) * 6}" fill="#fff" opacity="${0.15 + 0.2 * Math.abs(Math.sin(t * 20 + i))}"/>`; }
  s2 += `</g>`;
  s2 += `<ellipse cx="190" cy="1665" rx="92" ry="120" fill="${ten[0]}" stroke="${INK}" stroke-width="8"/>
    <path d="M 160,1595 Q 200,1505 250,1485" fill="none" stroke="${INK}" stroke-width="66" stroke-linecap="round"/><path d="M 160,1595 Q 200,1505 250,1485" fill="none" stroke="${ten[0]}" stroke-width="50" stroke-linecap="round"/>
    <ellipse cx="890" cy="1665" rx="92" ry="120" fill="${ten[1]}" stroke="${INK}" stroke-width="8"/>
    <path d="M 920,1595 Q 880,1505 830,1485" fill="none" stroke="${INK}" stroke-width="66" stroke-linecap="round"/><path d="M 920,1595 Q 880,1505 830,1485" fill="none" stroke="${ten[1]}" stroke-width="50" stroke-linecap="round"/>`;
  return s2;
}

module.exports = { ekran, EKRAN: { SX, SY, SW, PH } };
