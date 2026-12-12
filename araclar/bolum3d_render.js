// 3D bölüm render: node araclar/bolum3d_render.js bolum1 [--onizleme t1,t2] [--isci 3]
const fs = require('fs'), path = require('path'), { spawn, spawnSync } = require('child_process');
const { chromium } = require('playwright');
const { ciz } = require('../karakterler/karakter');
const { telefon, EKRAN } = require('../mekanlar/telefon');
const O = require('./ortak');
const sunucu = require('./sunucu');
const { FPS, W, H, yum } = O;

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
const telIsik = (x, y, r) => `<defs><radialGradient id="ti"><stop offset="0" stop-color="#9fd6ff" stop-opacity="0.35"/><stop offset="1" stop-color="#9fd6ff" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#ti)" style="mix-blend-mode:screen"/>`;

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

const DEFS = `<defs><radialGradient id="vny" cx="0.5" cy="0.45" r="0.78"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#05040f" stop-opacity="0.5"/></radialGradient></defs>`;
function kareDurumu(i) {
  const tg = i / FPS;
  const seg = Z.segler.find(s => tg >= s.bas && tg < s.son) || Z.segler[Z.segler.length - 1];
  const tl = tg - seg.bas;
  if (seg.plan === 'kart') {
    return { sadeceUst: true, ust: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${O.kartSVG(seg, tl).ic}</svg>` };
  }
  const d = PLAN[seg.plan](seg, tl, tg);
  const gir = tl < 0.08 ? `<rect width="${W}" height="${H}" fill="#000" opacity="${(0.5 * (1 - tl / 0.08)).toFixed(3)}"/>` : '';
  d.ust = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${DEFS}${d.ust || ''}<rect width="${W}" height="${H}" fill="url(#vny)"/>${gir}${O.altyazi(seg, tg, d.yazi)}</svg>`;
  return d;
}

(async () => {
  const rd = path.join(BOLUM, 'render3d'); fs.mkdirSync(rd, { recursive: true });
  const srv = await sunucu(8770);
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const yeniSayfa = async () => {
    const p = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    p.on('pageerror', e => console.log('SAYFA HATASI', e.message));
    await p.goto('http://127.0.0.1:8770/sahne3d/index.html');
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
