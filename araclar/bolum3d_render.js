// 3D bölüm render: node araclar/bolum3d_render.js bolum1 [--onizleme t1,t2] [--isci 3]
const fs = require('fs'), path = require('path'), { spawn, spawnSync } = require('child_process');
const { chromium } = require('playwright');
const { ciz } = require('../karakterler/karakter');
const { telefon, EKRAN } = require('../mekanlar/telefon');
const { ekran: ekranCiz } = require('../mekanlar/ekran');
const O = require('./ortak');
const sunucu = require('./sunucu');
const { FPS, W, H, yum, YATAY } = O;

const BOLUM = path.resolve(process.argv[2] || 'bolum1');
const ARG = process.argv.slice(3);
const argVal = k => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : null; };
const Z = O.zamanCizelgesi(BOLUM);

// ---------- yardımcılar ----------
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function hareket(seg, tl, A, B, o = {}) {
  const sure = seg.son - seg.bas;
  const t = yum(Math.min(1, tl / (o.sure || sure)));
  const p = lerp(A.p, B.p, t), h = lerp(A.h, B.h, t);
  const el = o.el ?? 0.012, tg = seg.bas + tl;
  p[0] += Math.sin(tg * 1.3) * el + Math.sin(tg * 3.1) * el * 0.3;
  p[1] += Math.sin(tg * 1.7 + 1) * el * 0.7;
  h[0] += Math.sin(tg * 0.9 + 2) * el * 0.8;
  if (o.salla) { const a = o.salla; p[0] += Math.sin(tg * 37) * a; p[1] += Math.cos(tg * 29) * a; h[1] += Math.sin(tg * 31) * a; }
  return { p, h, fov: (A.fov || 40) + ((B.fov || A.fov || 40) - (A.fov || 40)) * t, yatik: o.yatik || 0 };
}
// karakter durumu -> sahne kaydı
function kr(ad, pos, seg, tg, kam, o = {}) {
  const tohum = ad.length * 3 + (o.tohum || 0);
  const kon = O.konusuyor(seg, ad, tg);
  const d = Math.hypot(kam.p[0] - pos[0], kam.p[1] - (pos[1] + 1.4), kam.p[2] - pos[2]);
  const pxPerBirim = 0.001 * H / (2 * d * Math.tan((kam.fov || 40) * Math.PI / 360));
  const lw = Math.min(3, Math.max(1, (o.konturPx || 5) / (7 * pxPerBirim)));
  const durum = {
    ifade: o.ifade || ((seg.kim || '').toLowerCase() === ad ? seg.ifade : 'notr'),
    agiz: o.agiz || O.agiz(seg, ad, tg),
    goz: O.goz(tohum, tg),
    kafaAci: (o.kafaAci || 0) + (kon ? Math.sin(tg * 2.6) * 2.2 : Math.sin(tg * 0.8 + tohum) * 0.8),
    nefes: 0.5 + 0.5 * Math.sin(tg * 2.1 + tohum),
    lw, id: ad, kollar: 'yanda', ...o.durum,
  };
  return { ad, svg: ciz(ad, durum), x: pos[0], y: pos[1], z: pos[2], olcek: o.olcek || 1, odak: !!o.odak, kirp: o.kirp, ton: o.ton || '#f4f0f6' };
}
const UST_KIRP = [-440, -340, 880, 1250];
const MERT_T = [5.95, 0.15, -0.55], RIZA_I = [8.0, 0.15, 0.25];
const telIsik = (x, y, r) => YATAY ? telIsik0(W * 0.5, H * 0.66, r * 0.7) : telIsik0(x, y, r);
const telIsik0 = (x, y, r) => `<defs><radialGradient id="ti"><stop offset="0" stop-color="#9fd6ff" stop-opacity="0.35"/><stop offset="1" stop-color="#9fd6ff" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#ti)" style="mix-blend-mode:screen"/>`;

// ---------- PLANLAR ----------
const PLAN = {
  kanca(seg, tl, tg) {
    const k = hareket(seg, tl, { p: [0.95, 1.55, -17.9], h: [0.6, 1.62, -20], fov: 40 }, { p: [0.75, 1.6, -18.75], h: [0.6, 1.64, -20], fov: 38 }, { salla: 0.012 + yum(tl / 3) * 0.02, yatik: 3 });
    const g = yum(tl / 3.2);
    return { kamera: k, karakterler: [kr('mert', [0.6, 0, -20], seg, tg, k, { odak: true, kirp: UST_KIRP, ton: '#fff4e0', durum: { bacak: false } })],
      bulanik: 5, far: { p: [0.4, 0.75, -70 + g * 40], i: g * 45, hale: 5 + g * 6 },
      ust: `<rect width="${W}" height="${H}" fill="#fff6dd" opacity="${(g * 0.22).toFixed(3)}" style="mix-blend-mode:screen"/>`, yazi: 1500 };
  },
  genis(seg, tl, tg) {
    const k = hareket(seg, tl, { p: [-1.5, 9.5, 17], h: [5.6, 2.2, -2.5], fov: 46 }, { p: [-1.6, 2.3, 8.2], h: [6.4, 1.55, -0.8], fov: 42 }, { el: 0.004 });
    return { kamera: k, karakterler: [kr('riza', RIZA_I, seg, tg, k), kr('mert', MERT_T, seg, tg, k, { kafaAci: 4 })], bulanik: 0, yazi: 1250 };
  },
  mert_orta(seg, tl, tg) {
    const L08 = seg.id === 'L08';
    const k = L08 ? hareket(seg, tl, { p: [8.1, 1.62, 0.65], h: [5.95, 1.55, -0.55], fov: 38 }, { p: [7.95, 1.6, 0.4], h: [5.95, 1.55, -0.55], fov: 37 })
                  : hareket(seg, tl, { p: [8.15, 1.6, -1.55], h: [5.95, 1.5, -0.5], fov: 38 }, { p: [8.0, 1.6, -1.2], h: [5.95, 1.5, -0.5], fov: 36 });
    return { kamera: k, karakterler: [kr('mert', MERT_T, seg, tg, k, { odak: true })], bulanik: 6, yazi: 1450 };
  },
  riza_orta(seg, tl, tg) {
    let k, liste;
    if (seg.id === 'L09') {
      k = hareket(seg, tl, { p: [5.7, 1.62, 0.95], h: [8.0, 1.62, 0.25], fov: 36 }, { p: [6.1, 1.62, 0.6], h: [8.0, 1.62, 0.25], fov: 34 });
      liste = [kr('riza', RIZA_I, seg, tg, k, { odak: true, ton: '#fff3e6' })];
    } else {
      const sag = seg.id === 'L15';
      k = sag ? hareket(seg, tl, { p: [4.85, 1.76, 1.25], h: [8.0, 1.6, 0.25], fov: 36 }, { p: [5.0, 1.74, 1.0], h: [8.0, 1.6, 0.25], fov: 35 })
              : hareket(seg, tl, { p: [4.75, 1.78, -1.6], h: [8.0, 1.62, 0.25], fov: 36 }, { p: [4.88, 1.76, -1.35], h: [8.0, 1.62, 0.25], fov: 35 });
      liste = [kr('mert', MERT_T, seg, tg, k, { durum: { arka: true } }), kr('riza', RIZA_I, seg, tg, k, { odak: true, ton: '#fff3e6', durum: { kollar: seg.id === 'L04' ? 'cay' : 'yanda' } })];
    }
    return { kamera: k, karakterler: liste, bulanik: 7, odakNesne: ['tezgah'], yazi: 1450 };
  },
  mert_telefon(seg, tl, tg) {
    const k = hareket(seg, tl, { p: [4.45, 1.45, -2.35], h: [5.95, 1.35, -0.55], fov: 38 }, { p: [4.8, 1.48, -1.9], h: [5.95, 1.38, -0.55], fov: 36 });
    return { kamera: k, karakterler: [kr('mert', MERT_T, seg, tg, k, { odak: true, durum: { kollar: 'telefon' }, kafaAci: -3 })], bulanik: 7, ust: telIsik(560, 1150, 380), yazi: 1500 };
  },
  kutlama(seg, tl, tg) {
    const k = hareket(seg, tl, { p: [0.9, 1.7, -6.2], h: [5.6, 1.3, -0.6], fov: 42 }, { p: [1.3, 1.78, -3.0], h: [5.6, 1.35, 0.2], fov: 40 }, { el: 0.01 });
    const zip = Math.abs(Math.sin(tg * 7)) * 0.12;
    return { kamera: k, karakterler: [
      kr('hakan', [5.2, 0.15, -1.4], seg, tg, k, { ifade: 'mutlu', agiz: 'acik', durum: { kollar: 'havada', sallama: Math.sin(tg * 8 + 1) } }),
      kr('riza', [5.55, 0.15 + zip, 0.3], seg, tg, k, { durum: { kollar: 'havada', sallama: Math.sin(tg * 9) } }),
      kr('ayse', [5.25, 0.15, 1.7], seg, tg, k, { olcek: 0.95, ifade: 'mutlu', agiz: Math.sin(tg * 5) > 0 ? 'acik' : 'gulumseme', durum: { kollar: 'havada', sallama: Math.sin(tg * 10 + 2) } }),
      kr('mert', [4.4, 0.15, -3.4], seg, tg, k, { ifade: 'saskin', agiz: 'o', kafaAci: 5 }),
    ], bulanik: 0, ust: O.konfeti(tg), yazi: 1250 };
  },
  mert_yakin(seg, tl, tg) {
    if (seg.id === 'L11') {
      const k = hareket(seg, tl, { p: [3.1, 1.62, -4.65], h: [4.4, 1.62, -3.4], fov: 38 }, { p: [3.3, 1.62, -4.4], h: [4.4, 1.62, -3.4], fov: 36 });
      const zip = Math.abs(Math.sin(tg * 7)) * 0.12;
      return { kamera: k, karakterler: [
        kr('mert', [4.4, 0.15, -3.4], seg, tg, k, { odak: true, kirp: UST_KIRP }),
        kr('riza', [5.55, 0.15 + zip, 0.3], seg, tg, k, { ifade: 'mutlu', agiz: 'acik', durum: { kollar: 'havada', sallama: Math.sin(tg * 9) } }),
        kr('hakan', [5.2, 0.15, -1.4], seg, tg, k, { ifade: 'mutlu', agiz: 'acik', durum: { kollar: 'havada', sallama: Math.sin(tg * 8 + 1) } }),
      ], bulanik: 8, ust: O.konfeti(tg, 25, 0.6), yazi: 1500 };
    }
    const k = hareket(seg, tl, { p: [4.4, 1.62, -1.8], h: [5.95, 1.62, -0.55], fov: 38 }, { p: [4.6, 1.62, -1.62], h: [5.95, 1.62, -0.55], fov: 36 });
    return { kamera: k, karakterler: [kr('mert', MERT_T, seg, tg, k, { odak: true, kirp: UST_KIRP }), kr('riza', RIZA_I, seg, tg, k, { ifade: 'uzgun' })], bulanik: 8, yazi: 1500 };
  },
  mert_cok_yakin(seg, tl, tg) {
    const k = hareket(seg, tl, { p: [5.25, 1.64, -1.3], h: [5.95, 1.64, -0.55], fov: 36 }, { p: [5.47, 1.64, -1.05], h: [5.95, 1.64, -0.55], fov: 34 }, { el: 0.006 });
    return { kamera: k, karakterler: [kr('mert', MERT_T, seg, tg, k, { odak: true, kirp: UST_KIRP })], bulanik: 10, karart: 0.25, yazi: 1580 };
  },
  riza_gidiyor(seg, tl, tg) {
    const k = hareket(seg, tl, { p: [5.15, 1.7, 1.4], h: [5.5, 1.25, -6], fov: 40 }, { p: [5.2, 1.7, 1.05], h: [5.4, 1.2, -6.5], fov: 38 });
    const sure = seg.son - seg.bas, u = Math.min(1, tl / sure);
    const rp = lerp([5.55, 0.15, -1.4], [5.15, 0.15, -6.0], u);
    rp[1] += Math.abs(Math.sin(tg * 6.3)) * 0.03;
    return { kamera: k, karakterler: [
      kr('mert', MERT_T, seg, tg, k, { durum: { arka: true } }),
      kr('riza', rp, seg, tg, k, { odak: true, durum: { arka: true, kollar: 'elsalla', sallama: Math.sin(tg * 9), adim: tl * 1.0 } }),
    ], bulanik: 5, yazi: 1450 };
  },
  mert_bagir(seg, tl, tg) {
    const k = hareket(seg, tl, { p: [5.05, 1.28, -2.75], h: [5.95, 1.72, -0.55], fov: 40 }, { p: [5.4, 1.38, -1.75], h: [5.95, 1.72, -0.55], fov: 36 }, { sure: 0.9, salla: 0.012 });
    return { kamera: k, karakterler: [kr('mert', MERT_T, seg, tg, k, { odak: true, durum: { kollar: 'uzan', sallama: Math.sin(tg * 12) } })], bulanik: 6, yazi: 1500 };
  },
};
const ODAK = {
  ekran_ikramiye: seg => seg.id === 'L06' ? ['ikramiye', 'tarih', EKRAN.SX + 250, EKRAN.SY + 370] : ['ikramiye', 'ikramiye', 540, EKRAN.SY + 1266],
  ekran_kaza: () => ['kaza', 'manset', 540, EKRAN.SY + 1000],
  ekran_siparis: () => ['siparis', null, 540, EKRAN.SY + 300],
  ekran_guncel: () => ['guncel', 'manset', 540, EKRAN.SY + 1000],
};
for (const [ad, f] of Object.entries(ODAK)) {
  PLAN[ad] = (seg, tl, tg) => {
    const [v, odak, cx, cy] = f(seg);
    const z = 1 + yum(tl / 2.2) * (v === 'siparis' ? 0.04 : 0.22);
    const k = hareket(seg, tl, { p: [5.95, 1.6, -0.55], h: [3.6, 0.7, -3.4], fov: 45 }, { p: [5.95, 1.6, -0.55], h: [3.4, 0.7, -3.6], fov: 45 }, { el: 0.03 });
    const ra = Math.sin(tg * 1.1) * 0.8, dx = Math.sin(tg * 1.4) * 6, dy = Math.sin(tg * 1.9 + 1) * 5;
    const ic = `<g transform="translate(${dx.toFixed(1)},${dy.toFixed(1)}) rotate(${ra.toFixed(2)} 540 1100)"><g transform="translate(${cx},${cy}) scale(${z.toFixed(4)}) translate(${-cx},${-cy})">${telefon(v, tl, odak)}</g></g>`;
    return { kamera: k, karakterler: [], bulanik: 16, hepsiBulanik: true, karart: 0.45, ust: ic, yazi: 1870 };
  };
}


// ---------- GENEL YÖNETMEN (2. bölüm ve sonrası) ----------
// senaryo.json: sahneler{ad:{gunduz,ton,taraf,sinir,genis,oyuncular{ad:{p,bak,durum,motorda,gizli}},nesne{}}}, ekranlar{}, akış öğelerinde
// sahne, plan ("yakin:A>B", "orta:A", "omuz:A>B", "iki:A,B", "genis", "cokyakin:A", "telefon:A", "takip:A", "takip_arka:A", "ekran:ID", "ozel"),
// kam{p,h,fov,p2,h2,fov2,salla,el}, oyuncu{ad:{p,p2,yuru,durum,arka,gizli,motorda,ton}}, durum{ad:{..}} (yalnız o replik), nesne{sedan,motor,ates,far}
const SEN = Z.sen;
(function durumHazirla() {
  if (!SEN.sahneler) return;
  let sahneAd = null; const st = {};
  for (const seg of Z.segler) {
    if (seg.plan === 'kart') continue;
    if (seg.sahne && seg.sahne !== sahneAd) {
      sahneAd = seg.sahne; const sh = SEN.sahneler[sahneAd];
      for (const k of Object.keys(st)) delete st[k];
      for (const [ad, o] of Object.entries(sh.oyuncular || {})) st[ad] = JSON.parse(JSON.stringify(o));
    }
    seg.sahne = sahneAd;
    seg.oy = {};
    for (const [ad, o] of Object.entries(seg.oyuncu || {})) {
      st[ad] = st[ad] || {};
      for (const k of ['p', 'bak', 'gizli', 'motorda', 'ton', 'olcek']) if (k in o) st[ad][k] = o[k];
      if (o.durum) st[ad].durum = { ...(st[ad].durum || {}), ...o.durum };
    }
    for (const [ad, o] of Object.entries(st)) {
      const ov = (seg.oyuncu || {})[ad] || {};
      seg.oy[ad] = { ...JSON.parse(JSON.stringify(o)), p2: ov.p2, yuru: ov.yuru, arka: ov.arka, hsure: ov.hsure };
      if (ov.p2) st[ad].p = ov.p2;
    }
  }
})();
const v3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, k) => a.map(x => x * k),
  yatay: a => { const l = Math.hypot(a[0], a[2]) || 1; return [a[0] / l, 0, a[2] / l]; } };
function oyuncuKonum(seg, ad, tl, nes) {
  const o = seg.oy[ad]; if (!o) return null;
  if (o.motorda && nes.motor) { const m = nes.motor.p; return [m[0], (m[1] || 0) + 0.1, m[2]]; }
  let p = o.p;
  if (o.p2) { const u = yum(Math.min(1, tl / (o.hsure || (seg.son - seg.bas)))); p = lerp(o.p, o.p2, u); }
  if (o.yuru) p = [p[0], p[1] + Math.abs(Math.sin((seg.bas + tl) * 6.3)) * 0.03, p[2]];
  return p;
}
function nesneler(seg, sh, tl) {
  const out = {};
  const kaynak = { ...(sh.nesne || {}), ...(seg.nesne || {}) };
  for (const [ad, o] of Object.entries(kaynak)) {
    if (!o) continue;
    const u = yum(Math.min(1, Math.max(0, (tl - (o.gecikme || 0)) / (o.sure || (seg.son - seg.bas)))));
    const r = { ...o, p: o.p2 ? lerp(o.p, o.p2, o.dogrusal ? Math.min(1, Math.max(0, (tl - (o.gecikme || 0)) / (o.sure || (seg.son - seg.bas)))) : u) : o.p };
    if (ad === 'ates') r.t = seg.bas + tl;
    if (o.i2 != null) r.i = o.i + (o.i2 - o.i) * u;
    if (o.s2 != null) r.s = o.s + (o.s2 - o.s) * u;
    if (o.k2 != null) r.k = o.k + (o.k2 - o.k) * u;
    out[ad] = r;
  }
  return out;
}
function genelPlan(seg, tl, tg) {
  const sh = SEN.sahneler[seg.sahne];
  const nes = nesneler(seg, sh, tl);
  const [tip, arg = ''] = (seg.plan || 'genis').split(':');
  const [A, B] = arg.split(/[>,]/);
  const pos = ad => oyuncuKonum(seg, ad, tl, nes);
  const bas = ad => { const p = pos(ad); const o = seg.oy[ad] || {}; const ot = { ...(o.durum || {}), ...((seg.durum || {})[ad] || {}) }.otur; return [p[0], p[1] + (ot ? 1.08 : 1.5) * (o.olcek || 1), p[2]]; };
  const taraf = sh.taraf || 1;
  const yonVarsay = sh.yon || [-1, 0, 0];
  let k, bul = 0, yazi = 1450, odak = [], karart = 0, ust = '';
  const dolly = (merkez, dir, d, yuk, bak, fov, o = {}) => {
    const A1 = { p: v3.add(merkez, v3.add(v3.mul(dir, d * 1.07), [0, yuk, 0])), h: bak, fov };
    const B1 = { p: v3.add(merkez, v3.add(v3.mul(dir, d * 0.96), [0, yuk, 0])), h: bak, fov: fov - 1 };
    return hareket(seg, tl, A1, B1, { el: 0.008, ...o });
  };
  const yanVek = (a, b) => { // kanonik çizgiye dik (180 derece kuralı)
    const [x, y] = [a, b].sort(); const d = v3.yatay(v3.sub(pos(y), pos(x))); return [-d[2] * taraf, 0, d[0] * taraf];
  };
  const dondur = (dir, yan, a) => v3.yatay(v3.add(v3.mul(dir, Math.cos(a)), v3.mul(yan, Math.sin(a))));
  if (tip === 'ekran') {
    const spec = SEN.ekranlar[arg];
    const z = 1 + yum(tl / 2.4) * (spec.zoom ?? 0.12);
    const cx = spec.cx || 540, cy = spec.cy || 1100;
    const pp = pos(spec.kim || 'mert') || [0, 0, 0];
    const kb = sh.ekranKam || { p: [pp[0], pp[1] + 1.5, pp[2]], h: v3.add(pp, v3.add(v3.mul(yonVarsay, 3), [0, -0.8, -2])) };
    k = hareket(seg, tl, { ...kb, fov: 45 }, { ...kb, fov: 45 }, { el: 0.03 });
    const ra = Math.sin(tg * 1.1) * 0.8, dx = Math.sin(tg * 1.4) * 6, dy = Math.sin(tg * 1.9 + 1) * 5;
    ust = `<g transform="translate(${dx.toFixed(1)},${dy.toFixed(1)}) rotate(${ra.toFixed(2)} 540 1100)"><g transform="translate(${cx},${cy}) scale(${z.toFixed(4)}) translate(${-cx},${-cy})">${ekranCiz(spec, tl)}</g></g>`;
    if (YATAY) { const s = H / 1920 * (spec.yOlcek || 1.02); ust = `<g transform="translate(${(W - 1080 * s) / 2 + (spec.yx || 0)},${(H - 1920 * s) / 2 + (spec.yy || 40)}) scale(${s.toFixed(4)})">${ust}</g>`; }
    return { kamera: k, karakterler: [], bulanik: 16, hepsiBulanik: true, karart: 0.45, ust, yazi: 1870, gunduz: !!sh.gunduz, zaman: zamanAl(seg, sh, tl), ...nesneObj(nes) };
  }
  if (tip === 'ozel' || seg.kam) {
    const c = seg.kam;
    k = hareket(seg, tl, { p: c.p, h: c.h, fov: c.fov || 40 }, { p: c.p2 || c.p, h: c.h2 || c.h, fov: c.fov2 || c.fov || 40 }, { el: c.el ?? 0.01, salla: c.salla, yatik: c.yatik, sure: c.sure });
    odak = c.odak || (A ? [A] : []); bul = c.bulanik ?? (odak.length ? 6 : 0); yazi = c.yazi || 1450;
  } else if (tip === 'genis') {
    const g = sh.genis;
    if (g) k = hareket(seg, tl, { p: g.p, h: g.h, fov: g.fov || 46 }, { p: g.p2 || g.p, h: g.h2 || g.h, fov: g.fov2 || g.fov || 46 }, { el: 0.005 });
    else {
      const ads = Object.keys(seg.oy).filter(a => !seg.oy[a].gizli); const c = ads.map(pos).reduce((s, p) => v3.add(s, v3.mul(p, 1 / ads.length)), [0, 0, 0]);
      k = dolly(c, dondur(yonVarsay, [-yonVarsay[2], 0, yonVarsay[0]], 0.5 * taraf), 6.5, 3.2, v3.add(c, [0, 1, 0]), 44, { el: 0.005 });
    }
    yazi = 1250;
  } else if (tip === 'yakin' || tip === 'orta' || tip === 'cokyakin' || tip === 'telefon') {
    const bakA = (seg.oy[A] || {}).bak, bakP = bakA && bakA !== 'kamera' ? (Array.isArray(bakA) ? bakA : pos(bakA)) : null;
    const dir0 = B ? v3.yatay(v3.sub(pos(B), pos(A))) : bakP ? v3.yatay(v3.sub(bakP, pos(A))) : yonVarsay;
    const yan = B ? yanVek(A, B) : [-dir0[2] * taraf, 0, dir0[0] * taraf];
    const P = { yakin: [1.5, 0.28, 36, 0.02, 8], orta: [2.3, 0.4, 38, -0.3, 5], cokyakin: [0.95, 0.15, 34, 0.02, 10], telefon: [1.7, 0.75, 38, -0.12, 7] }[tip];
    const dir = dondur(dir0, yan, P[1]);
    const h = bas(A); const bak = [h[0], h[1] + P[3], h[2]];
    k = dolly([h[0], h[1], h[2]], dir, P[0], P[3] + (tip === 'telefon' ? 0.12 : 0), bak, P[2]);
    odak = [A]; bul = P[4]; yazi = tip === 'cokyakin' ? 1580 : 1500; if (tip === 'cokyakin') karart = 0.25;
    if (tip === 'telefon') ust = telIsik(560, 1150, 380);
  } else if (tip === 'omuz') {
    const dir = v3.yatay(v3.sub(pos(B), pos(A)));
    const yan = yanVek(A, B), hA = bas(A), hB = bas(B);
    const p1 = v3.add(v3.add(hA, v3.mul(dir, YATAY ? -1.45 : -0.9)), v3.add(v3.mul(yan, YATAY ? 0.62 : 0.45), [0, 0.12, 0]));
    const p2 = v3.add(v3.add(hA, v3.mul(dir, YATAY ? -1.3 : -0.75)), v3.add(v3.mul(yan, YATAY ? 0.6 : 0.42), [0, 0.1, 0]));
    k = hareket(seg, tl, { p: p1, h: hB, fov: 36 }, { p: p2, h: hB, fov: 35 }, { el: 0.008 });
    odak = [B]; bul = 7;
  } else if (tip === 'iki') {
    const pa = pos(A), pb = pos(B), m = v3.mul(v3.add(pa, pb), 0.5);
    const ayr = Math.hypot(pa[0] - pb[0], pa[2] - pb[2]);
    let yan = yanVek(A, B); const dd = Math.max(4.6, ayr * 2.2 + 3);
    const [sx0, sx1] = sh.sinir || [-5.8, 6.2];
    const icinde = y => { const x = m[0] + y[0] * dd; return x >= sx0 && x <= sx1; };
    if (!icinde(yan) && icinde(v3.mul(yan, -1))) yan = v3.mul(yan, -1);
    k = dolly([m[0], m[1] + 1.35, m[2]], yan, dd, 0.05, [m[0], m[1] + 1.3, m[2]], 40);
    odak = [A, B]; bul = 2;
  } else if (tip === 'takip' || tip === 'takip_arka') {
    const mo = nes.motor, kaynak = (sh.nesne || {}).motor, sm = seg.nesne && seg.nesne.motor || kaynak;
    const dir = v3.yatay(v3.sub(sm.p2 || [sm.p[0], 0, sm.p[2] + 1], sm.p));
    const yan = [-dir[2], 0, dir[0]];
    const ofs = tip === 'takip' ? v3.add(v3.mul(dir, 2.6), v3.mul(yan, 0.9 * taraf)) : v3.add(v3.mul(dir, -3.0), v3.mul(yan, 0.45 * taraf));
    const p = v3.add(v3.add(mo.p, ofs), [0, tip === 'takip' ? 1.45 : 1.7, 0]);
    const bk = tip === 'takip' ? v3.add(mo.p, [0, 1.2, 0]) : v3.add(v3.add(mo.p, v3.mul(dir, 3)), [0, 1.1, 0]);
    k = hareket(seg, tl, { p, h: bk, fov: 42 }, { p, h: bk, fov: 42 }, { el: 0.02, salla: 0.006 });
    odak = [A]; bul = tip === 'takip' ? 4 : 2; yazi = 1500;
  }
  if (YATAY && !(tip === 'ozel' || seg.kam) && ['yakin', 'orta', 'cokyakin', 'omuz', 'telefon'].includes(tip)) {
    const ozne = tip === 'omuz' ? B : A, diger = tip === 'omuz' ? A : B;
    const f = v3.sub(k.h, k.p), d = Math.hypot(...f), r = v3.yatay([-f[2], 0, f[0]]);
    const yariY = d * Math.tan(k.fov * Math.PI / 360), yariX = yariY * W / H;
    let yon = 0;
    if (diger && pos(diger)) yon = Math.sign(v3.sub(pos(diger), pos(ozne))[0] * r[0] + v3.sub(pos(diger), pos(ozne))[2] * r[2]);
    else { const bk = (seg.oy[ozne] || {}).bak; const bp = bk && bk !== 'kamera' ? (Array.isArray(bk) ? bk : pos(bk)) : null; if (bp) { const q = v3.sub(bp, pos(ozne)); yon = Math.sign(q[0] * r[0] + q[2] * r[2]); } }
    if (!yon) yon = (seg.id || '').length % 2 ? 1 : -1;
    const kay = yariX / 3 * (seg.ucte ?? 1);
    k.h = v3.add(k.h, v3.mul(r, yon * kay)); k.h[1] -= yariY * (tip === 'orta' ? 0.13 : tip === 'omuz' ? 0.1 : 0.24);
  }
  if (!(tip === 'ozel' || seg.kam) && tip !== 'genis') { const [sx0, sx1, sz0 = -1e9, sz1 = 1e9] = sh.sinir || [-5.8, 6.2]; k.p[0] = Math.min(sx1, Math.max(sx0, k.p[0])); k.p[2] = Math.min(sz1, Math.max(sz0, k.p[2])); }
  // karakterler
  const liste = [];
  for (const [ad, o] of Object.entries(seg.oy)) {
    if (o.gizli) continue;
    const p = pos(ad); if (!p) continue;
    const dk = Math.hypot(k.p[0] - p[0], k.p[2] - p[2]);
    if (dk < 0.55) continue;
    let arka = o.arka;
    if (arka == null && o.bak) {
      const hedef = o.bak === 'kamera' ? null : (Array.isArray(o.bak) ? o.bak : pos(o.bak));
      if (hedef) { const f = v3.yatay(v3.sub(hedef, p)), c = v3.yatay(v3.sub(k.p, p)); arka = f[0] * c[0] + f[2] * c[2] < -0.25; }
    }
    const tekD = (seg.durum || {})[ad] || {};
    const durum = { ...(o.durum || {}), ...tekD, ...(arka ? { arka: true } : {}), ...(o.yuru ? { adim: tl * 1.0 } : {}) };
    if (durum.sallama === 'el') durum.sallama = Math.sin(tg * 9);
    if (YATAY && !durum.arka && !durum.otur && !o.motorda && (!durum.kollar || durum.kollar === 'yanda') && seg.jest !== false && O.konusuyor(seg, ad, tg)) {
      const hs = [...(seg.id || 'x')].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 7;
      if (hs < 4) { durum.kollar = hs === 0 ? 'ikianlat' : 'anlat'; const u = tg - seg.konusma[0], kalan = seg.konusma[1] - tg; durum.sallama = Math.sin(tg * 3.1) * 0.8 * Math.min(1, u / 0.3, kalan / 0.3); }
    }
    const yakin = odak.includes(ad) && (tip === 'yakin' || tip === 'cokyakin' || tip === 'telefon' || o.motorda || (seg.kam && seg.kam.yakin));
    liste.push(kr(ad, p, seg, tg, k, { odak: odak.includes(ad), kirp: (yakin || o.motorda) ? UST_KIRP : undefined, ton: o.ton || seg.ton || sh.ton || (nes.ates ? '#ffe2c8' : sh.gunduz ? '#ffffff' : '#f4f0f6'),
      olcek: o.olcek, durum, ifade: tekD.ifade, agiz: tekD.agiz, kafaAci: tekD.kafaAci }));
  }
  const odakNesne = (seg.odakNesne || sh.odakNesne || []).concat(tip.startsWith('takip') ? ['motor'] : []);
  return { kamera: k, karakterler: liste, bulanik: seg.bulanik ?? bul, karart: seg.karart ?? karart, ust: ust + (seg.konfeti ? O.konfeti(tg) : ''), yazi, odakNesne, gunduz: !!sh.gunduz, zaman: zamanAl(seg, sh, tl), ...nesneObj(nes) };
}
const zamanAl = (seg, sh, tl) => (seg.karanlik != null && tl >= seg.karanlik) ? 'karanlik' : (seg.zaman || sh.zaman || (sh.gunduz ? 'gunduz' : 'gece'));
function nesneObj(n) {
  const r = {};
  if (n.sedan) r.sedan = { p: n.sedan.p, yon: n.sedan.yon ?? 0 };
  if (n.motor) r.motor = { p: n.motor.p, yon: n.motor.yon || 0, yatik: n.motor.yatik || 0 };
  if (n.ates && (n.ates.s ?? 1) > 0.02) r.ates = { p: n.ates.p, s: n.ates.s ?? 1, t: n.ates.t };
  if (n.far) r.far = { p: n.far.p, i: n.far.i ?? 40, hale: n.far.hale || 6 };
  if (n.bidon) r.bidon = { p: n.bidon.p };
  if (n.limuzin) r.limuzin = { p: n.limuzin.p, yon: n.limuzin.yon || 0, far: n.limuzin.far };
  if (n.kafe) r.kafeAcik = true;
  if (n.kepenk) r.kepenk = n.kepenk.k ?? 1;
  if (n.cayTabela) r.cayTabela = true;
  if (n.tabure) r.tabure = true;
  return r;
}

const DEFS = `<defs><radialGradient id="vny" cx="0.5" cy="0.45" r="0.78"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#05040f" stop-opacity="0.5"/></radialGradient></defs>`;
function kareDurumu(i) {
  const tg = i / FPS;
  const seg = Z.segler.find(s => tg >= s.bas && tg < s.son) || Z.segler[Z.segler.length - 1];
  const tl = tg - seg.bas;
  if (seg.plan === 'kart') {
    return { sadeceUst: true, ust: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${O.kartSVG(seg, tl).ic}</svg>` };
  }
  const d = SEN.sahneler ? genelPlan(seg, tl, tg) : PLAN[seg.plan](seg, tl, tg);
  if (d.flas) d.ust = (d.ust || '') + d.flas;
  if (seg.flas && tl < 0.25) d.ust = (d.ust || '') + `<rect width="${W}" height="${H}" fill="#fff" opacity="${(1 - tl / 0.25).toFixed(3)}"/>`;
  let gir = tl < 0.08 ? `<rect width="${W}" height="${H}" fill="#000" opacity="${(0.5 * (1 - tl / 0.08)).toFixed(3)}"/>` : '';
  if (YATAY) {
    const si = Z.segler.indexOf(seg);
    const onceki = Z.segler.slice(0, si).reverse().find(s => s.plan !== 'kart'), sonraki = Z.segler.slice(si + 1).find(s => s.plan !== 'kart');
    const sure = seg.son - seg.bas;
    let kar = 0;
    if (onceki && onceki.sahne !== seg.sahne && seg.gecis !== 'kesme') kar = Math.max(kar, 1 - tl / 0.45);
    if (Z.segler[si - 1] && Z.segler[si - 1].plan === 'kart') kar = Math.max(kar, 1 - tl / 0.45);
    if (sonraki && sonraki.sahne !== seg.sahne && sonraki.gecis !== 'kesme') kar = Math.max(kar, 1 - (sure - tl) / 0.35);
    gir = kar > 0 ? `<rect width="${W}" height="${H}" fill="#000" opacity="${Math.min(1, kar).toFixed(3)}"/>` : '';
  }
  let ek = '';
  const yagmur = seg.yagmur ?? (SEN.sahneler && SEN.sahneler[seg.sahne] || {}).yagmur;
  if (yagmur) {
    ek += `<rect width="${W}" height="${H}" fill="#3a4a7a" opacity="0.16"/>`;
    for (let i = 0; i < 140; i++) { const r1 = (i * 0.618034) % 1, r2 = (i * 0.414214) % 1, hz = 1400 + r2 * 900;
      const x = (r1 * (W + 300) + tg * 160) % (W + 300) - 150, y = ((r2 * H + tg * hz) % (H + 200)) - 100;
      ek += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x - 9).toFixed(1)}" y2="${(y + 48 + r1 * 30).toFixed(1)}" stroke="#cfe0ff" stroke-width="${(1.5 + r2 * 1.6).toFixed(1)}" opacity="${(0.25 + r1 * 0.35).toFixed(2)}"/>`; }
  }
  if (seg.tanit) {
    const a = Math.min(yum((tl - 0.3) / 0.35), 1 - yum((tl - 3.9) / 0.35));
    if (a > 0) { const x = 70 - (1 - a) * 60, y = H - 220;
      ek += `<g opacity="${a.toFixed(3)}" transform="translate(${x.toFixed(1)},${y})"><rect x="0" y="0" width="12" height="96" fill="${seg.tanit.renk || '#e8732a'}"/>
        <text x="30" y="46" font-family="Inter" font-weight="900" font-size="48" fill="#fff" stroke="#0b0a10" stroke-width="8" paint-order="stroke" letter-spacing="2">${seg.tanit.ad}</text>
        <text x="32" y="86" font-family="Inter" font-weight="700" font-size="28" fill="#ffd23f" stroke="#0b0a10" stroke-width="6" paint-order="stroke">${seg.tanit.alt}</text></g>`; }
  }
  if (seg.baslik) {
    const b = seg.baslik, bs = b.bas || 0, a = Math.min(yum((tl - bs) / 0.6), 1 - yum((tl - (b.bit || (seg.son - seg.bas) - 0.6)) / 0.6));
    if (a > 0) { const z = 0.94 + 0.06 * yum((tl - bs) / 1.2);
      ek += `<rect width="${W}" height="${H}" fill="#05040c" opacity="${(a * 0.35).toFixed(3)}"/><g opacity="${a.toFixed(3)}" transform="translate(${W / 2},${H / 2 - 20}) scale(${z.toFixed(4)})">
        <text x="0" y="0" text-anchor="middle" font-family="Inter" font-weight="900" font-size="150" fill="#fff" stroke="#1b1410" stroke-width="16" paint-order="stroke" letter-spacing="10">${b.metin}</text>
        <rect x="-260" y="40" width="520" height="8" rx="4" fill="#e8732a"/>
        <text x="0" y="110" text-anchor="middle" font-family="Inter" font-weight="800" font-size="46" fill="#ffd23f" stroke="#1b1410" stroke-width="8" paint-order="stroke" letter-spacing="8">${b.alt || ''}</text></g>`; }
  }
  if (YATAY && SEN.filigran) ek += `<text x="${W - 36}" y="52" text-anchor="end" font-family="Inter" font-weight="800" font-size="26" fill="#fff" opacity="0.55" stroke="#000" stroke-width="3" paint-order="stroke">${SEN.filigran}</text>`;
  d.ust = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${DEFS}${d.ust || ''}<rect width="${W}" height="${H}" fill="url(#vny)"/>${ek}${gir}${O.altyazi(seg, tg, d.yazi)}</svg>`;
  return d;
}

(async () => {
  const rd = path.join(BOLUM, 'render3d'); fs.mkdirSync(rd, { recursive: true });
  const PORT = 8770 + (parseInt(argVal('--port') || '0'));
  const srv = await sunucu(PORT);
  const NT = parseInt(argVal('--tarayici') || '1');
  const tarayicilar = await Promise.all(Array.from({ length: NT }, () => chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })));
  const browser = { close: () => Promise.all(tarayicilar.map(b => b.close())) };
  let sayac = 0;
  const yeniSayfa = async () => {
    const p = await tarayicilar[(sayac++) % NT].newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    p.on('pageerror', e => console.log('SAYFA HATASI', e.message));
    await p.goto(`http://127.0.0.1:${PORT}/sahne3d/index.html?w=${W}&h=${H}`);
    await p.waitForFunction('window.hazir === true', null, { timeout: 180000 });
    return p;
  };
  const ciz1 = async (p, i) => { await p.evaluate(d => window.kare(d), kareDurumu(i)); return p.screenshot({ type: 'jpeg', quality: 90 }); };
  const oniz = argVal('--onizleme');
  if (oniz) {
    const p = await yeniSayfa();
    for (const ts of oniz.split(',')) fs.writeFileSync(path.join(rd, `oniz_${ts}.jpg`), await ciz1(p, Math.round(parseFloat(ts) * FPS)));
    await browser.close(); srv.close(); console.log('önizleme tamam'); return;
  }
  const ISCI = parseInt(argVal('--isci') || '3');
  const parca = Math.ceil(Z.NKARE / ISCI);
  const t0 = Date.now(); let bitti = 0;
  await Promise.all(Array.from({ length: ISCI }, async (_, w) => {
    const a = w * parca, b = Math.min(Z.NKARE, a + parca);
    const p = await yeniSayfa();
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(FPS), path.join(rd, `parca${w}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = a; i < b; i++) {
      const buf = await ciz1(p, i);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (++bitti % 100 === 0) console.log(`${bitti}/${Z.NKARE} kare, ${((Date.now() - t0) / 1000).toFixed(0)} sn`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }));
  await browser.close(); srv.close();
  fs.writeFileSync(path.join(rd, 'liste.txt'), Array.from({ length: ISCI }, (_, w) => `file 'parca${w}.mp4'`).join('\n'));
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(rd, 'liste.txt'), '-c', 'copy', path.join(rd, 'video.mp4')], { stdio: 'inherit' });
  O.sesMiks(Z, path.join(rd, 'ses.m4a'));
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', path.join(rd, 'video.mp4'), '-i', path.join(rd, 'ses.m4a'), '-c', 'copy', '-shortest', '-movflags', '+faststart', path.join(BOLUM, 'bolum.mp4')], { stdio: 'inherit' });
  console.log('bitti:', path.join(BOLUM, 'bolum.mp4'), Z.TOPLAM.toFixed(1), 'sn,', ((Date.now() - t0) / 1000).toFixed(0), 'sn sürdü');
})();
