// Kaan — kurye, dizinin ana karakteri.
// Yerel koordinat: kafa merkezi (0,0), kafa genişliği ~300 birim, ayak tabanı y≈1560.
// kaan({ifade, agiz, kollar, id}) -> SVG <g> metni

const INK = '#1b1410';
const TEN = '#e7b087', TEN_G = '#cf9469', TEN_K = '#e08f7a';
const SAC = '#3a2416', SAC_A = '#5b3a24';
const MONT = '#e8732a', MONT_G = '#c45a1c', MONT_A = '#f39150';
const YAKA = '#2a2e35', SERIT = '#cfd4da', ASKI = '#1d6b70';
const KOT = '#2d3a57', KOT_G = '#222c44';

function sacDaireleri() {
  const c = [];
  const N = 11;
  for (let i = 0; i <= N; i++) {
    const a = Math.PI + (i / N) * Math.PI;
    const r = 56 + ((i * 37) % 13);
    c.push([Math.cos(a) * 150, -112 + Math.sin(a) * 112, r]);
  }
  // ön perçem (alına düşen bukleler)
  [[-105, -138, 34], [-60, -150, 36], [-12, -146, 34], [36, -152, 36], [84, -142, 34], [120, -120, 30]]
    .forEach(p => c.push(p));
  return c;
}

function gozler(ifade) {
  let rx = 36, ry = 25, pr = 13, kasY = -78, kasEgim = 0, kasKavis = -8, kapak = true;
  if (ifade === 'saskin') { ry = 33; rx = 38; pr = 10; kasY = -104; kasKavis = -18; kapak = false; }
  if (ifade === 'korkmus') { ry = 30; pr = 9; kasY = -96; kasEgim = 14; kasKavis = -4; kapak = false; }
  if (ifade === 'mutlu') { ry = 20; kasY = -86; kasKavis = -14; }
  if (ifade === 'uzgun') { ry = 22; kasY = -86; kasEgim = 12; }
  let s = '';
  for (const side of [-1, 1]) {
    const x = side * 66, y = -24;
    s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" stroke="${INK}" stroke-width="6"/>`;
    s += `<circle cx="${x + side * 2}" cy="${y + 2}" r="${pr}" fill="${INK}"/>`;
    s += `<circle cx="${x + side * 2 - 4}" cy="${y - 3}" r="${pr * 0.3}" fill="#fff"/>`;
    if (kapak) s += `<path d="M ${x - rx - 4},${y - 4} Q ${x},${y - ry - 12} ${x + rx + 4},${y - 4}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`;
    // alt göz çizgisi (yorgunluk)
    s += `<path d="M ${x - rx * 0.6},${y + ry + 10} Q ${x},${y + ry + 16} ${x + rx * 0.6},${y + ry + 9}" fill="none" stroke="${TEN_G}" stroke-width="4" stroke-linecap="round"/>`;
    // kaş: iç uç kasEgim kadar yukarı
    const ic = x - side * 40, dis = x + side * 44;
    s += `<path d="M ${ic},${kasY - kasEgim} Q ${x},${kasY + kasKavis - kasEgim / 2} ${dis},${kasY + 4}" fill="none" stroke="${SAC}" stroke-width="15" stroke-linecap="round"/>`;
  }
  return s;
}

function agizCiz(agiz) {
  switch (agiz) {
    case 'o':
      return `<ellipse cx="4" cy="104" rx="20" ry="27" fill="#5c1d1d" stroke="${INK}" stroke-width="6"/>
              <ellipse cx="4" cy="118" rx="12" ry="7" fill="#c9575a"/>`;
    case 'acik':
      return `<path d="M -34,92 Q 4,86 40,90 Q 30,130 2,132 Q -26,130 -34,92 Z" fill="#5c1d1d" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
              <path d="M -26,93 Q 4,89 32,91 L 30,100 Q 4,97 -24,101 Z" fill="#fff"/>`;
    case 'gulumseme':
      return `<path d="M -38,90 Q 2,122 42,88" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;
    default: // kapali
      return `<path d="M -32,98 Q 4,103 38,95" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;
  }
}

function kafa(o) {
  const id = o.id;
  const kafaYolu = 'M -150,-60 C -156,-172 -92,-212 0,-212 C 92,-212 156,-172 150,-60 L 146,40 C 140,122 80,172 0,178 C -80,172 -140,122 -146,40 Z';
  const daireler = sacDaireleri();
  let s = '';
  // kulaklar
  for (const sd of [-1, 1]) {
    s += `<ellipse cx="${sd * 150}" cy="-4" rx="26" ry="42" fill="${TEN}" stroke="${INK}" stroke-width="7"/>`;
    s += `<path d="M ${sd * 152},-24 Q ${sd * 164},-4 ${sd * 150},18" fill="none" stroke="${TEN_G}" stroke-width="6" stroke-linecap="round"/>`;
  }
  s += `<clipPath id="kafa${id}"><path d="${kafaYolu}"/></clipPath>`;
  s += `<path d="${kafaYolu}" fill="${TEN}"/>`;
  // gölge (sağ yanak) + saç altı gölgesi
  s += `<g clip-path="url(#kafa${id})">
          <path d="M 96,-200 C 150,-120 150,60 70,190 L 200,190 L 200,-200 Z" fill="${TEN_G}" opacity="0.75"/>
          <ellipse cx="0" cy="-150" rx="170" ry="60" fill="${TEN_G}" opacity="0.6"/>
        </g>`;
  s += `<path d="${kafaYolu}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
  // yanak kızarıklığı + ben
  s += `<ellipse cx="-92" cy="42" rx="26" ry="12" fill="${TEN_K}" opacity="0.5"/>
        <ellipse cx="96" cy="42" rx="24" ry="11" fill="${TEN_K}" opacity="0.45"/>
        <circle cx="88" cy="70" r="5" fill="#6b3b22"/>`;
  // saç: önce konturlu daireler, sonra konturları kapatan dolgu
  s += `<g>${daireler.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${SAC}" stroke="${INK}" stroke-width="13"/>`).join('')}</g>`;
  s += `<ellipse cx="0" cy="-150" rx="150" ry="62" fill="${SAC}"/>`;
  s += `<g>${daireler.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r - 6.5}" fill="${SAC}"/>`).join('')}</g>`;
  // bukle dokusu
  const kivrim = [[-120, -190], [-70, -228], [-10, -240], [55, -232], [110, -200], [-130, -110], [135, -105], [-40, -185], [30, -190], [-90, -160], [80, -168]];
  s += kivrim.map(([x, y], i) => `<path d="M ${x - 16},${y + 6} q 8,-18 22,-8 q 10,8 -2,16" fill="none" stroke="${i % 2 ? SAC_A : '#2a180d'}" stroke-width="6" stroke-linecap="round"/>`).join('');
  // yüz
  s += gozler(o.ifade);
  // burun
  s += `<path d="M 6,-6 C 2,22 -4,40 -14,56 Q 0,68 22,58" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M -8,60 q 4,4 10,2" fill="none" stroke="${TEN_G}" stroke-width="5" stroke-linecap="round"/>`;
  s += agizCiz(o.agiz);
  // çene altı ince sakal noktaları
  const nokta = [];
  for (let i = 0; i < 26; i++) {
    const a = Math.PI * (0.18 + 0.64 * ((i * 0.6180339) % 1));
    const rr = 150 + ((i * 53) % 22);
    nokta.push(`<circle cx="${(Math.cos(a) * rr * 0.85).toFixed(1)}" cy="${(Math.sin(a) * rr * 0.98 - 10).toFixed(1)}" r="2.6" fill="#7a4a30" opacity="0.7"/>`);
  }
  s += nokta.join('');
  return s;
}

function boyun() {
  return `<path d="M -58,120 L -62,232 Q 0,262 62,232 L 58,120 Z" fill="${TEN}" stroke="${INK}" stroke-width="7"/>
          <path d="M -58,150 Q 0,205 58,150 L 60,200 Q 0,240 -60,200 Z" fill="${TEN_G}"/>`;
}

function govde(o) {
  const id = o.id;
  const govdeYolu = 'M -72,212 C -150,222 -238,248 -262,330 L -282,905 L 282,905 L 262,330 C 238,248 150,222 72,212 Z';
  let s = `<clipPath id="govde${id}"><path d="${govdeYolu}"/></clipPath>`;
  s += `<path d="${govdeYolu}" fill="${MONT}"/>`;
  s += `<g clip-path="url(#govde${id})">
          <path d="M 120,200 C 170,400 190,700 150,920 L 320,920 L 320,200 Z" fill="${MONT_G}" opacity="0.8"/>
          <path d="M -230,300 C -215,420 -210,600 -220,900" fill="none" stroke="${MONT_A}" stroke-width="16" opacity="0.6"/>
          <rect x="-300" y="478" width="600" height="44" fill="${SERIT}" stroke="${INK}" stroke-width="6"/>
          <rect x="-300" y="490" width="600" height="6" fill="#fff" opacity="0.8"/>
          <path d="M -300,840 L 300,840" stroke="${MONT_G}" stroke-width="10"/>
          <path d="M -150,620 Q -110,660 -70,640" fill="none" stroke="${MONT_G}" stroke-width="6" stroke-linecap="round"/>
          <path d="M 70,700 Q 110,730 150,705" fill="none" stroke="${MONT_G}" stroke-width="6" stroke-linecap="round"/>
        </g>`;
  s += `<path d="${govdeYolu}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
  // fermuar
  s += `<path d="M 0,290 L 0,905" stroke="${INK}" stroke-width="6"/>
        <rect x="-9" y="330" width="18" height="40" rx="5" fill="#9aa0a8" stroke="${INK}" stroke-width="4"/>`;
  // çanta askıları
  for (const sd of [-1, 1]) {
    s += `<path d="M ${sd * 132},226 L ${sd * 186},236 L ${sd * 200},760 L ${sd * 154},760 Z" fill="${ASKI}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
          <rect x="${sd * 177 - 20}" y="560" width="40" height="34" rx="6" fill="#22262c" stroke="${INK}" stroke-width="5"/>`;
  }
  // yaka
  s += `<path d="M -104,192 C -112,252 -64,296 0,296 C 64,296 112,252 104,192 C 62,214 -62,214 -104,192 Z" fill="${YAKA}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
        <path d="M -60,212 Q 0,250 60,212" fill="none" stroke="#454b55" stroke-width="6"/>`;
  // göğüs logosu
  s += `<g transform="translate(-92,390) rotate(-3)">
          <rect x="-62" y="-22" width="124" height="44" rx="10" fill="#fff" stroke="${INK}" stroke-width="5"/>
          <text x="0" y="9" text-anchor="middle" font-family="Inter" font-weight="900" font-size="24" fill="${MONT_G}">KAPINDA</text>
        </g>`;
  return s;
}

function bacaklar() {
  let s = '';
  for (const sd of [-1, 1]) {
    const x1 = sd * 20, x2 = sd * 205;
    s += `<path d="M ${x1},880 L ${x2},880 L ${sd * 190},1490 L ${sd * 40},1490 Z" fill="${KOT}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
          <path d="M ${sd * 150},920 L ${sd * 140},1480" stroke="${KOT_G}" stroke-width="18" opacity="0.8"/>
          <path d="M ${sd * 70},1100 q ${sd * 30},14 ${sd * 60},0" fill="none" stroke="${KOT_G}" stroke-width="5"/>`;
    // ayakkabı
    s += `<path d="M ${sd * 30},1480 L ${sd * 200},1480 Q ${sd * 250},1500 ${sd * 250},1545 L ${sd * 20},1545 Z" fill="#2b2b2e" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
          <path d="M ${sd * 20},1545 L ${sd * 250},1545 L ${sd * 250},1566 L ${sd * 20},1566 Z" fill="#e9e6df" stroke="${INK}" stroke-width="6"/>`;
  }
  return s;
}

function kolYolu(sd, poz) {
  if (poz === 'telefon') return `M ${sd * 236},330 Q ${sd * 280},470 ${sd * 250},610 Q ${sd * 170},640 ${sd * 64},590`;
  return `M ${sd * 240},330 Q ${sd * 285},560 ${sd * 268},800`; // yanda
}

function kollar(poz, telefonParlak) {
  let s = '';
  for (const sd of [-1, 1]) {
    const d = kolYolu(sd, poz);
    s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="116" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<path d="${d}" fill="none" stroke="${sd > 0 ? MONT_G : MONT}" stroke-width="102" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  if (poz === 'telefon') {
    // manşetler
    for (const sd of [-1, 1]) s += `<path d="M ${sd * 92},552 L ${sd * 104},628" stroke="${YAKA}" stroke-width="26" stroke-linecap="round"/>`;
    // eller
    for (const sd of [-1, 1]) s += `<ellipse cx="${sd * 46}" cy="600" rx="44" ry="40" fill="${TEN}" stroke="${INK}" stroke-width="7"/>`;
    // telefon
    s += `<g transform="translate(0,560) rotate(-8)">
            <rect x="-56" y="-100" width="112" height="196" rx="18" fill="#15171c" stroke="${INK}" stroke-width="7"/>
            <rect x="-48" y="-90" width="96" height="176" rx="12" fill="${telefonParlak ? '#bfe4ff' : '#2a3140'}"/>
          </g>`;
    // başparmaklar
    for (const sd of [-1, 1]) s += `<path d="M ${sd * 70},585 Q ${sd * 40},548 ${sd * 22},556" fill="none" stroke="${INK}" stroke-width="40" stroke-linecap="round"/>
                                   <path d="M ${sd * 70},585 Q ${sd * 40},548 ${sd * 22},556" fill="none" stroke="${TEN}" stroke-width="27" stroke-linecap="round"/>`;
  } else {
    for (const sd of [-1, 1]) s += `<ellipse cx="${sd * 268}" cy="840" rx="40" ry="46" fill="${TEN}" stroke="${INK}" stroke-width="7"/>`;
  }
  return s;
}

function kaan(o = {}) {
  o = { ifade: 'notr', agiz: 'kapali', kollar: 'yanda', bacak: true, telefonParlak: true, id: Math.random().toString(36).slice(2, 8), ...o };
  let s = '<g>';
  if (o.bacak) s += bacaklar();
  s += boyun();
  s += govde(o);
  s += kafa(o);
  if (o.kollar) s += kollar(o.kollar, o.telefonParlak);
  return s + '</g>';
}

module.exports = { kaan, renk: { INK, TEN, MONT, ASKI, SAC } };
