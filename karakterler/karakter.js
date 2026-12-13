// Genel karakter çizici. Yerel koordinat: kafa merkezi (0,0), kafa ~300 birim, ayak tabanı y≈1566.
// ciz(preset, durum) -> SVG <g>
// durum: { ifade, agiz, kollar, bacak, kirp, goz (0..1 kapalılık), kafaAci, sallama, lw (kontur çarpanı), id, telefonParlak }

const INK = '#1b1410';
let L = 1;
const sw = n => (n * L).toFixed(2);

const PRESET = {
  mert: {
    ten: '#e7b087', tenG: '#cf9469', yanak: '#e08f7a',
    sac: 'kivircik', sacRenk: '#3a2416', sacAcik: '#5b3a24', sacKoyu: '#2a180d', kas: '#3a2416',
    ben: true, sakalNokta: true, gozAlti: true,
    ust: 'mont', ustRenk: '#e8732a', ustG: '#c45a1c', ustA: '#f39150', yaka: '#2a2e35',
    serit: true, aski: '#1d6b70', logo: 'KAPINDA', fermuar: true,
    pantolon: '#2d3a57', pantolonG: '#222c44', ayakkabi: '#2b2b2e',
  },
  riza: {
    ten: '#d99c72', tenG: '#bd8058', yanak: '#d07a64',
    sac: 'kel', sacRenk: '#bdb7ae', kas: '#cfc9c0', kasKalin: 19,
    kasket: '#6b5a48', kasketG: '#54463a', gozluk: true, biyik: '#d6d0c7', kirisik: true,
    ust: 'hirka', ustRenk: '#8a5a3c', ustG: '#6e4630', ustA: '#a26f4c', gomlek: '#a9c7de', yaka: '#8a5a3c',
    pantolon: '#4a4a52', pantolonG: '#38383f', ayakkabi: '#3b2a20',
  },
  ayse: { // figüran: topuzlu kadın
    ten: '#efc29e', tenG: '#d8a37d', yanak: '#e8907e',
    sac: 'topuz', sacRenk: '#5a2e1c', sacAcik: '#7a4430', kas: '#4a2618',
    ust: 'mont', ustRenk: '#3f7a5a', ustG: '#2f5f45', ustA: '#5a9a76', yaka: '#e9d9b8', kupe: true,
    pantolon: '#3b3242', pantolonG: '#2c2532', ayakkabi: '#5a3a2a',
  },
  hakan: { // figüran: kısa saçlı, sakallı adam
    ten: '#c98d63', tenG: '#ad7350', yanak: '#c47660',
    sac: 'kisa', sacRenk: '#1f1a17', kas: '#1f1a17', sakal: '#2a221d',
    ust: 'mont', ustRenk: '#4a5f8a', ustG: '#384a70', ustA: '#6077a5', yaka: '#2a2e35',
    pantolon: '#5a4a3a', pantolonG: '#463a2e', ayakkabi: '#222',
  },
  // ---------- DEVİR TESLİM ----------
  can: { // plazadan kovulan torun
    ten: '#e9b48c', tenG: '#d0956c', yanak: '#e3917c',
    sac: 'yan', sacRenk: '#4a2c1c', sacAcik: '#6e4630', kas: '#3a2216',
    ust: 'yelek', ustRenk: '#2f3d5c', ustG: '#243049', ustA: '#45577d', gomlek: '#dfe9f5', gomlekG: '#b9c9dd', kolRenk: '#dfe9f5', kolG: '#c3d2e6', yaka: '#dfe9f5',
    kulaklik: true, pantolon: '#5a5f6b', pantolonG: '#474b55', ayakkabi: '#5a3a24',
  },
  selin: { // karşıdaki kafe Fincan'ın sahibi
    ten: '#f0c4a0', tenG: '#d9a57e', yanak: '#ea8f80',
    sac: 'uzun', sacRenk: '#b4482a', sacAcik: '#d9683e', sacKoyu: '#8a3018', kas: '#8a3418', kirpik: true, kupe: true,
    ust: 'onluk', ustRenk: '#2f5a4a', ustG: '#234638', ustA: '#3f7a62', yaka: '#2f5a4a', onluk: '#9a6a44', onlukG: '#7e5434', onlukYazi: 'FİNCAN',
    pantolon: '#2a2d3a', pantolonG: '#20222c', ayakkabi: '#e9e6df',
  },
  nadide: { // balkondaki komşu
    ten: '#e9bd9a', tenG: '#cf9e7a', yanak: '#e08a80',
    sac: 'perma', sacRenk: '#8a5aa8', sacAcik: '#a87ac4', sacKoyu: '#6a4088', kas: '#7a5a8a', kirisik: true, kirpik: true,
    gozluk: true, gozlukZincir: true, kupe: true,
    ust: 'hirka', ustRenk: '#b48ab8', ustG: '#966c9c', ustA: '#c8a4cc', gomlek: '#f2e6d0', yaka: '#b48ab8', bros: true,
    pantolon: '#4a3e52', pantolonG: '#3a3042', ayakkabi: '#3a2a2a',
  },
  tunc: { // emlakçı
    ten: '#dba57c', tenG: '#bf8960', yanak: '#cf8068',
    sac: 'geriye', sacRenk: '#1c1a1e', sacAcik: '#4a4650', kas: '#1c1a1e', gunesGozluk: true, sakalNokta: true,
    ust: 'takim', ustRenk: '#17171d', ustG: '#0e0e12', ustA: '#2c2c36', gomlek: '#f4f4f6', kravat: '#7a1424', yaka: '#17171d',
    pantolon: '#17171d', pantolonG: '#0e0e12', ayakkabi: '#0c0c0e',
  },
  patron: {
    ten: '#e6b08a', tenG: '#c99270', yanak: '#d98a74',
    sac: 'kel', sacRenk: '#8a8078', kas: '#5a5048', gozluk: true,
    ust: 'takim', ustRenk: '#3a4458', ustG: '#2c3444', ustA: '#4c5870', gomlek: '#ffffff', kravat: '#2a5a9a', yaka: '#3a4458',
    pantolon: '#3a4458', pantolonG: '#2c3444', ayakkabi: '#1a1a1e',
  },
  necati: { // huysuz emekli müşteri
    ten: '#dca27a', tenG: '#c08560', yanak: '#d07c66',
    sac: 'kel', sacRenk: '#e8e4dc', kas: '#e8e4dc', kasKalin: 20, biyik: '#ece8e0', kirisik: true,
    ust: 'hirka', ustRenk: '#5a6a4a', ustG: '#46543a', ustA: '#6e805c', gomlek: '#e9e2cf', yaka: '#5a6a4a',
    pantolon: '#5a5048', pantolonG: '#463e38', ayakkabi: '#2a2018',
  },
  ece: { // aceleci öğrenci
    ten: '#f2c8a4', tenG: '#dba984', yanak: '#ee9686',
    sac: 'atkuyrugu', sacRenk: '#2a1c16', sacAcik: '#4a3228', kas: '#2a1c16', kirpik: true,
    ust: 'mont', ustRenk: '#d9b23a', ustG: '#b8922a', ustA: '#ecca5a', yaka: '#f4f0e6', kapuson: true,
    pantolon: '#3c5a8a', pantolonG: '#2e4870', ayakkabi: '#f2f2f2',
  },
  cemal: { // inşaat ustası
    ten: '#c58a5e', tenG: '#a87048', yanak: '#c07058',
    sac: 'kisa', sacRenk: '#2a2420', kas: '#2a2420', biyik: '#2a2420', sakalNokta: true,
    ust: 'mont', ustRenk: '#6a6e78', ustG: '#545862', ustA: '#80848e', yaka: '#3a3e46', isYelegi: true,
    pantolon: '#4a5a72', pantolonG: '#3a485e', ayakkabi: '#5a4030',
  },
  calisan1: { ten: '#efc19c', tenG: '#d6a27c', yanak: '#e8907e', sac: 'topuz', sacRenk: '#3a2418', sacAcik: '#5a3a28', kas: '#3a2418', kirpik: true,
    ust: 'takim', ustRenk: '#6a5a8a', ustG: '#54486e', ustA: '#7e6ea0', gomlek: '#f4f4f6', yaka: '#6a5a8a', pantolon: '#2a2a33', pantolonG: '#20202a', ayakkabi: '#1a1a1e' },
  calisan2: { ten: '#d7a07a', tenG: '#bb845e', yanak: '#c97a64', sac: 'kisa', sacRenk: '#3a2a20', kas: '#3a2a20', gozluk: true,
    ust: 'takim', ustRenk: '#4a5a4a', ustG: '#3a483a', ustA: '#5e705e', gomlek: '#e8eef6', kravat: '#8a6a2a', yaka: '#4a5a4a', pantolon: '#2a2a33', pantolonG: '#20202a', ayakkabi: '#1a1a1e' },
};

function rr(seed) { let x = seed; return () => (x = (x * 16807) % 2147483647) / 2147483647; }

// ---------- SAÇ ----------
function sacKivircik(p) {
  const c = [], N = 11;
  for (let i = 0; i <= N; i++) {
    const a = Math.PI + (i / N) * Math.PI;
    c.push([Math.cos(a) * 150, -112 + Math.sin(a) * 112, 56 + ((i * 37) % 13)]);
  }
  [[-105, -150, 32], [-60, -164, 34], [-12, -160, 32], [36, -166, 34], [84, -156, 32], [120, -134, 28]].forEach(q => c.push(q));
  let s = c.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${p.sacRenk}" stroke="${INK}" stroke-width="${sw(13)}"/>`).join('');
  s += `<ellipse cx="0" cy="-168" rx="146" ry="54" fill="${p.sacRenk}"/>`;
  s += c.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${Math.max(4, r - 6.5 * L)}" fill="${p.sacRenk}"/>`).join('');
  const k = [[-120, -190], [-70, -228], [-10, -240], [55, -232], [110, -200], [-130, -110], [135, -105], [-40, -185], [30, -190], [-90, -160], [80, -168]];
  s += k.map(([x, y], i) => `<path d="M ${x - 16},${y + 6} q 8,-18 22,-8 q 10,8 -2,16" fill="none" stroke="${i % 2 ? p.sacAcik : p.sacKoyu}" stroke-width="6" stroke-linecap="round"/>`).join('');
  return s;
}
function sacKisa(p) {
  return `<path d="M -156,-40 C -168,-196 -92,-238 0,-238 C 96,-238 168,-196 156,-40 C 146,-100 120,-136 70,-150 C 20,-134 -60,-146 -116,-128 C -140,-108 -152,-80 -156,-40 Z" fill="${p.sacRenk}" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round"/>
          <path d="M -90,-200 q 40,-20 90,-14 M 20,-214 q 50,0 90,30" fill="none" stroke="#3a322c" stroke-width="6" stroke-linecap="round"/>`;
}
function sacTopuzArka(p) {
  return `<circle cx="0" cy="-262" r="62" fill="${p.sacRenk}" stroke="${INK}" stroke-width="${sw(7)}"/>
          <path d="M -30,-290 q 30,-20 60,0" fill="none" stroke="${p.sacAcik}" stroke-width="6" stroke-linecap="round"/>`;
}
function sacTopuz(p) {
  return `<path d="M -158,10 C -172,-190 -96,-232 0,-232 C 96,-232 172,-190 158,10 C 150,-60 140,-110 100,-150 C 40,-120 -40,-120 -100,-150 C -140,-110 -150,-60 -158,10 Z" fill="${p.sacRenk}" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round"/>
          <path d="M 0,-228 Q -20,-180 -100,-150 M 0,-228 Q 20,-180 100,-150" fill="none" stroke="${p.sacAcik}" stroke-width="6"/>`;
}
function sacKel(p) {
  let s = '';
  for (const sd of [-1, 1]) s += `<path d="M ${sd * 150},-90 C ${sd * 175},-70 ${sd * 172},-10 ${sd * 150},20 C ${sd * 140},-10 ${sd * 140},-60 ${sd * 150},-90 Z" fill="${p.sacRenk}" stroke="${INK}" stroke-width="${sw(6)}"/>`;
  return s;
}
function kasket(p) {
  return `<path d="M -168,-112 C -176,-214 -86,-244 8,-242 C 108,-240 176,-206 168,-120 Z" fill="${p.kasket}" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round"/>
          <path d="M -100,-226 C -60,-160 60,-160 110,-222" fill="none" stroke="${p.kasketG}" stroke-width="7"/>
          <circle cx="8" cy="-236" r="10" fill="${p.kasketG}" stroke="${INK}" stroke-width="${sw(4)}"/>
          <path d="M -172,-128 Q 0,-104 182,-134 Q 196,-104 170,-94 Q 0,-80 -170,-98 Q -190,-108 -172,-128 Z" fill="${p.kasketG}" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round"/>`;
}

function sacYan(p) {
  return `<path d="M -156,-34 C -172,-196 -100,-248 12,-248 C 112,-248 174,-198 158,-44 C 150,-112 130,-150 92,-170 C 56,-150 8,-158 -38,-184 C -84,-152 -132,-122 -156,-34 Z" fill="${p.sacRenk}" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round"/>
          <path d="M -36,-186 C -4,-218 52,-230 104,-210 M -10,-232 C 40,-244 100,-232 136,-196" fill="none" stroke="${p.sacAcik}" stroke-width="8" stroke-linecap="round"/>
          <path d="M -66,-240 Q -52,-212 -38,-184" fill="none" stroke="${INK}" stroke-width="${sw(5)}" stroke-linecap="round"/>`;
}
function halka(c, renk, kalin) {
  return c.map(([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${renk}" stroke="${INK}" stroke-width="${sw(kalin)}"/>`).join('')
    + c.map(([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${Math.max(4, r - kalin * 0.5 * L)}" fill="${renk}"/>`).join('');
}
function bukle(k, p) { return k.map(([x, y], i) => `<path d="M ${x - 14},${y + 6} q 7,-16 20,-7 q 9,7 -2,14" fill="none" stroke="${i % 2 ? p.sacAcik : p.sacKoyu}" stroke-width="6" stroke-linecap="round"/>`).join(''); }
function sacUzunArka(p) {
  const c = [];
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; c.push([Math.cos(a) * 168, 40 + Math.sin(a) * 210, 58 + (i * 17) % 12]); }
  c.push([0, 30, 180]);
  return halka(c, p.sacRenk, 12) + bukle([[-180, 120], [-170, 200], [180, 110], [170, 200], [-195, 20], [195, 30]], p);
}
function sacUzunOn(p) {
  let s = `<path d="M -164,10 C -178,-196 -98,-246 0,-246 C 98,-246 178,-196 164,10 C 150,-80 124,-150 66,-176 C 24,-150 -40,-156 -86,-180 C -134,-146 -152,-80 -164,10 Z" fill="${p.sacRenk}" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round"/>`;
  const c = [];
  for (let i = 0; i <= 8; i++) { const a = Math.PI + 0.15 + (i / 8) * (Math.PI - 0.3); c.push([Math.cos(a) * 150, -120 + Math.sin(a) * 110, 38]); }
  for (const sd of [-1, 1]) c.push([sd * 166, -40, 32], [sd * 172, 14, 30]);
  s += halka(c, p.sacRenk, 11) + bukle([[-90, -200], [-20, -222], [60, -214], [120, -180], [-166, 0], [168, 10]], p);
  return s;
}
function sacPerma(p) {
  const c = [];
  for (let i = 0; i <= 12; i++) { const a = Math.PI - 0.12 + (i / 12) * (Math.PI + 0.24); c.push([Math.cos(a) * 158, -96 + Math.sin(a) * 120, 40]); }
  [[-80, -214, 40], [-20, -232, 42], [44, -226, 40], [100, -200, 38], [-120, -170, 36], [140, -160, 36], [0, -190, 44]].forEach(q => c.push(q));
  return halka(c, p.sacRenk, 11) + bukle([[-110, -150], [-50, -205], [20, -215], [90, -190], [-150, -60], [150, -50], [0, -170]], p);
}
function sacGeriye(p) {
  return `<path d="M -156,-46 C -168,-190 -98,-238 0,-238 C 98,-238 168,-190 156,-46 C 148,-118 124,-160 84,-174 C 32,-190 -32,-190 -84,-174 C -124,-160 -148,-118 -156,-46 Z" fill="${p.sacRenk}" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round"/>
          <path d="M -86,-190 Q 0,-222 86,-190 M -110,-170 Q -20,-206 60,-200 M -40,-226 Q 30,-236 110,-206" fill="none" stroke="${p.sacAcik}" stroke-width="6" stroke-linecap="round"/>
          <path d="M -150,-60 Q -150,-100 -136,-128 M 150,-60 Q 150,-100 136,-128" fill="none" stroke="#8a8690" stroke-width="10" stroke-linecap="round"/>`;
}
function sacAtArka(p) {
  return `<path d="M 104,-168 C 236,-168 262,30 198,170 C 186,74 160,-40 96,-128 Z" fill="${p.sacRenk}" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round"/>
          <path d="M 150,-110 C 200,-60 210,40 196,120" fill="none" stroke="${p.sacAcik}" stroke-width="6" stroke-linecap="round"/>
          <ellipse cx="128" cy="-150" rx="20" ry="26" fill="#e84a6a" stroke="${INK}" stroke-width="${sw(5)}" transform="rotate(30 128 -150)"/>`;
}

// ---------- YÜZ ----------
function gozler(p, ifade, kapali) {
  let rx = 36, ry = 25, pr = 13, kasY = -78, kasEgim = 0, kasKavis = -8, kapak = true;
  if (ifade === 'saskin') { ry = 33; rx = 38; pr = 10; kasY = -104; kasKavis = -18; kapak = false; }
  if (ifade === 'korkmus') { ry = 30; pr = 9; kasY = -96; kasEgim = 16; kasKavis = -4; kapak = false; }
  if (ifade === 'mutlu') { ry = 20; kasY = -88; kasKavis = -14; }
  if (ifade === 'uzgun') { ry = 22; kasY = -88; kasEgim = 14; }
  if (ifade === 'sinirli') { ry = 22; kasY = -66; kasEgim = -18; }
  if (p.kasket) kasY = Math.max(kasY, -80);
  if (p.sac === 'kivircik') kasY = Math.max(kasY, -94);
  let s = '';
  for (const side of [-1, 1]) {
    const x = side * 66, y = -24;
    if (p.gunesGozluk) { /* gözler camın arkasında */ }
    else if (kapali > 0.5) {
      s += `<path d="M ${x - rx},${y + 2} Q ${x},${y + (ifade === 'mutlu' ? -14 : 12)} ${x + rx},${y + 2}" fill="none" stroke="${INK}" stroke-width="${sw(7)}" stroke-linecap="round"/>`;
    } else {
      s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" stroke="${INK}" stroke-width="${sw(6)}"/>`;
      s += `<circle cx="${x + side * 2}" cy="${y + 2}" r="${pr}" fill="${INK}"/>`;
      s += `<circle cx="${x + side * 2 - 4}" cy="${y - 3}" r="${pr * 0.3}" fill="#fff"/>`;
      if (kapak) s += `<path d="M ${x - rx - 4},${y - 4} Q ${x},${y - ry - 12} ${x + rx + 4},${y - 4}" fill="none" stroke="${INK}" stroke-width="${sw(8)}" stroke-linecap="round"/>`;
    }
    if (p.kirpik && kapali <= 0.5 && !p.gunesGozluk) s += `<path d="M ${x + side * (rx - 2)},${y - 8} l ${side * 16},-12 M ${x + side * (rx - 14)},${y - ry + 2} l ${side * 10},-14" fill="none" stroke="${INK}" stroke-width="${sw(6)}" stroke-linecap="round"/>`;
    if (p.gozAlti) s += `<path d="M ${x - rx * 0.6},${y + ry + 10} Q ${x},${y + ry + 16} ${x + rx * 0.6},${y + ry + 9}" fill="none" stroke="${p.tenG}" stroke-width="4" stroke-linecap="round"/>`;
    if (p.kirisik) s += `<path d="M ${x + side * (rx + 8)},${y - 6} l ${side * 16},-8 M ${x + side * (rx + 8)},${y + 6} l ${side * 18},4 M ${x - 20},${y + ry + 14} q 20,8 40,0" fill="none" stroke="${p.tenG}" stroke-width="5" stroke-linecap="round"/>`;
    const ic = x - side * 40, dis = x + side * 44;
    s += `<path d="M ${ic},${kasY - kasEgim} Q ${x},${kasY + kasKavis - kasEgim / 2} ${dis},${kasY + 4}" fill="none" stroke="${p.kas}" stroke-width="${(p.kasKalin || 15) * Math.max(1, L * 0.8)}" stroke-linecap="round"/>`;
  }
  if (p.gunesGozluk) {
    s += `<g stroke="${INK}" stroke-width="${sw(7)}"><path d="M -124,-58 L -14,-58 Q -12,10 -64,14 Q -118,12 -124,-58 Z" fill="#15151c"/><path d="M 14,-58 L 124,-58 Q 118,12 64,14 Q 12,10 14,-58 Z" fill="#15151c"/></g>
          <path d="M -14,-50 Q 0,-58 14,-50 M -124,-52 L -152,-58 M 124,-52 L 152,-58" fill="none" stroke="${INK}" stroke-width="${sw(7)}"/>
          <path d="M -104,-46 l 26,0 M 34,-46 l 26,0" stroke="#ffffff" stroke-width="7" opacity="0.5" stroke-linecap="round"/>`;
  }
  if (p.gozluk) {
    s += `<g fill="#ffffff" fill-opacity="0.12" stroke="#2a221c" stroke-width="${sw(7)}">
            <rect x="-118" y="-62" width="104" height="76" rx="22"/><rect x="14" y="-62" width="104" height="76" rx="22"/></g>
          <path d="M -14,-34 Q 0,-44 14,-34 M -118,-40 L -150,-46 M 118,-40 L 150,-46" fill="none" stroke="#2a221c" stroke-width="${sw(7)}"/>`;
    if (p.gozlukZincir) s += `<path d="M -150,-44 Q -178,110 -70,214 M 150,-44 Q 178,110 70,214" fill="none" stroke="#d8b44a" stroke-width="5" stroke-dasharray="3 7" stroke-linecap="round"/>`;
  }
  return s;
}

function agizCiz(p, agiz, ifade) {
  if (agiz === 'kapali' && ifade === 'mutlu') agiz = 'gulumseme';
  let s;
  switch (agiz) {
    case 'o':
      s = `<ellipse cx="4" cy="104" rx="20" ry="27" fill="#5c1d1d" stroke="${INK}" stroke-width="${sw(6)}"/><ellipse cx="4" cy="118" rx="12" ry="7" fill="#c9575a"/>`; break;
    case 'az':
      s = `<path d="M -26,96 Q 4,90 32,94 Q 26,114 2,115 Q -20,114 -26,96 Z" fill="#5c1d1d" stroke="${INK}" stroke-width="${sw(6)}" stroke-linejoin="round"/>`; break;
    case 'acik':
      s = `<path d="M -36,90 Q 4,84 42,88 Q 32,138 2,140 Q -28,138 -36,90 Z" fill="#5c1d1d" stroke="${INK}" stroke-width="${sw(6)}" stroke-linejoin="round"/>
           <path d="M -28,91 Q 4,87 34,89 L 32,99 Q 4,96 -26,100 Z" fill="#fff"/><ellipse cx="4" cy="126" rx="16" ry="8" fill="#c9575a"/>`; break;
    case 'bagir':
      s = `<path d="M -30,78 Q 4,66 38,78 Q 52,130 34,168 Q 4,186 -26,168 Q -44,130 -30,78 Z" fill="#5c1d1d" stroke="${INK}" stroke-width="${sw(6)}" stroke-linejoin="round"/>
           <path d="M -24,82 Q 4,72 32,82 L 30,92 Q 4,84 -22,92 Z" fill="#fff"/><ellipse cx="4" cy="158" rx="18" ry="11" fill="#c9575a"/>`; break;
    case 'gulumseme':
      s = `<path d="M -40,88 Q 2,124 44,86" fill="none" stroke="${INK}" stroke-width="${sw(7)}" stroke-linecap="round"/>`; break;
    case 'uzgun':
      s = `<path d="M -32,104 Q 4,88 38,104" fill="none" stroke="${INK}" stroke-width="${sw(7)}" stroke-linecap="round"/>`; break;
    default:
      s = `<path d="M -32,98 Q 4,103 38,95" fill="none" stroke="${INK}" stroke-width="${sw(7)}" stroke-linecap="round"/>`;
  }
  return s;
}

function kafa(p, d) {
  const id = d.id;
  const yol = 'M -150,-60 C -156,-172 -92,-212 0,-212 C 92,-212 156,-172 150,-60 L 146,40 C 140,122 80,172 0,178 C -80,172 -140,122 -146,40 Z';
  let s = '';
  if (p.sac === 'topuz') s += sacTopuzArka(p);
  if (p.sac === 'atkuyrugu') s += sacAtArka(p);
  for (const sd of [-1, 1]) {
    s += `<ellipse cx="${sd * 150}" cy="-4" rx="26" ry="42" fill="${p.ten}" stroke="${INK}" stroke-width="${sw(7)}"/>`;
    s += `<path d="M ${sd * 152},-24 Q ${sd * 164},-4 ${sd * 150},18" fill="none" stroke="${p.tenG}" stroke-width="6" stroke-linecap="round"/>`;
    if (p.kupe) s += `<circle cx="${sd * 152}" cy="40" r="9" fill="#e8c35a" stroke="${INK}" stroke-width="${sw(4)}"/>`;
  }
  s += `<clipPath id="kf${id}"><path d="${yol}"/></clipPath><path d="${yol}" fill="${p.ten}"/>`;
  s += `<g clip-path="url(#kf${id})">
          <path d="M 96,-200 C 150,-120 150,60 70,190 L 200,190 L 200,-200 Z" fill="${p.tenG}" opacity="0.75"/>
          <ellipse cx="0" cy="-150" rx="170" ry="60" fill="${p.tenG}" opacity="${p.sac === 'kel' ? 0.25 : 0.6}"/>
          ${p.sakal ? `<path d="M -150,40 C -120,190 120,190 150,40 L 150,250 L -150,250 Z" fill="${p.sakal}" opacity="0.92"/>` : ''}
        </g>`;
  s += `<path d="${yol}" fill="none" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round"/>`;
  if (p.sac === 'kel' && !p.kasket) s += `<path d="M -60,-170 q 60,-14 120,0" fill="none" stroke="#f0c2a0" stroke-width="10" stroke-linecap="round"/>`;
  s += `<ellipse cx="-92" cy="42" rx="26" ry="12" fill="${p.yanak}" opacity="0.5"/><ellipse cx="96" cy="42" rx="24" ry="11" fill="${p.yanak}" opacity="0.45"/>`;
  if (p.ben) s += `<circle cx="88" cy="70" r="5" fill="#6b3b22"/>`;
  if (p.sac === 'kivircik') s += sacKivircik(p);
  if (p.sac === 'kisa') s += sacKisa(p);
  if (p.sac === 'topuz') s += sacTopuz(p);
  if (p.sac === 'kel') s += sacKel(p);
  if (p.sac === 'yan') s += sacYan(p);
  if (p.sac === 'uzun') s += sacUzunOn(p);
  if (p.sac === 'perma') s += sacPerma(p);
  if (p.sac === 'geriye') s += sacGeriye(p);
  if (p.sac === 'atkuyrugu') s += sacTopuz(p);
  if (p.kasket) s += kasket(p);
  if (p.kulaklik) s += `<rect x="146" y="-6" width="20" height="36" rx="10" fill="#f6f6f8" stroke="${INK}" stroke-width="${sw(5)}"/><rect x="150" y="26" width="9" height="26" rx="4" fill="#f6f6f8" stroke="${INK}" stroke-width="${sw(4)}"/>`;
  s += gozler(p, d.ifade, d.goz || 0);
  // burun
  s += `<path d="M 6,-6 C 2,22 -4,40 -14,56 Q 0,68 22,58" fill="none" stroke="${INK}" stroke-width="${sw(6)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (p.kirisik) s += `<path d="M -40,50 Q -56,90 -44,120 M 50,50 Q 64,90 52,120" fill="none" stroke="${p.tenG}" stroke-width="6" stroke-linecap="round"/>`;
  s += agizCiz(p, d.agiz, d.ifade);
  if (p.biyik) s += `<path d="M -74,82 Q -40,52 2,66 Q 44,52 78,82 Q 64,92 40,86 Q 20,80 2,84 Q -18,80 -38,86 Q -62,92 -74,82 Z" fill="${p.biyik}" stroke="${INK}" stroke-width="${sw(6)}" stroke-linejoin="round"/>`;
  if (p.sakalNokta) {
    for (let i = 0; i < 26; i++) {
      const a = Math.PI * (0.18 + 0.64 * ((i * 0.6180339) % 1)), r = 150 + ((i * 53) % 22);
      s += `<circle cx="${(Math.cos(a) * r * 0.85).toFixed(1)}" cy="${(Math.sin(a) * r * 0.98 - 10).toFixed(1)}" r="2.6" fill="#7a4a30" opacity="0.7"/>`;
    }
  }
  return s;
}

// ---------- GÖVDE ----------
function boyun(p) {
  return `<path d="M -58,120 L -62,232 Q 0,262 62,232 L 58,120 Z" fill="${p.ten}" stroke="${INK}" stroke-width="${sw(7)}"/>
          <path d="M -58,150 Q 0,205 58,150 L 60,200 Q 0,240 -60,200 Z" fill="${p.tenG}"/>`;
}

function govde(p, d) {
  const id = d.id;
  const yol = 'M -72,212 C -150,222 -238,248 -262,330 L -282,905 L 282,905 L 262,330 C 238,248 150,222 72,212 Z';
  let s = `<clipPath id="gv${id}"><path d="${yol}"/></clipPath><path d="${yol}" fill="${p.ustRenk}"/>`;
  let ic = `<path d="M 120,200 C 170,400 190,700 150,920 L 320,920 L 320,200 Z" fill="${p.ustG}" opacity="0.8"/>
            <path d="M -230,300 C -215,420 -210,600 -220,900" fill="none" stroke="${p.ustA}" stroke-width="16" opacity="0.6"/>`;
  if (p.ust === 'hirka') {
    ic += `<path d="M -70,212 L 0,470 L 70,212 Z" fill="${p.gomlek}" stroke="${INK}" stroke-width="${sw(6)}"/>
           <path d="M -60,214 L -20,300 L 0,240 Z M 60,214 L 20,300 L 0,240 Z" fill="#c8dcea" stroke="${INK}" stroke-width="${sw(5)}"/>
           <path d="M -76,212 L -8,480 L -8,905 M 76,212 L 8,480 L 8,905" fill="none" stroke="${p.ustG}" stroke-width="22"/>
           <path d="M -76,212 L -8,480 L -8,905 M 76,212 L 8,480 L 8,905" fill="none" stroke="${INK}" stroke-width="${sw(5)}"/>
           ${[540, 640, 740].map(y => `<circle cx="-24" cy="${y}" r="11" fill="#d8c3a0" stroke="${INK}" stroke-width="${sw(4)}"/>`).join('')}
           <rect x="-200" y="640" width="110" height="90" rx="10" fill="none" stroke="${INK}" stroke-width="${sw(5)}"/>
           <rect x="90" y="640" width="110" height="90" rx="10" fill="none" stroke="${INK}" stroke-width="${sw(5)}"/>
           ${Array.from({ length: 9 }, (_, i) => `<path d="M ${-250 + i * 60},300 l -10,560" stroke="${p.ustG}" stroke-width="4" opacity="0.5"/>`).join('')}`;
  }
  if (p.ust === 'yelek' || p.ust === 'takim') {
    const derin = p.ust === 'yelek' ? 470 : 520;
    ic += `<path d="M -74,212 L 0,${derin} L 74,212 Z" fill="${p.gomlek}" stroke="${INK}" stroke-width="${sw(6)}"/>
           <path d="M -64,214 L -22,300 L 0,236 Z M 64,214 L 22,300 L 0,236 Z" fill="${p.gomlek}" stroke="${INK}" stroke-width="${sw(5)}"/>`;
    if (p.kravat) ic += `<path d="M -16,250 L 16,250 L 24,${derin - 40} L 0,${derin} L -24,${derin - 40} Z" fill="${p.kravat}" stroke="${INK}" stroke-width="${sw(5)}" stroke-linejoin="round"/><path d="M -18,238 L 18,238 L 14,262 L -14,262 Z" fill="${p.kravat}" stroke="${INK}" stroke-width="${sw(5)}"/>`;
    else if (p.ust === 'yelek') ic += `<circle cx="0" cy="330" r="7" fill="${p.gomlekG || '#aab'}"/><circle cx="0" cy="400" r="7" fill="${p.gomlekG || '#aab'}"/>`;
    if (p.ust === 'takim') ic += `<path d="M -76,212 L -130,300 L -60,360 L -8,${derin} Z M 76,212 L 130,300 L 60,360 L 8,${derin} Z" fill="${p.ustA}" stroke="${INK}" stroke-width="${sw(6)}" stroke-linejoin="round"/>
           <path d="M 120,470 l 60,-8 l 4,22 l -60,8 Z" fill="${p.gomlek}" stroke="${INK}" stroke-width="${sw(4)}"/>
           ${[600, 700].map(y => `<circle cx="-16" cy="${y}" r="10" fill="${p.ustA}" stroke="${INK}" stroke-width="${sw(4)}"/>`).join('')}
           <path d="M -8,${derin} L -8,905" stroke="${INK}" stroke-width="${sw(5)}"/>`;
    else ic += `<path d="M -76,212 L -6,${derin} L -6,905 M 76,212 L 6,${derin} L 6,905" fill="none" stroke="${INK}" stroke-width="${sw(5)}"/>
           ${[540, 620, 700, 780].map(y => `<circle cx="-22" cy="${y}" r="9" fill="${p.ustA}" stroke="${INK}" stroke-width="${sw(4)}"/>`).join('')}
           <path d="M -200,610 l 90,0 M 110,610 l 90,0" stroke="${INK}" stroke-width="${sw(5)}" stroke-linecap="round"/>`;
  }
  if (p.ust === 'onluk') {
    ic += `<path d="M -120,330 L 120,330 L 200,905 L -200,905 Z" fill="${p.onluk}" stroke="${INK}" stroke-width="${sw(6)}" stroke-linejoin="round"/>
           <path d="M -110,330 L -70,212 M 110,330 L 70,212" stroke="${p.onlukG}" stroke-width="18"/>
           <rect x="-90" y="560" width="180" height="120" rx="14" fill="${p.onlukG}" stroke="${INK}" stroke-width="${sw(5)}"/>
           <text x="0" y="440" text-anchor="middle" font-family="Inter" font-weight="900" font-size="46" fill="#f6ecd8">${p.onlukYazi || ''}</text>
           <path d="M 40,560 l 0,-40 M 60,560 l 6,-50" stroke="#e8e0d0" stroke-width="10" stroke-linecap="round"/>`;
  }
  if (p.isYelegi) ic += `<path d="M -250,320 L -70,232 L -40,905 L -282,905 Z M 250,320 L 70,232 L 40,905 L 282,905 Z" fill="#e8d23a" stroke="${INK}" stroke-width="${sw(6)}" stroke-linejoin="round"/>
           <rect x="-300" y="560" width="600" height="36" fill="#cfd4da" stroke="${INK}" stroke-width="${sw(5)}"/><rect x="-300" y="720" width="600" height="36" fill="#cfd4da" stroke="${INK}" stroke-width="${sw(5)}"/>`;
  if (p.kapuson) ic += `<path d="M -110,700 L 110,700 L 130,860 L -130,860 Z" fill="${p.ustG}" stroke="${INK}" stroke-width="${sw(5)}"/>`;
  if (p.serit) ic += `<rect x="-300" y="478" width="600" height="44" fill="#cfd4da" stroke="${INK}" stroke-width="${sw(6)}"/><rect x="-300" y="490" width="600" height="6" fill="#fff" opacity="0.8"/>`;
  if (p.ust === 'mont') ic += `<path d="M -300,840 L 300,840" stroke="${p.ustG}" stroke-width="10"/>
           <path d="M -150,620 Q -110,660 -70,640 M 70,700 Q 110,730 150,705" fill="none" stroke="${p.ustG}" stroke-width="6" stroke-linecap="round"/>`;
  s += `<g clip-path="url(#gv${id})">${ic}</g>`;
  s += `<path d="${yol}" fill="none" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round"/>`;
  if (p.ust === 'mont') s += `<path d="M 0,290 L 0,905" stroke="${INK}" stroke-width="${sw(6)}"/><rect x="-9" y="330" width="18" height="40" rx="5" fill="#9aa0a8" stroke="${INK}" stroke-width="${sw(4)}"/>`;
  if (p.aski) for (const sd of [-1, 1]) s += `<path d="M ${sd * 132},226 L ${sd * 186},236 L ${sd * 200},760 L ${sd * 154},760 Z" fill="${p.aski}" stroke="${INK}" stroke-width="${sw(6)}" stroke-linejoin="round"/>
          <rect x="${sd * 177 - 20}" y="560" width="40" height="34" rx="6" fill="#22262c" stroke="${INK}" stroke-width="${sw(5)}"/>`;
  if (p.kapuson) s += `<path d="M -150,200 C -170,120 -110,100 0,110 C 110,100 170,120 150,200 C 100,170 -100,170 -150,200 Z" fill="${p.ustG}" stroke="${INK}" stroke-width="${sw(6)}"/>`;
  if (p.ust === 'mont') s += `<path d="M -104,192 C -112,252 -64,296 0,296 C 64,296 112,252 104,192 C 62,214 -62,214 -104,192 Z" fill="${p.yaka}" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round"/>
        <path d="M -60,212 Q 0,250 60,212" fill="none" stroke="#00000033" stroke-width="6"/>`;
  if (p.kapuson) s += `<path d="M -40,292 L -50,420 M 40,292 L 50,420" stroke="#f4f0e6" stroke-width="9" stroke-linecap="round"/>`;
  if (p.bros) s += `<circle cx="-120" cy="330" r="20" fill="#e8c35a" stroke="${INK}" stroke-width="${sw(5)}"/><circle cx="-120" cy="330" r="8" fill="#c0392b"/>`;
  if (p.logo) s += `<g transform="translate(-92,390) rotate(-3)"><rect x="-62" y="-22" width="124" height="44" rx="10" fill="#fff" stroke="${INK}" stroke-width="${sw(5)}"/>
          <text x="0" y="9" text-anchor="middle" font-family="Inter" font-weight="900" font-size="24" fill="${p.ustG}">${p.logo}</text></g>`;
  return s;
}

function bacaklarOtur(p) {
  let s = '';
  for (const sd of [-1, 1]) {
    s += `<path d="M ${sd * 30},1250 L ${sd * 230},1250 L ${sd * 210},1490 L ${sd * 50},1490 Z" fill="${p.pantolon}" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round"/>
          <path d="M ${sd * 30},1480 L ${sd * 210},1480 Q ${sd * 260},1500 ${sd * 260},1545 L ${sd * 20},1545 Z" fill="${p.ayakkabi}" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round"/>
          <path d="M ${sd * 20},1545 L ${sd * 260},1545 L ${sd * 260},1566 L ${sd * 20},1566 Z" fill="#e9e6df" stroke="${INK}" stroke-width="${sw(6)}"/>`;
  }
  return s;
}
function dizler(p, o = 0) {
  let s = '';
  for (const sd of [-1, 1]) s += `<path d="M ${sd * 20},${1180 - o} C ${sd * 20},${1120 - o} ${sd * 250},${1110 - o} ${sd * 250},${1190 - o} L ${sd * 236},${1290 - o} L ${sd * 30},${1290 - o} Z" fill="${p.pantolon}" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round"/>
      <path d="M ${sd * 150},${1150 - o} Q ${sd * 190},${1160 - o} ${sd * 210},${1200 - o}" fill="none" stroke="${p.pantolonG}" stroke-width="14" stroke-linecap="round"/>`;
  return s;
}
function bacaklar(p, adim = 0) {
  let s = '';
  for (const sd of [-1, 1]) {
    const aci = 0;
    const kalk = Math.max(0, Math.sin(adim * Math.PI * 2) * sd) * 46;
    s += `<g transform="translate(0,${-kalk}) rotate(${aci.toFixed(2)} ${sd * 110} 880)">`;
    s += `<path d="M ${sd * 20},880 L ${sd * 205},880 L ${sd * 190},1490 L ${sd * 40},1490 Z" fill="${p.pantolon}" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round"/>
          <path d="M ${sd * 150},920 L ${sd * 140},1480" stroke="${p.pantolonG}" stroke-width="18" opacity="0.8"/>
          <path d="M ${sd * 30},1480 L ${sd * 200},1480 Q ${sd * 250},1500 ${sd * 250},1545 L ${sd * 20},1545 Z" fill="${p.ayakkabi}" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round"/>
          <path d="M ${sd * 20},1545 L ${sd * 250},1545 L ${sd * 250},1566 L ${sd * 20},1566 Z" fill="#e9e6df" stroke="${INK}" stroke-width="${sw(6)}"/>`;
    s += '</g>';
  }
  return s;
}

// ---------- ARKADAN GÖRÜNÜŞ ----------
function arkaKafa(p) {
  const yol = 'M -150,-60 C -156,-172 -92,-212 0,-212 C 92,-212 156,-172 150,-60 L 146,40 C 140,122 80,172 0,178 C -80,172 -140,122 -146,40 Z';
  let s = '';
  for (const sd of [-1, 1]) s += `<ellipse cx="${sd * 152}" cy="-4" rx="26" ry="42" fill="${p.ten}" stroke="${INK}" stroke-width="${sw(7)}"/>`;
  s += `<path d="${yol}" fill="${p.ten}" stroke="${INK}" stroke-width="${sw(7)}"/>`;
  if (p.sac === 'kivircik') {
    const c = [];
    for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; c.push([Math.cos(a) * 128, -40 + Math.sin(a) * 150, 54]); }
    c.push([0, -60, 120], [0, 40, 110]);
    s += c.map(([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${p.sacRenk}" stroke="${INK}" stroke-width="${sw(13)}"/>`).join('');
    s += c.map(([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r - 6.5 * L}" fill="${p.sacRenk}"/>`).join('');
    const k = [[-80, -150], [-10, -170], [60, -140], [-100, -60], [0, -80], [90, -50], [-60, 20], [40, 30], [-20, 90], [70, 100], [-90, 110]];
    s += k.map(([x, y], i) => `<path d="M ${x - 16},${y + 6} q 8,-18 22,-8 q 10,8 -2,16" fill="none" stroke="${i % 2 ? p.sacAcik : p.sacKoyu}" stroke-width="6" stroke-linecap="round"/>`).join('');
  } else if (p.sac === 'kel') {
    s += `<path d="M -146,40 C -136,112 -80,160 0,166 C 80,160 136,112 146,40 C 110,104 60,124 0,124 C -60,124 -110,104 -146,40 Z" fill="${p.sacRenk}" stroke="${INK}" stroke-width="${sw(6)}"/>`;
  } else if (p.sac === 'uzun') {
    s += sacUzunArka(p) + `<path d="${yol}" fill="${p.sacRenk}" stroke="${INK}" stroke-width="${sw(7)}"/>`;
  } else if (p.sac === 'perma') {
    s += `<path d="${yol}" fill="${p.sacRenk}" stroke="${INK}" stroke-width="${sw(7)}"/>` + sacPerma(p);
  } else {
    s += `<path d="${yol}" fill="${p.sacRenk}" stroke="${INK}" stroke-width="${sw(7)}"/>`;
    if (p.sac === 'topuz') s += sacTopuzArka(p);
    if (p.sac === 'atkuyrugu') s += `<g transform="scale(-1,1)">${sacAtArka(p)}</g>`;
  }
  if (p.kasket) s += kasket(p).replace(/<path d="M -172,-128[^>]*>/, '');
  return s;
}

function arkaGovde(p, d) {
  const yol = 'M -72,212 C -150,222 -238,248 -262,330 L -282,905 L 282,905 L 262,330 C 238,248 150,222 72,212 Z';
  let s = `<path d="${yol}" fill="${p.ustRenk}" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round"/>`;
  s += `<path d="M -120,240 C -170,400 -190,700 -150,900" fill="none" stroke="${p.ustG}" stroke-width="40" opacity="0.6"/>`;
  if (p.serit) s += `<rect x="-276" y="478" width="552" height="44" fill="#cfd4da" stroke="${INK}" stroke-width="${sw(6)}"/>`;
  if (p.ust === 'mont') s += `<path d="M -100,200 Q 0,250 100,200 L 96,250 Q 0,290 -96,250 Z" fill="${p.yaka}" stroke="${INK}" stroke-width="${sw(6)}"/>`;
  if (p.aski) {
    // sırtta teslimat çantası
    s += `<rect x="-210" y="250" width="420" height="440" rx="34" fill="${p.aski}" stroke="${INK}" stroke-width="${sw(8)}"/>
          <rect x="-210" y="250" width="420" height="80" rx="30" fill="#17575b" stroke="${INK}" stroke-width="${sw(6)}"/>
          <rect x="-140" y="430" width="280" height="90" rx="14" fill="#fff" stroke="${INK}" stroke-width="${sw(6)}"/>
          <text x="0" y="492" text-anchor="middle" font-family="Inter" font-weight="900" font-size="52" fill="#c45a1c">KAPINDA</text>
          <rect x="150" y="260" width="50" height="420" fill="#145055" opacity="0.6"/>`;
  }
  if (p.ust === 'onluk') s += `<path d="M -60,520 l -40,40 M 60,520 l 40,40 M -60,520 L 60,520" stroke="${p.onlukG}" stroke-width="16" stroke-linecap="round"/>`;
  if (p.ust === 'hirka') s += `<path d="M -200,840 L 200,840" stroke="${p.ustG}" stroke-width="22"/>`;
  return s;
}

function arkaCiz(p, d) {
  let s = '<g>';
  if (d.bacak) s += bacaklar(p, d.adim || 0);
  s += `<g transform="translate(0,${-(d.nefes || 0) * 4})">`;
  const kolA = d.kollar === 'elsalla' || d.kollar === 'havada';
  if (d.kollar) {
    // arkadan kollar: yanda ya da sallama (aynalanmış)
    const dd = { ...d, kollar: d.kollar === 'telefon' ? 'yanda' : d.kollar };
    const k = kollar(p, dd);
    if (kolA) s += `<g transform="scale(-1,1)">${k}</g>`;
    s += boyun(p) + arkaGovde(p, d);
    if (!kolA) s += k.replace(/<ellipse[^>]*rx="44" ry="42"[^>]*>/g, m => m.replace(p.ten, p.ten));
  } else s += boyun(p) + arkaGovde(p, d);
  s += `<g transform="rotate(${d.kafaAci || 0} 0 180)">${arkaKafa(p)}</g>`;
  s += '</g></g>';
  return s;
}

// ---------- KOLLAR ----------
function kolNoktalari(poz, sd, d) {
  const S = [sd * 238, 330];
  const sal = d.sallama || 0;
  switch (poz) {
    case 'telefon': return [S, [sd * 262, 610], [sd * 64, 590]];
    case 'havada': return [S, [sd * 330, 110 + sal * 20], [sd * (290 + sal * 20), -150 + sal * 30]];
    case 'elsalla': return sd > 0 ? [S, [350, 170], [330 + sal * 50, -70]] : [S, [sd * 282, 570], [sd * 268, 800]];
    case 'uzan': return sd > 0 ? [S, [340, 430], [330, 170 + sal * 10]] : [S, [sd * 282, 570], [sd * 268, 800]];
    case 'cay': case 'tut': return sd > 0 ? [S, [282, 600], [120, 560]] : [S, [sd * 282, 570], [sd * 268, 800]];
    case 'anlat': return sd > 0 ? [S, [336, 580], [214 + sal * 26, 440 + sal * 18]] : [S, [sd * 282, 570], [sd * 268, 800]];
    case 'ikianlat': return [S, [sd * 336, 580], [sd * (190 + sal * sd * 24), 450 + sal * 14]];
    case 'bel': return [S, [sd * 352, 560], [sd * 222, 770]];
    case 'kollu': return [S, [sd * 292, 600], [-sd * 130, 560 + sd * 14]];
    case 'durbun': return [S, [sd * 300, 300], [sd * 70, 30]];
    case 'tablet': return [S, [sd * 270, 620], [sd * 120, 600]];
    case 'bavul': return sd > 0 ? [S, [282, 570], [268, 800]] : [S, [sd * 282, 570], [sd * 268, 800]];
    case 'diz': return [S, [sd * 290, 600], [sd * 170, 820]];
    default: return [S, [sd * 282, 570], [sd * 268, 800]];
  }
}

function el(p, x, y, acik, r = 1) {
  if (acik) return `<g transform="translate(${x},${y}) scale(${r})">
      <ellipse cx="0" cy="0" rx="48" ry="56" fill="${p.ten}" stroke="${INK}" stroke-width="${sw(7)}"/>
      <path d="M -26,-44 L -26,-74 M -6,-50 L -6,-84 M 14,-50 L 14,-80 M 32,-40 L 34,-66" stroke="${INK}" stroke-width="${26 + 2 * 7 * L}" stroke-linecap="round"/>
      <path d="M -26,-44 L -26,-74 M -6,-50 L -6,-84 M 14,-50 L 14,-80 M 32,-40 L 34,-66" stroke="${p.ten}" stroke-width="26" stroke-linecap="round"/>
      <ellipse cx="0" cy="0" rx="41" ry="50" fill="${p.ten}"/>
      <path d="M -40,0 Q -66,-10 -70,-34" stroke="${INK}" stroke-width="${28 + 2 * 7 * L}" stroke-linecap="round" fill="none"/>
      <path d="M -40,0 Q -66,-10 -70,-34" stroke="${p.ten}" stroke-width="28" stroke-linecap="round" fill="none"/>
    </g>`;
  return `<ellipse cx="${x}" cy="${y}" rx="44" ry="42" fill="${p.ten}" stroke="${INK}" stroke-width="${sw(7)}"/>`;
}

function kollar(p, d) {
  const poz = d.kollar;
  let s = '';
  for (const sd of [-1, 1]) {
    const [S, E, H] = kolNoktalari(poz, sd, d);
    const yol = `M ${S[0]},${S[1]} L ${E[0]},${E[1]} L ${H[0]},${H[1]}`;
    s += `<path d="${yol}" fill="none" stroke="${INK}" stroke-width="${102 + 2 * 7 * L}" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<path d="${yol}" fill="none" stroke="${sd > 0 ? (p.kolG || p.ustG) : (p.kolRenk || p.ustRenk)}" stroke-width="102" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (p.ust === 'yelek' || p.ust === 'takim') s += `<path d="M ${(E[0] + (H[0] - E[0]) * 0.86).toFixed(0)},${(E[1] + (H[1] - E[1]) * 0.86).toFixed(0)} L ${H[0]},${H[1]}" fill="none" stroke="${p.gomlek}" stroke-width="96" stroke-linecap="butt"/>`;
  }
  if (poz === 'kollu') { // kollar bağlı: önkolları üstte yeniden çiz
    for (const sd of [-1, 1]) { const [, E, H] = kolNoktalari(poz, sd, d); const y = `M ${E[0]},${E[1]} L ${H[0]},${H[1]}`;
      s += `<path d="${y}" fill="none" stroke="${INK}" stroke-width="${102 + 14 * L}" stroke-linecap="round"/><path d="${y}" fill="none" stroke="${sd > 0 ? (p.kolG || p.ustG) : (p.kolRenk || p.ustRenk)}" stroke-width="102" stroke-linecap="round"/>`; }
    return s;
  }
  const acik = ['havada', 'elsalla', 'uzan', 'anlat', 'ikianlat'];
  for (const sd of [-1, 1]) {
    const [, , H] = kolNoktalari(poz, sd, d);
    if (poz === 'telefon' || poz === 'tablet' || poz === 'durbun') continue;
    const elAcik = acik.includes(poz) && !(poz !== 'havada' && poz !== 'ikianlat' && sd < 0);
    if (poz === 'bavul' && sd > 0) s += `<g transform="translate(300,800)"><rect x="-30" y="-24" width="60" height="44" rx="14" fill="none" stroke="${INK}" stroke-width="14"/><rect x="-110" y="12" width="230" height="330" rx="26" fill="#7a2f3a" stroke="${INK}" stroke-width="${sw(7)}"/><path d="M -60,30 L -60,330 M 70,30 L 70,330" stroke="#5a1f28" stroke-width="12"/><circle cx="-70" cy="352" r="18" fill="#222" stroke="${INK}" stroke-width="5"/><circle cx="80" cy="352" r="18" fill="#222" stroke="${INK}" stroke-width="5"/></g>`;
    s += el(p, H[0], H[1], elAcik, poz === 'uzan' && sd > 0 ? 1.5 : 1);
  }
  if (poz === 'tut') {
    const e = d.esya || 'cay';
    if (e === 'anahtar') s += `<g transform="translate(110,470)"><circle cx="0" cy="0" r="30" fill="none" stroke="#c9a640" stroke-width="10"/><path d="M 10,26 L 22,110 M 22,80 l 18,0 M 22,100 l 14,0" stroke="#d8b44a" stroke-width="14" stroke-linecap="round"/><path d="M -10,26 L -30,90" stroke="#a8a8b0" stroke-width="12" stroke-linecap="round"/></g>`;
    if (e === 'defter') s += `<g transform="translate(130,520) rotate(-8)"><rect x="-90" y="-120" width="180" height="230" rx="10" fill="#6a3a24" stroke="${INK}" stroke-width="${sw(7)}"/><rect x="-60" y="-80" width="120" height="50" rx="6" fill="#f2e6c8" stroke="${INK}" stroke-width="${sw(4)}"/><text x="0" y="-46" text-anchor="middle" font-family="Inter" font-weight="900" font-size="26" fill="#6a3a24">VERESİYE</text></g>`;
    if (e === 'kart') s += `<g transform="translate(120,500) rotate(-10)"><rect x="-70" y="-44" width="140" height="84" rx="6" fill="#111114" stroke="#c9a640" stroke-width="6"/><text x="0" y="8" text-anchor="middle" font-family="Inter" font-weight="900" font-size="30" fill="#d8b44a">TUNÇ</text></g>`;
    if (e === 'tepsi') s += `<g transform="translate(100,520)"><ellipse cx="0" cy="0" rx="150" ry="34" fill="#c8ccd2" stroke="${INK}" stroke-width="${sw(6)}"/>${[-80, 0, 80].map(x => `<rect x="${x - 26}" y="-62" width="52" height="56" rx="10" fill="#f6f2ea" stroke="${INK}" stroke-width="${sw(5)}"/><rect x="${x - 20}" y="-56" width="40" height="12" fill="#6a3a20"/>`).join('')}</g>`;
    if (e === 'simit') s += `<g transform="translate(100,520)"><ellipse cx="0" cy="0" rx="160" ry="36" fill="#7a5230" stroke="${INK}" stroke-width="${sw(6)}"/>${[[-90, -24], [-10, -30], [70, -24], [-50, -56], [30, -58]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="46" ry="22" fill="#c8823e" stroke="${INK}" stroke-width="${sw(5)}"/><ellipse cx="${x}" cy="${y}" rx="18" ry="8" fill="#7a5230"/><circle cx="${x - 20}" cy="${y - 8}" r="3" fill="#f6ecd0"/><circle cx="${x + 14}" cy="${y - 10}" r="3" fill="#f6ecd0"/>`).join('')}</g>`;
    if (e === 'tabela') s += `<g transform="translate(60,480) rotate(-4)"><rect x="-190" y="-130" width="380" height="250" fill="#fdf8e8" stroke="${INK}" stroke-width="${sw(7)}"/><text x="0" y="-30" text-anchor="middle" font-family="Inter" font-weight="900" font-size="72" fill="#c0392b">BEDAVA</text><text x="0" y="70" text-anchor="middle" font-family="Inter" font-weight="900" font-size="90" fill="#1b1410">ÇAY!</text></g>`;
    if (e === 'cay') s += `<g transform="translate(120,500)"><path d="M -26,-50 L 26,-50 L 18,40 L -18,40 Z" fill="#c76a2c" fill-opacity="0.85" stroke="${INK}" stroke-width="${sw(5)}"/><path d="M -24,-36 L 24,-36" stroke="#fff" stroke-width="5" opacity="0.6"/></g>`;
    s += el(p, 120, 560, false);
  }
  if (poz === 'durbun') {
    for (const sd of [-1, 1]) s += `<ellipse cx="${sd * 96}" cy="40" rx="46" ry="44" fill="${p.ten}" stroke="${INK}" stroke-width="${sw(7)}"/>`;
    s += `<g stroke="${INK}" stroke-width="${sw(7)}"><rect x="-128" y="-74" width="100" height="120" rx="22" fill="#2a2a32"/><rect x="28" y="-74" width="100" height="120" rx="22" fill="#2a2a32"/><rect x="-30" y="-40" width="60" height="44" fill="#3a3a44"/>
          <ellipse cx="-78" cy="-74" rx="44" ry="14" fill="#5a7aa8"/><ellipse cx="78" cy="-74" rx="44" ry="14" fill="#5a7aa8"/></g>`;
  }
  if (poz === 'tablet') {
    for (const sd of [-1, 1]) s += `<ellipse cx="${sd * 130}" cy="600" rx="44" ry="40" fill="${p.ten}" stroke="${INK}" stroke-width="${sw(7)}"/>`;
    s += `<g transform="translate(0,560) rotate(-4)"><rect x="-150" y="-108" width="300" height="210" rx="20" fill="#2a2d34" stroke="${INK}" stroke-width="${sw(7)}"/><rect x="-136" y="-94" width="272" height="182" rx="10" fill="#cfe6ff"/>
            <rect x="-120" y="-78" width="150" height="16" rx="6" fill="#6a8ab8"/><rect x="-120" y="-50" width="230" height="10" rx="4" fill="#9ab4d6"/><rect x="-120" y="-30" width="190" height="10" rx="4" fill="#9ab4d6"/><path d="M -110,60 L -50,20 L 0,40 L 90,-20" fill="none" stroke="#e8732a" stroke-width="10" stroke-linecap="round"/></g>`;
    for (const sd of [-1, 1]) s += `<path d="M ${sd * 150},585 Q ${sd * 120},540 ${sd * 100},548" fill="none" stroke="${INK}" stroke-width="${27 + 13 * L}" stroke-linecap="round"/><path d="M ${sd * 150},585 Q ${sd * 120},540 ${sd * 100},548" fill="none" stroke="${p.ten}" stroke-width="27" stroke-linecap="round"/>`;
  }
  if (poz === 'cay') s += `<g transform="translate(120,500)"><path d="M -26,-50 L 26,-50 L 18,40 L -18,40 Z" fill="#c76a2c" fill-opacity="0.85" stroke="${INK}" stroke-width="${sw(5)}"/><path d="M -24,-36 L 24,-36" stroke="#fff" stroke-width="5" opacity="0.6"/></g>${el(p, 120, 560, false)}`;
  if (poz === 'telefon') {
    for (const sd of [-1, 1]) s += `<ellipse cx="${sd * 46}" cy="600" rx="44" ry="40" fill="${p.ten}" stroke="${INK}" stroke-width="${sw(7)}"/>`;
    s += `<g transform="translate(0,560) rotate(-8)"><rect x="-56" y="-100" width="112" height="196" rx="18" fill="#15171c" stroke="${INK}" stroke-width="${sw(7)}"/>
            <rect x="-48" y="-90" width="96" height="176" rx="12" fill="${d.telefonParlak === false ? '#2a3140' : '#bfe4ff'}"/></g>`;
    for (const sd of [-1, 1]) s += `<path d="M ${sd * 70},585 Q ${sd * 40},548 ${sd * 22},556" fill="none" stroke="${INK}" stroke-width="${27 + 2 * 6.5 * L}" stroke-linecap="round"/>
          <path d="M ${sd * 70},585 Q ${sd * 40},548 ${sd * 22},556" fill="none" stroke="${p.ten}" stroke-width="27" stroke-linecap="round"/>`;
  }
  return s;
}

function ciz(ad, durum = {}) {
  const p = typeof ad === 'string' ? PRESET[ad] : ad;
  const d = { ifade: 'notr', agiz: 'kapali', kollar: 'yanda', bacak: true, id: (ad.toString() + Math.random()).replace(/\W/g, '').slice(0, 10), lw: 1, ...durum };
  L = d.lw;
  const nefes = d.nefes || 0;
  let s = '<g>';
  if (d.arka) { const r = arkaCiz(p, d); L = 1; return r; }
  if (d.otur) {
    s += bacaklarOtur(p) + `<g transform="translate(0,330)">`;
    if (p.sac === 'uzun') s += sacUzunArka(p);
    s += boyun(p) + govde(p, d) + `<g transform="rotate(${d.kafaAci || 0} 0 180)">${kafa(p, d)}</g>`;
    s += dizler(p, 330) + kollar(p, { ...d, kollar: d.kollar === 'yanda' ? 'diz' : d.kollar });
    s += '</g></g>'; L = 1; return s;
  }
  if (d.bacak) s += bacaklar(p, d.adim || 0);
  const kollarArkada = d.kollar === 'havada' || d.kollar === 'elsalla';
  s += `<g transform="translate(0,${-nefes * 4}) scale(1,${1 + nefes * 0.004})">`;
  if (kollarArkada && d.kollar) s += kollar(p, d);
  if (p.sac === 'uzun') s += `<g transform="rotate(${d.kafaAci || 0} 0 180) translate(0,${-nefes * 3})">${sacUzunArka(p)}</g>`;
  s += boyun(p) + govde(p, d);
  s += `<g transform="rotate(${d.kafaAci || 0} 0 180) translate(0,${-nefes * 3})">${kafa(p, d)}</g>`;
  if (!kollarArkada && d.kollar) s += kollar(p, d);
  s += '</g></g>';
  L = 1;
  return s;
}

module.exports = { ciz, PRESET, INK };
