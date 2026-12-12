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
    if (kapali > 0.5) {
      s += `<path d="M ${x - rx},${y + 2} Q ${x},${y + (ifade === 'mutlu' ? -14 : 12)} ${x + rx},${y + 2}" fill="none" stroke="${INK}" stroke-width="${sw(7)}" stroke-linecap="round"/>`;
    } else {
      s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" stroke="${INK}" stroke-width="${sw(6)}"/>`;
      s += `<circle cx="${x + side * 2}" cy="${y + 2}" r="${pr}" fill="${INK}"/>`;
      s += `<circle cx="${x + side * 2 - 4}" cy="${y - 3}" r="${pr * 0.3}" fill="#fff"/>`;
      if (kapak) s += `<path d="M ${x - rx - 4},${y - 4} Q ${x},${y - ry - 12} ${x + rx + 4},${y - 4}" fill="none" stroke="${INK}" stroke-width="${sw(8)}" stroke-linecap="round"/>`;
    }
    if (p.gozAlti) s += `<path d="M ${x - rx * 0.6},${y + ry + 10} Q ${x},${y + ry + 16} ${x + rx * 0.6},${y + ry + 9}" fill="none" stroke="${p.tenG}" stroke-width="4" stroke-linecap="round"/>`;
    if (p.kirisik) s += `<path d="M ${x + side * (rx + 8)},${y - 6} l ${side * 16},-8 M ${x + side * (rx + 8)},${y + 6} l ${side * 18},4 M ${x - 20},${y + ry + 14} q 20,8 40,0" fill="none" stroke="${p.tenG}" stroke-width="5" stroke-linecap="round"/>`;
    const ic = x - side * 40, dis = x + side * 44;
    s += `<path d="M ${ic},${kasY - kasEgim} Q ${x},${kasY + kasKavis - kasEgim / 2} ${dis},${kasY + 4}" fill="none" stroke="${p.kas}" stroke-width="${(p.kasKalin || 15) * Math.max(1, L * 0.8)}" stroke-linecap="round"/>`;
  }
  if (p.gozluk) {
    s += `<g fill="#ffffff" fill-opacity="0.12" stroke="#2a221c" stroke-width="${sw(7)}">
            <rect x="-118" y="-62" width="104" height="76" rx="22"/><rect x="14" y="-62" width="104" height="76" rx="22"/></g>
          <path d="M -14,-34 Q 0,-44 14,-34 M -118,-40 L -150,-46 M 118,-40 L 150,-46" fill="none" stroke="#2a221c" stroke-width="${sw(7)}"/>`;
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
  if (p.kasket) s += kasket(p);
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
  if (p.serit) ic += `<rect x="-300" y="478" width="600" height="44" fill="#cfd4da" stroke="${INK}" stroke-width="${sw(6)}"/><rect x="-300" y="490" width="600" height="6" fill="#fff" opacity="0.8"/>`;
  if (p.ust === 'mont') ic += `<path d="M -300,840 L 300,840" stroke="${p.ustG}" stroke-width="10"/>
           <path d="M -150,620 Q -110,660 -70,640 M 70,700 Q 110,730 150,705" fill="none" stroke="${p.ustG}" stroke-width="6" stroke-linecap="round"/>`;
  s += `<g clip-path="url(#gv${id})">${ic}</g>`;
  s += `<path d="${yol}" fill="none" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round"/>`;
  if (p.ust === 'mont') s += `<path d="M 0,290 L 0,905" stroke="${INK}" stroke-width="${sw(6)}"/><rect x="-9" y="330" width="18" height="40" rx="5" fill="#9aa0a8" stroke="${INK}" stroke-width="${sw(4)}"/>`;
  if (p.aski) for (const sd of [-1, 1]) s += `<path d="M ${sd * 132},226 L ${sd * 186},236 L ${sd * 200},760 L ${sd * 154},760 Z" fill="${p.aski}" stroke="${INK}" stroke-width="${sw(6)}" stroke-linejoin="round"/>
          <rect x="${sd * 177 - 20}" y="560" width="40" height="34" rx="6" fill="#22262c" stroke="${INK}" stroke-width="${sw(5)}"/>`;
  if (p.ust === 'mont') s += `<path d="M -104,192 C -112,252 -64,296 0,296 C 64,296 112,252 104,192 C 62,214 -62,214 -104,192 Z" fill="${p.yaka}" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round"/>
        <path d="M -60,212 Q 0,250 60,212" fill="none" stroke="#00000033" stroke-width="6"/>`;
  if (p.logo) s += `<g transform="translate(-92,390) rotate(-3)"><rect x="-62" y="-22" width="124" height="44" rx="10" fill="#fff" stroke="${INK}" stroke-width="${sw(5)}"/>
          <text x="0" y="9" text-anchor="middle" font-family="Inter" font-weight="900" font-size="24" fill="${p.ustG}">${p.logo}</text></g>`;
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
  } else {
    s += `<path d="${yol}" fill="${p.sacRenk}" stroke="${INK}" stroke-width="${sw(7)}"/>`;
    if (p.sac === 'topuz') s += sacTopuzArka(p);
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
    case 'cay': return sd > 0 ? [S, [282, 600], [120, 560]] : [S, [sd * 282, 570], [sd * 268, 800]];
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
    s += `<path d="${yol}" fill="none" stroke="${sd > 0 ? p.ustG : p.ustRenk}" stroke-width="102" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  const acik = ['havada', 'elsalla', 'uzan'];
  for (const sd of [-1, 1]) {
    const [, , H] = kolNoktalari(poz, sd, d);
    if (poz === 'telefon') continue;
    const elAcik = acik.includes(poz) && !(poz !== 'havada' && sd < 0);
    s += el(p, H[0], H[1], elAcik, poz === 'uzan' && sd > 0 ? 1.5 : 1);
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
  if (d.bacak) s += bacaklar(p, d.adim || 0);
  const kollarArkada = d.kollar === 'havada' || d.kollar === 'elsalla';
  s += `<g transform="translate(0,${-nefes * 4}) scale(1,${1 + nefes * 0.004})">`;
  if (kollarArkada && d.kollar) s += kollar(p, d);
  s += boyun(p) + govde(p, d);
  s += `<g transform="rotate(${d.kafaAci || 0} 0 180) translate(0,${-nefes * 3})">${kafa(p, d)}</g>`;
  if (!kollarArkada && d.kollar) s += kollar(p, d);
  s += '</g></g>';
  L = 1;
  return s;
}

module.exports = { ciz, PRESET, INK };
