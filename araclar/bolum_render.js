// Bölüm render: node araclar/bolum_render.js bolum1 [--onizleme t1,t2,...] [--isci 4]
const fs = require('fs'), path = require('path'), { spawn, spawnSync, execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { ciz } = require('../karakterler/karakter');
const { motor } = require('../mekanlar/sokak_gece');
const { telefon, EKRAN } = require('../mekanlar/telefon');

const BOLUM = path.resolve(process.argv[2] || 'bolum1');
const ARG = process.argv.slice(3);
const argVal = k => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : null; };
const FPS = 30, W = 1080, H = 1920, INK = '#1b1410';
const sen = JSON.parse(fs.readFileSync(path.join(BOLUM, 'senaryo.json'), 'utf8'));
const kel = JSON.parse(fs.readFileSync(path.join(BOLUM, 'ses', 'replikler.json'), 'utf8'));
const sure = f => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const yum = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);

// ---------------- ZAMAN ÇİZELGESİ ----------------
const SFX_SES = { korna: 0.45, whoosh: 0.55, bildirim: 0.9, kalabalik: 0.45, vurus: 0.9 };
const segler = [], sesler = [];
let t = 0;
for (const a of sen.akis) {
  if (a.tip === 'replik') {
    const f = path.join(BOLUM, 'ses', a.id + '.mp3');
    const d = sure(f);
    const on = a.sfx_once ? 1.1 : 0.05;
    if (a.sfx_once) sesler.push({ f: path.join(BOLUM, 'ses', `sfx_${a.sfx_once}.mp3`), t, v: SFX_SES[a.sfx_once] });
    if (a.sfx_alt) sesler.push({ f: path.join(BOLUM, 'ses', `sfx_${a.sfx_alt}.mp3`), t, v: SFX_SES[a.sfx_alt] });
    sesler.push({ f, t: t + on, v: 1, ses: true });
    const kelimeler = kel[a.id].map(w => ({ w: w.w, s: t + on + w.start, e: t + on + w.end }));
    const bagir = /shouting|screaming|ecstatic/.test(a.metin);
    const yeni = { ...a, bas: t, son: t + on + d + (a.bosluk ?? 0.25), konusma: [t + on, t + on + d], kelimeler, bagir };
    const once = segler[segler.length - 1];
    if (once && once.tip === 'sfx' && once.plan === a.plan) { yeni.bas = once.bas; segler[segler.length - 1] = yeni; }
    else segler.push(yeni);
    t = yeni.son;
  } else if (a.tip === 'kart') {
    sesler.push({ f: path.join(BOLUM, 'ses', `sfx_${a.sfx}.mp3`), t, v: SFX_SES[a.sfx] });
    segler.push({ ...a, plan: 'kart', bas: t, son: t + a.sure });
    t += a.sure;
  } else if (a.tip === 'sfx') {
    sesler.push({ f: path.join(BOLUM, 'ses', `sfx_${a.ad}.mp3`), t, v: SFX_SES[a.ad] });
    if (a.plan) segler.push({ ...a, bas: t, son: t + a.sure });
    else segler[segler.length - 1].son += a.sure;
    t += a.sure;
  }
}
const TOPLAM = t + 0.2;
const NKARE = Math.ceil(TOPLAM * FPS);

// ---------------- YARDIMCILAR ----------------
const BG = ad => `<image href="file://${path.join(BOLUM, 'arkaplan', ad + '.png')}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none"/>`;

function agiz(seg, kim, tg) {
  if (!seg.kelimeler || (seg.kim || '').toLowerCase() !== kim) return 'kapali';
  for (const w of seg.kelimeler) {
    if (tg >= w.s && tg <= w.e) {
      if (w.e - tg < 0.04) return 'az';
      const f = Math.floor((tg - w.s) * 11) % 4;
      return seg.bagir ? ['bagir', 'acik', 'bagir', 'az'][f] : ['acik', 'az', 'o', 'az'][f];
    }
  }
  return 'kapali';
}
const konusuyor = (seg, kim, tg) => seg.konusma && (seg.kim || '').toLowerCase() === kim && tg >= seg.konusma[0] && tg <= seg.konusma[1];
function goz(tohum, tg) { const p = 3.1 + (tohum % 7) * 0.23; const f = (tg + tohum * 0.37) % p; return f < 0.11 ? 1 : 0; }

// ekran koordinatında karakter: (x, y) = kafa merkezi, s = ölçek
function kar(ad, x, y, s, seg, tg, o = {}) {
  const tohum = ad.length * 3 + (o.tohum || 0);
  const kon = konusuyor(seg, ad, tg);
  const d = {
    ifade: o.ifade || ((seg.kim || '').toLowerCase() === ad ? seg.ifade : 'notr'),
    agiz: o.agiz || agiz(seg, ad, tg),
    goz: goz(tohum, tg),
    kafaAci: (o.kafaAci || 0) + (kon ? Math.sin(tg * 2.6) * 2.2 : Math.sin(tg * 0.8 + tohum) * 0.8),
    nefes: 0.5 + 0.5 * Math.sin(tg * 2.1 + tohum),
    lw: Math.min(3, Math.max(1, (o.konturPx || 6) / (7 * s))),
    id: ad + Math.round(x),
    ...o.durum,
  };
  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${s})">${ciz(ad, d)}</g>`;
}

// dünya koordinatlı geniş planlar için: ayak tabanı (fx, fy) ve ölçek s
const dunyaKar = (ad, fx, fy, s, seg, tg, o) => kar(ad, fx, fy - 1566 * s, s, seg, tg, { konturPx: 3.2 / 1.6, ...o });

function kamera(ic, z, cx, cy, sx = 0, sy = 0) {
  return `<g transform="translate(${(cx + sx).toFixed(1)},${(cy + sy).toFixed(1)}) scale(${z.toFixed(4)}) translate(${-cx},${-cy})">${ic}</g>`;
}
function salla(tg, a) { return [Math.sin(tg * 37) * a + Math.sin(tg * 23) * a * 0.5, Math.cos(tg * 31) * a * 0.8]; }

function konfeti(tg, n = 70, yogunluk = 1) {
  let s = '';
  const renk = ['#ffd23f', '#e8452c', '#3e8ed0', '#5cb85c', '#ffffff', '#f39150'];
  for (let i = 0; i < n; i++) {
    const r1 = (i * 0.6180339) % 1, r2 = (i * 0.4142135) % 1, r3 = (i * 0.7320508) % 1;
    const hiz = 260 + r2 * 260;
    const y = ((r3 * H + tg * hiz) % (H + 100)) - 50;
    const x = r1 * W + Math.sin(tg * 2 + i) * 30;
    s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${14 + r2 * 10}" height="${8 + r1 * 6}" fill="${renk[i % 6]}" opacity="${0.9 * yogunluk}" transform="rotate(${((tg * 200 * (r1 - 0.5)) + i * 40).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  return s;
}

function tezgah(gosterCay) {
  return `<rect x="-20" y="1250" width="1120" height="700" fill="#7a4a2a" stroke="${INK}" stroke-width="8"/>
    <rect x="-20" y="1230" width="1120" height="60" fill="#a8703f" stroke="${INK}" stroke-width="8"/>
    ${Array.from({ length: 6 }, (_, i) => `<path d="M ${i * 200 + 60},1300 L ${i * 200 + 60},1920" stroke="#64391f" stroke-width="10"/>`).join('')}
    <g transform="translate(800,1110)">
      <rect x="-130" y="-120" width="260" height="240" rx="12" fill="#f6e7b0" stroke="${INK}" stroke-width="7"/>
      <rect x="-130" y="-120" width="260" height="62" rx="12" fill="#b3261e" stroke="${INK}" stroke-width="7"/>
      <text x="0" y="-76" text-anchor="middle" font-family="Inter" font-weight="900" font-size="34" fill="#fff">PİYANGO</text>
      ${[0, 1, 2].map(i => `<rect x="${-100 + i * 70}" y="${-36 + (i % 2) * 8}" width="58" height="120" rx="5" fill="${['#fff', '#ffe08a', '#cfe8ff'][i]}" stroke="${INK}" stroke-width="4" transform="rotate(${(i - 1) * 8} ${-71 + i * 70} 24)"/>`).join('')}
      <path d="M -60,120 L -80,128 M 60,120 L 80,128" stroke="${INK}" stroke-width="6"/>
    </g>
    <g transform="translate(150,1180)"><rect x="-90" y="-40" width="180" height="56" fill="#e9e3d3" stroke="${INK}" stroke-width="5"/><rect x="-82" y="-60" width="170" height="26" fill="#f3efe4" stroke="${INK}" stroke-width="4"/>
      <path d="M -60,-20 L 60,-20 M -60,-4 L 40,-4" stroke="#999" stroke-width="5"/></g>
    ${gosterCay ? `<g transform="translate(400,1170)"><ellipse cx="0" cy="58" rx="60" ry="14" fill="#d8d0c0" stroke="${INK}" stroke-width="5"/>
      <path d="M -30,-40 Q -40,10 -26,50 L 26,50 Q 40,10 30,-40 Z" fill="#c2551c" fill-opacity="0.88" stroke="${INK}" stroke-width="6"/>
      <path d="M -22,-26 L 22,-26" stroke="#fff" stroke-width="5" opacity="0.6"/>
      <path d="M -8,-60 q -10,-20 4,-40 M 12,-58 q -10,-20 4,-40" fill="none" stroke="#fff" stroke-width="5" opacity="0.5" stroke-linecap="round"/></g>` : ''}`;
}

const telIsik = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#tIsik)" style="mix-blend-mode:screen"/>`;

// ---------------- PLANLAR ----------------
const GENIS_VB = [405, 500, 675, 1200];
function dunya(ic, vb = GENIS_VB) {
  const k = W / vb[2];
  return `<g transform="scale(${k}) translate(${-vb[0]},${-vb[1]})"><image href="file://${path.join(BOLUM, 'arkaplan', 'genis.png')}" x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}"/>${ic}</g>`;
}
const S_INSAN = 0.104;

const PLAN = {
  kanca(seg, tl, tg) {
    const g = yum(tl / 2.5);
    let s = BG('kanca');
    for (const x of [170, 910]) s += `<circle cx="${x}" cy="1020" r="${180 + g * 420}" fill="url(#far)" style="mix-blend-mode:screen"/><circle cx="${x}" cy="1020" r="${40 + g * 70}" fill="#fffbe8"/>`;
    s += kar('mert', 540, 860, 1.9, seg, tg, { durum: { kollar: null, bacak: false } });
    s += `<rect width="${W}" height="${H}" fill="#fff6dd" opacity="${(g * 0.35).toFixed(3)}" style="mix-blend-mode:screen"/>`;
    const [sx, sy] = salla(tg, 6 + g * 10);
    return { ic: kamera(s, 1 + tl * 0.03, 540, 900, sx, sy), yazi: 1420 };
  },
  genis(seg, tl, tg) {
    let ic = motor(905, 1652, 0.27);
    ic += dunyaKar('riza', 850, 1288, S_INSAN, seg, tg);
    ic += `<rect x="700" y="1196" width="300" height="94" fill="#8a5a34" stroke="${INK}" stroke-width="2.5"/><rect x="694" y="1188" width="312" height="14" fill="#a8703f" stroke="${INK}" stroke-width="2.5"/>
           <rect x="880" y="1140" width="70" height="50" rx="3" fill="#f6e7b0" stroke="${INK}" stroke-width="2"/><rect x="880" y="1140" width="70" height="14" fill="#b3261e"/>`;
    ic += dunyaKar('mert', 640, 1528, S_INSAN, seg, tg, { durum: { kollar: 'yanda' }, kafaAci: 6 });
    const z = 1 + yum(tl / 4) * 0.12;
    return { ic: kamera(dunya(ic), z, 700, 1100), yazi: 1150 };
  },
  kutlama(seg, tl, tg) {
    const zip = Math.abs(Math.sin(tg * 7)) * 14;
    let ic = motor(905, 1652, 0.27);
    ic += dunyaKar('hakan', 690, 1500, S_INSAN, seg, tg, { ifade: 'mutlu', agiz: 'acik', durum: { kollar: 'havada', sallama: Math.sin(tg * 8 + 1) } });
    ic += dunyaKar('riza', 830, 1515 - zip, S_INSAN, seg, tg, { durum: { kollar: 'havada', sallama: Math.sin(tg * 9) } });
    ic += dunyaKar('ayse', 975, 1530, S_INSAN * 0.95, seg, tg, { ifade: 'mutlu', agiz: Math.sin(tg * 5) > 0 ? 'acik' : 'gulumseme', durum: { kollar: 'havada', sallama: Math.sin(tg * 10 + 2) } });
    ic += dunyaKar('mert', 545, 1548, S_INSAN, seg, tg, { ifade: 'saskin', agiz: 'o', durum: { kollar: 'yanda' }, kafaAci: 5 });
    const z = 1 + yum(tl / 3) * 0.08;
    return { ic: kamera(dunya(ic), z, 760, 1150) + konfeti(tg), yazi: 1150 };
  },
  mert_orta(seg, tl, tg) {
    let s = BG('sokak_orta') + kar('mert', 540, 640, 0.62, seg, tg, { durum: { kollar: 'yanda' } });
    return { ic: kamera(s, 1 + tl * 0.015, 540, 700), yazi: 1420 };
  },
  mert_telefon(seg, tl, tg) {
    let s = BG('sokak_orta') + kar('mert', 540, 640, 0.62, seg, tg, { durum: { kollar: 'telefon' }, kafaAci: -3 }) + telIsik(540, 900, 330);
    return { ic: kamera(s, 1 + tl * 0.02, 540, 800), yazi: 1420 };
  },
  riza_orta(seg, tl, tg) {
    const cay = seg.id === 'L04';
    let s = BG('bufe_ic') + kar('riza', 540, 610, 0.62, seg, tg, { durum: { kollar: cay ? 'cay' : 'yanda' } }) + tezgah(!cay);
    return { ic: kamera(s, 1 + tl * 0.015, 540, 800), yazi: 1420 };
  },
  riza_gidiyor(seg, tl, tg) {
    const x = 520 + tl * 26, bob = Math.abs(Math.sin(tg * 6)) * 8;
    let s = BG('sokak_orta') + kar('riza', x, 640 - bob, 0.62, seg, tg, { durum: { kollar: 'elsalla', sallama: Math.sin(tg * 9) }, kafaAci: 4 });
    return { ic: kamera(s, 1 + tl * 0.01, 540, 800), yazi: 1420 };
  },
  mert_yakin(seg, tl, tg) {
    let s = BG('bulanik') + kar('mert', 540, 900, 1.45, seg, tg, { durum: { kollar: null, bacak: false } });
    if (seg.id === 'L11') s += konfeti(tg, 25, 0.6);
    return { ic: kamera(s, 1 + tl * 0.02, 540, 900), yazi: 1450 };
  },
  mert_cok_yakin(seg, tl, tg) {
    let s = BG('bulanik_koyu') + kar('mert', 540, 1010, 2.35, seg, tg, { durum: { kollar: null, bacak: false } });
    return { ic: kamera(s, 1 + yum(tl / 1.8) * 0.16, 540, 980), yazi: 1560 };
  },
  mert_bagir(seg, tl, tg) {
    let s = BG('bulanik') + kar('mert', 540, 940, 1.35, seg, tg, { durum: { kollar: 'uzan', bacak: false, sallama: Math.sin(tg * 12) } });
    const [sx, sy] = salla(tg, 7);
    return { ic: kamera(s, 1 + yum(tl / 0.8) * 0.2, 540, 900, sx, sy), yazi: 1500 };
  },
};
const ODAK = {
  ekran_ikramiye: (seg) => seg.id === 'L06' ? ['ikramiye', 'tarih', EKRAN.SX + 250, EKRAN.SY + 370] : ['ikramiye', 'ikramiye', 540, EKRAN.SY + 1266],
  ekran_kaza: () => ['kaza', 'manset', 540, EKRAN.SY + 1000],
  ekran_siparis: () => ['siparis', null, 540, EKRAN.SY + 300],
  ekran_guncel: () => ['guncel', 'manset', 540, EKRAN.SY + 1000],
};
for (const [ad, f] of Object.entries(ODAK)) {
  PLAN[ad] = (seg, tl, tg) => {
    const [v, odak, cx, cy] = f(seg);
    const z = 1 + yum(tl / 2.2) * (v === 'siparis' ? 0.04 : 0.22);
    return { ic: BG('bulanik_koyu') + kamera(telefon(v, tl, odak), z, cx, cy), yazi: 1870 };
  };
}
PLAN.kart = (seg, tl) => {
  const a = Math.min(yum(tl / 0.3), 1 - yum((tl - seg.sure + 0.3) / 0.3));
  const z = 1 + tl * 0.03;
  const son = seg.metin === 'DEVAM EDECEK';
  let s = `<rect width="${W}" height="${H}" fill="#07060f"/>`;
  s += `<g opacity="${a.toFixed(3)}" transform="translate(540,940) scale(${z.toFixed(4)})">
    ${seg.alt ? `<text x="0" y="-120" text-anchor="middle" font-family="Inter" font-weight="800" font-size="64" fill="#ffd23f" letter-spacing="8">${seg.alt}</text>` : ''}
    <text x="0" y="20" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${son ? 120 : 112}" fill="#fff" stroke="${INK}" stroke-width="10" paint-order="stroke" letter-spacing="4">${seg.metin}</text>
    ${son ? `<text x="0" y="130" text-anchor="middle" font-family="Inter" font-weight="700" font-size="48" fill="#e8732a" letter-spacing="6">2. BÖLÜM YAKINDA</text>` : ''}
  </g>`;
  return { ic: s, yazi: null };
};

// ---------------- ALTYAZI ----------------
function gruplar(seg) {
  if (!seg.kelimeler) return [];
  const g = [];
  let cur = [];
  for (const w of seg.kelimeler) {
    const temiz = w.w.replace(/[.,…;:"“”]+/g, '').replace(/^[^\p{L}\p{N}]+/u, '');
    if (!temiz) continue;
    const ww = { ...w, t: temiz.toLocaleUpperCase('tr-TR') };
    const uz = cur.map(x => x.t).join(' ').length + ww.t.length;
    if (cur.length && (cur.length >= 2 || uz > 15)) { g.push(cur); cur = []; }
    cur.push(ww);
    if (/[.!?…,]$/.test(w.w)) { g.push(cur); cur = []; }
  }
  if (cur.length) g.push(cur);
  return g;
}
function altyazi(seg, tg, y) {
  if (y == null) return '';
  const gs = gruplar(seg);
  let aktif = null;
  for (let i = 0; i < gs.length; i++) {
    const bas = gs[i][0].s - 0.05, son = i + 1 < gs.length ? gs[i + 1][0].s - 0.05 : gs[i][gs[i].length - 1].e + 0.3;
    if (tg >= bas && tg < son) { aktif = gs[i]; break; }
  }
  if (!aktif) return '';
  const metin = aktif.map(w => w.t).join(' ');
  const fs_ = Math.min(104, Math.floor(980 / (metin.length * 0.66)));
  const pop = 1 + 0.12 * (1 - yum((tg - aktif[0].s + 0.05) / 0.12));
  const tsp = aktif.map(w => `<tspan fill="${tg >= w.s - 0.03 && tg <= w.e + 0.05 ? '#ffd23f' : '#ffffff'}">${w.t}</tspan>`).join(' ');
  return `<g transform="translate(540,${y}) scale(${pop.toFixed(3)})"><text x="0" y="0" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${fs_}"
    stroke="${INK}" stroke-width="${fs_ * 0.2}" stroke-linejoin="round" paint-order="stroke">${tsp}</text></g>`;
}

// ---------------- KARE ----------------
const DEFS = `<defs>
  <radialGradient id="tIsik" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#9fd6ff" stop-opacity="0.45"/><stop offset="1" stop-color="#9fd6ff" stop-opacity="0"/></radialGradient>
  <radialGradient id="far" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff7d6" stop-opacity="0.95"/><stop offset="0.35" stop-color="#ffe7a0" stop-opacity="0.45"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
  <radialGradient id="vny" cx="0.5" cy="0.45" r="0.78"><stop offset="0.62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#05040f" stop-opacity="0.55"/></radialGradient>
</defs>`;
function kare(i) {
  const tg = i / FPS;
  const seg = segler.find(s => tg >= s.bas && tg < s.son) || segler[segler.length - 1];
  const tl = tg - seg.bas;
  const { ic, yazi } = PLAN[seg.plan](seg, tl, tg);
  // sahne başında kısa beyaz flaş yerine hızlı fade-in (kart hariç)
  const gir = seg.plan !== 'kart' && tl < 0.08 ? `<rect width="${W}" height="${H}" fill="#000" opacity="${(0.5 * (1 - tl / 0.08)).toFixed(3)}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}<rect width="${W}" height="${H}" fill="#000"/>${ic}
    <rect width="${W}" height="${H}" fill="url(#vny)"/>${gir}${altyazi(seg, tg, yazi)}</svg>`;
}

// ---------------- SES MİKSAJI ----------------
function sesMiks(out) {
  const sesD = path.join(BOLUM, 'ses');
  const args = ['-y', '-v', 'error'];
  const fx = [];
  sesler.forEach((s, i) => { args.push('-i', s.f); fx.push(i); });
  const nA = sesler.length;
  args.push('-stream_loop', '-1', '-i', path.join(sesD, 'sfx_ortam.mp3'));
  args.push('-stream_loop', '-1', '-i', path.join(sesD, 'muzik.mp3'));
  let f = '';
  const vs = [], ss = [];
  sesler.forEach((s, i) => {
    const ms = Math.round(s.t * 1000);
    f += `[${i}:a]aresample=44100,aformat=channel_layouts=stereo,volume=${s.v},adelay=${ms}|${ms}[a${i}];`;
    (s.ses ? vs : ss).push(`[a${i}]`);
  });
  f += `${vs.join('')}amix=inputs=${vs.length}:normalize=0,asplit=2[v1][v2];`;
  f += `${ss.join('')}amix=inputs=${ss.length}:normalize=0[sx];`;
  f += `[${nA}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:${TOPLAM},volume=0.22[amb];`;
  f += `[${nA + 1}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:${TOPLAM},volume=0.30,afade=t=out:st=${TOPLAM - 2}:d=2[m0];`;
  f += `[m0][v2]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=350[md];`;
  f += `[v1][sx][amb][md]amix=inputs=4:normalize=0,atrim=0:${TOPLAM},loudnorm=I=-14:TP=-1.5:LRA=11[out]`;
  args.push('-filter_complex', f, '-map', '[out]', '-ar', '44100', '-c:a', 'aac', '-b:a', '192k', out);
  const r = spawnSync('ffmpeg', args, { stdio: 'inherit' });
  if (r.status) throw new Error('ses miksajı başarısız');
}

// ---------------- ÇALIŞTIR ----------------
(async () => {
  const rd = path.join(BOLUM, 'render'); fs.mkdirSync(rd, { recursive: true });
  fs.writeFileSync(path.join(rd, 'zaman.json'), JSON.stringify({ TOPLAM, segler: segler.map(s => ({ plan: s.plan, id: s.id, bas: +s.bas.toFixed(2), son: +s.son.toFixed(2) })) }, null, 1));
  const html = path.join(rd, 'sahne.html');
  fs.writeFileSync(html, '<html><body style="margin:0;background:#000"><div id="r"></div></body></html>');
  const browser = await chromium.launch();
  const yeniSayfa = async () => {
    const p = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    await p.goto('file://' + html);
    return p;
  };
  const ciz1 = async (p, i) => {
    await p.evaluate(s => { document.getElementById('r').innerHTML = s; return document.fonts.ready.then(() => new Promise(r => requestAnimationFrame(() => r()))); }, kare(i));
    return p.screenshot({ type: 'jpeg', quality: 92 });
  };
  const oniz = argVal('--onizleme');
  if (oniz) {
    const p = await yeniSayfa();
    for (const ts of oniz.split(',')) {
      const i = Math.round(parseFloat(ts) * FPS);
      fs.writeFileSync(path.join(rd, `oniz_${ts}.jpg`), await ciz1(p, i));
    }
    await browser.close();
    console.log('önizleme tamam, toplam', TOPLAM.toFixed(2), 'sn');
    return;
  }
  const ISCI = parseInt(argVal('--isci') || '4');
  const parca = Math.ceil(NKARE / ISCI);
  const t0 = Date.now();
  let bitti = 0;
  await Promise.all(Array.from({ length: ISCI }, async (_, w) => {
    const a = w * parca, b = Math.min(NKARE, a + parca);
    const p = await yeniSayfa();
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(FPS), path.join(rd, `parca${w}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = a; i < b; i++) {
      const buf = await ciz1(p, i);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (++bitti % 150 === 0) console.log(`${bitti}/${NKARE} kare, ${((Date.now() - t0) / 1000).toFixed(0)} sn`);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
  }));
  await browser.close();
  fs.writeFileSync(path.join(rd, 'liste.txt'), Array.from({ length: ISCI }, (_, w) => `file 'parca${w}.mp4'`).join('\n'));
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(rd, 'liste.txt'), '-c', 'copy', path.join(rd, 'video.mp4')], { stdio: 'inherit' });
  sesMiks(path.join(rd, 'ses.m4a'));
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', path.join(rd, 'video.mp4'), '-i', path.join(rd, 'ses.m4a'), '-c:v', 'copy', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', path.join(BOLUM, 'bolum.mp4')], { stdio: 'inherit' });
  console.log('bitti:', path.join(BOLUM, 'bolum.mp4'), TOPLAM.toFixed(1), 'sn');
})();
