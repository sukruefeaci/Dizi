// 3D gece sokağı. Birim: metre. Cadde z ekseni boyunca uzanır; büfe sağ kaldırımda (x=+6.5 cephe), z≈0.
import * as THREE from 'three';

const INK = '#1b1410';
let seed = 12345;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const sec = a => a[Math.floor(rnd() * a.length)];

const GRAD = (() => {
  const d = new Uint8Array([90, 170, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const mat = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: GRAD, ...o });
const CIZGI = new THREE.LineBasicMaterial({ color: 0x1b1410 });

function tuval(w, h, f) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); f(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function kenarli(mesh, esik = 30) {
  const l = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, esik), CIZGI);
  mesh.add(l); return mesh;
}
function kutu(w, h, d, m, x, y, z, kenar = true) {
  const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  k.position.set(x, y, z);
  return kenar ? kenarli(k) : k;
}

// ---------- CEPHE DOKUSU ----------
const DUKKAN = ['KÖŞE FIRIN', 'ECZANE', 'BERBER', 'TERZİ', 'KIRTASİYE', 'LOKANTA', 'ÇİÇEKÇİ', 'NALBUR', 'KASAP', 'TEKEL'];
function cephe(wM, hM, renk, opt = {}) {
  const ppm = Math.min(56, 1024 / wM);
  const W = Math.round(wM * ppm), H = Math.round(hM * ppm);
  const katH = 3.1, zemin = opt.zemin ?? 3.4;
  const pencereler = [];
  const harita = tuval(W, H, (g) => {
    g.fillStyle = renk; g.fillRect(0, 0, W, H);
    // sıva lekeleri
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(0,0,0,${0.03 + rnd() * 0.05})`; g.fillRect(rnd() * W, rnd() * H, 3 + rnd() * 14, 2 + rnd() * 3); }
    g.strokeStyle = INK; g.lineWidth = 3;
    // kat kornişleri
    for (let y = zemin; y < hM - 1; y += katH) { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, H - y * ppm - 6, W, 8); }
    // pencereler
    const nP = Math.max(2, Math.floor(wM / 2.3));
    const aralik = wM / nP;
    for (let y = zemin + 0.7; y + 1.7 < hM - 0.5; y += katH) {
      for (let i = 0; i < nP; i++) {
        const x = (i + 0.5) * aralik - 0.6;
        const px = x * ppm, py = H - (y + 1.7) * ppm, pw = 1.2 * ppm, ph = 1.7 * ppm;
        const yanik = rnd() < 0.5;
        pencereler.push([px, py, pw, ph, yanik]);
        g.fillStyle = '#5d5470'; g.fillRect(px - 6, py - 6, pw + 12, ph + 12); g.strokeRect(px - 6, py - 6, pw + 12, ph + 12);
        if (yanik) {
          const gr = g.createLinearGradient(0, py, 0, py + ph); gr.addColorStop(0, '#ffe9a8'); gr.addColorStop(1, '#f0a654');
          g.fillStyle = gr;
        } else g.fillStyle = '#1d2236';
        g.fillRect(px, py, pw, ph); g.strokeRect(px, py, pw, ph);
        if (yanik && rnd() < 0.7) { g.fillStyle = 'rgba(190,100,60,0.75)'; g.beginPath(); g.moveTo(px, py); g.lineTo(px + pw * 0.33, py); g.quadraticCurveTo(px + pw * 0.2, py + ph / 2, px + pw * 0.3, py + ph); g.lineTo(px, py + ph); g.fill(); }
        if (!yanik) { g.strokeStyle = '#3a4262'; g.beginPath(); g.moveTo(px + 6, py + ph - 8); g.lineTo(px + pw * 0.5, py + 10); g.stroke(); g.strokeStyle = INK; }
        g.beginPath(); g.moveTo(px + pw / 2, py); g.lineTo(px + pw / 2, py + ph); g.moveTo(px, py + ph * 0.38); g.lineTo(px + pw, py + ph * 0.38); g.stroke();
        g.fillStyle = '#6b6380'; g.fillRect(px - 10, py + ph + 6, pw + 20, 8); g.strokeRect(px - 10, py + ph + 6, pw + 20, 8);
      }
    }
    // zemin kat
    if (!opt.zeminYok) {
      g.fillStyle = 'rgba(30,25,45,0.55)'; g.fillRect(0, H - zemin * ppm, W, zemin * ppm);
      const dw = Math.min(wM - 1, 4.5);
      const dx = (wM - dw) / 2;
      const ad = opt.dukkan || sec(DUKKAN);
      const kepenk = rnd() < 0.45;
      const sx = dx * ppm, sy = H - 2.8 * ppm, sW = dw * ppm, sH = 2.6 * ppm;
      if (kepenk) {
        g.fillStyle = '#6a6d7c'; g.fillRect(sx, sy, sW, sH);
        g.strokeStyle = '#4c4f5c'; for (let y = sy + 8; y < sy + sH; y += 12) { g.beginPath(); g.moveTo(sx, y); g.lineTo(sx + sW, y); g.stroke(); }
        g.strokeStyle = INK; g.strokeRect(sx, sy, sW, sH);
        g.strokeStyle = '#d65a7a'; g.lineWidth = 5; g.beginPath(); g.moveTo(sx + 30, sy + 60); g.bezierCurveTo(sx + 70, sy + 20, sx + 120, sy + 90, sx + 170, sy + 50); g.stroke(); g.lineWidth = 3; g.strokeStyle = INK;
      } else {
        const gr = g.createLinearGradient(0, sy, 0, sy + sH); gr.addColorStop(0, '#ffe7a6'); gr.addColorStop(1, '#e9a050');
        g.fillStyle = gr; g.fillRect(sx, sy, sW, sH); g.strokeRect(sx, sy, sW, sH);
        for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(sx + sW * i / 4, sy); g.lineTo(sx + sW * i / 4, sy + sH); g.stroke(); }
        pencereler.push([sx, sy, sW, sH, true]);
      }
      // tabela
      g.fillStyle = sec(['#1f1c2c', '#2c4a3a', '#5a1f22', '#203a5a']); g.fillRect(sx, sy - 0.62 * ppm, sW, 0.5 * ppm); g.strokeRect(sx, sy - 0.62 * ppm, sW, 0.5 * ppm);
      g.fillStyle = '#ffd36e'; g.font = `900 ${Math.round(0.34 * ppm)}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(ad, sx + sW / 2, sy - 0.37 * ppm);
      // kapı
      if (dx > 0.9) { g.fillStyle = '#2a2638'; g.fillRect(0.3 * ppm, H - 2.3 * ppm, 0.9 * ppm, 2.2 * ppm); g.strokeRect(0.3 * ppm, H - 2.3 * ppm, 0.9 * ppm, 2.2 * ppm); }
    }
    // saçak
    g.fillStyle = '#3a344a'; g.fillRect(0, 0, W, 0.35 * ppm); g.strokeRect(0, 0, W, 0.35 * ppm);
    g.strokeRect(1, 1, W - 2, H - 2);
  });
  const isik = tuval(W, H, g => {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    for (const [x, y, w, h, y2] of pencereler) if (y2) { g.fillStyle = '#c98a3a'; g.fillRect(x, y, w, h); }
  });
  return { harita, isik };
}

function bina(taraf, z0, wZ, h, renk, opt = {}) {
  const d = 10;
  const { harita, isik } = cephe(wZ, h, renk, opt);
  const yuz = mat(0xffffff, { map: harita, emissive: 0xffffff, emissiveMap: isik, emissiveIntensity: 0.9 });
  const yan = mat(new THREE.Color(renk).multiplyScalar(0.7));
  const ust = mat(0x2a2638);
  // BoxGeometry yüz sırası: +x, -x, +y, -y, +z, -z
  const m = [yan, yan, ust, ust, yan, yan];
  if (taraf > 0) { m[1] = yuz; harita.wrapS = isik.wrapS = THREE.RepeatWrapping; } else m[0] = yuz;
  const k = new THREE.Mesh(new THREE.BoxGeometry(d, h, wZ), m);
  k.position.set(taraf * (6.5 + d / 2), h / 2, z0 - wZ / 2);
  kenarli(k);
  const g = new THREE.Group(); g.add(k);
  // korniş
  g.add(kutu(0.5, 0.35, wZ + 0.2, mat(0x3a344a), taraf * 6.35, h - 0.17, z0 - wZ / 2));
  // balkonlar
  if (opt.balkon) {
    const korkuluk = tuval(256, 64, (c) => { c.clearRect(0, 0, 256, 64); c.fillStyle = '#202330'; c.fillRect(0, 0, 256, 6); for (let x = 0; x < 256; x += 14) c.fillRect(x, 0, 4, 64); });
    const km = new THREE.MeshBasicMaterial({ map: korkuluk, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, color: 0x9090a0 });
    for (let y = 3.4 + 3.1; y < h - 1.5; y += 3.1) {
      const bw = wZ * 0.62;
      g.add(kutu(0.9, 0.14, bw, mat(0x4d4660), taraf * (6.5 - 0.45), y, z0 - wZ / 2));
      const on = new THREE.Mesh(new THREE.PlaneGeometry(bw, 0.9), km); on.position.set(taraf * (6.5 - 0.9), y + 0.52, z0 - wZ / 2); on.rotation.y = Math.PI / 2; g.add(on);
    }
  }
  return g;
}

// ---------- BÜFE ----------
function bufe(sahne, nesne) {
  const z0 = 5, wZ = 10, h = 16, d = 10, renk = '#5a4a5e';
  const g = new THREE.Group();
  // üst kütle
  const { harita, isik } = cephe(wZ, h - 3.3, renk, { zeminYok: true, zemin: 0.2 });
  const yuz = mat(0xffffff, { map: harita, emissive: 0xffffff, emissiveMap: isik, emissiveIntensity: 0.9 });
  const yan = mat(0x463a4c);
  const ust = new THREE.Mesh(new THREE.BoxGeometry(d, h - 3.3, wZ), [yan, yuz, yan, yan, yan, yan]);
  ust.position.set(6.5 + d / 2, 3.3 + (h - 3.3) / 2, 0); kenarli(ust); g.add(ust);
  g.add(kutu(0.5, 0.35, wZ + 0.2, mat(0x3a344a), 6.35, h - 0.17, 0));
  // zemin kat duvarları
  const duvar = mat(0x4a3c4e);
  g.add(kutu(d, 3.3, 2.8, duvar, 6.5 + d / 2, 1.65, 3.6));
  g.add(kutu(d, 3.3, 2.8, duvar, 6.5 + d / 2, 1.65, -3.6));
  g.add(kutu(d, 0.55, 4.4, duvar, 6.5 + d / 2, 3.025, 0));
  // iç oda (içten görünen)
  const icM = mat(0xd9a45c, { side: THREE.DoubleSide, emissive: 0x6a4010, emissiveIntensity: 0.6 });
  const zeminM = mat(0x8a6a4a, { side: THREE.DoubleSide });
  const duz = (w, h, m, x, y, z, rx, ry) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.set(rx, ry, 0); g.add(q); };
  duz(4.39, 2.6, icM, 9.4, 1.45, 0, 0, -Math.PI / 2);
  duz(2.9, 2.6, icM, 7.95, 1.45, 2.195, 0, Math.PI);
  duz(2.9, 2.6, icM, 7.95, 1.45, -2.195, 0, 0);
  duz(2.9, 4.39, zeminM, 7.95, 0.16, 0, -Math.PI / 2, 0);
  duz(2.9, 4.39, icM, 7.95, 2.74, 0, Math.PI / 2, 0);
  // raflar (arka duvar + yan duvarlar)
  const raf = tuval(512, 300, (c, W, H) => {
    c.fillStyle = '#f2c477'; c.fillRect(0, 0, W, H);
    const renkler = ['#d9534f', '#3e8ed0', '#f2f2f2', '#5cb85c', '#f0ad4e', '#8e5ad0'];
    for (let r = 0; r < 4; r++) {
      const y = 20 + r * 70;
      for (let i = 0; i < 12; i++) { c.fillStyle = renkler[(r * 5 + i * 3) % 6]; c.fillRect(10 + i * 41, y, 32, 46); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(10 + i * 41, y, 32, 46); }
      c.fillStyle = '#9a6a3a'; c.fillRect(0, y + 46, W, 10); c.strokeRect(0, y + 46, W, 10);
    }
  });
  const rafM = new THREE.MeshToonMaterial({ map: raf, gradientMap: GRAD, emissive: 0xffffff, emissiveMap: raf, emissiveIntensity: 0.45 });
  const arka = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 2.3), rafM); arka.position.set(9.33, 1.5, 0); arka.rotation.y = -Math.PI / 2; g.add(arka);
  for (const sd of [-1, 1]) { const y = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.3), rafM); y.position.set(7.95, 1.5, sd * 2.18); y.rotation.y = sd > 0 ? Math.PI : 0; g.add(y); }
  for (let r = 0; r < 4; r++) g.add(kutu(0.35, 0.05, 4.3, mat(0x9a6a3a), 9.15, 0.62 + r * 0.53, 0));
  // tezgah
  const tez = new THREE.Group(); tez.name = 'tezgah';
  tez.add(kutu(0.6, 1.0, 3.8, mat(0x7a4a2a), 7.2, 0.65, 0));
  tez.add(kutu(0.75, 0.07, 3.95, mat(0x8a5a30), 7.18, 1.18, 0));
  // tezgahta piyango standı
  const piy = tuval(256, 240, (c, W, H) => {
    c.fillStyle = '#f6e7b0'; c.fillRect(0, 0, W, H); c.fillStyle = '#b3261e'; c.fillRect(0, 0, W, 64);
    c.fillStyle = '#fff'; c.font = '900 40px Inter'; c.textAlign = 'center'; c.fillText('PİYANGO', W / 2, 46);
    ['#fff', '#ffe08a', '#cfe8ff'].forEach((r, i) => { c.fillStyle = r; c.fillRect(30 + i * 70, 84, 58, 130); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(30 + i * 70, 84, 58, 130); });
    c.strokeStyle = INK; c.lineWidth = 8; c.strokeRect(0, 0, W, H);
  });
  const pk = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.45), [mat(0xf6e7b0), mat(0xffffff, { map: piy }), mat(0xf6e7b0), mat(0xf6e7b0), mat(0xf6e7b0), mat(0xf6e7b0)]);
  pk.position.set(7.0, 1.42, 1.1); pk.rotation.z = 0.12; kenarli(pk); tez.add(pk);
  tez.add(kutu(0.4, 0.06, 0.55, mat(0xb9b3a3), 7.15, 1.25, 0.35));
  tez.add(kutu(0.38, 0.03, 0.5, mat(0xc9c3b4), 7.15, 1.29, 0.37));
  g.add(tez); nesne.tezgah = tez;
  // tente
  const tente = tuval(512, 128, (c, W, H) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#f1e6d2' : '#c8402f'; c.fillRect(i * 32, 0, 32, H); } });
  tente.wrapS = THREE.RepeatWrapping;
  const tm = mat(0xffffff, { map: tente, side: THREE.DoubleSide });
  const tp = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 1.1), tm);
  tp.position.set(6.05, 2.88, 0); tp.rotation.set(0, -Math.PI / 2, 0); tp.rotateX(-0.45); kenarli(tp); g.add(tp);
  const sac = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 0.28), tm); sac.position.set(5.57, 2.53, 0); sac.rotation.y = -Math.PI / 2; kenarli(sac); g.add(sac);
  // tabela
  const tab = tuval(1024, 160, (c, W, H) => {
    c.fillStyle = '#1f1c2c'; c.fillRect(0, 0, W, H); c.strokeStyle = INK; c.lineWidth = 14; c.strokeRect(0, 0, W, H);
    c.fillStyle = '#ffd36e'; c.font = '900 112px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BÜFE 24', W / 2, H / 2 + 6);
  });
  const tabM = new THREE.MeshToonMaterial({ map: tab, gradientMap: GRAD, emissive: 0xffffff, emissiveMap: tab, emissiveIntensity: 0.8 });
  const tb = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.62, 3.6), [mat(0x1f1c2c), tabM, mat(0x1f1c2c), mat(0x1f1c2c), mat(0x1f1c2c), mat(0x1f1c2c)]);
  tb.position.set(6.4, 3.65, 0); kenarli(tb); g.add(tb);
  // ışık
  const pl = new THREE.PointLight(0xffc77a, 6, 12, 1.2); pl.position.set(7.6, 2.3, 0); g.add(pl);
  const pl2 = new THREE.PointLight(0xffb85c, 2.2, 8, 1.2); pl2.position.set(5.6, 1.6, 0); g.add(pl2);
  sahne.add(g);
}

// ---------- SOKAK EŞYALARI ----------
function lamba(sahne, x, z, isikli) {
  const g = new THREE.Group();
  const m = mat(0x1f2230);
  g.add(kutu(0.12, 5.2, 0.12, m, x, 2.6 + 0.15, z));
  const yon = x > 0 ? -1 : 1;
  g.add(kutu(1.1, 0.08, 0.08, m, x + yon * 0.55, 5.3, z));
  const bas = kutu(0.5, 0.16, 0.3, mat(0x2a2d3c), x + yon * 1.05, 5.22, z); g.add(bas);
  const amp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff3c8 }));
  amp.position.set(x + yon * 1.05, 5.1, z); g.add(amp);
  const hale = new THREE.Sprite(new THREE.SpriteMaterial({ map: haleDoku(), color: 0xffd98a, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }));
  hale.scale.set(2.2, 2.2, 1); hale.position.copy(amp.position); g.add(hale);
  if (isikli) { const p = new THREE.PointLight(0xffc98a, 7, 14, 1.3); p.position.set(x + yon * 1.05, 4.9, z); g.add(p); }
  sahne.add(g);
}
let _hale;
function haleDoku() {
  if (_hale) return _hale;
  _hale = tuval(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(0.3, 'rgba(255,210,140,0.45)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  return _hale;
}

function araba(sahne, x, z, renk, yon = 0) {
  const g = new THREE.Group();
  g.add(kutu(1.8, 0.7, 4.2, mat(renk), 0, 0.6, 0));
  g.add(kutu(1.6, 0.6, 2.2, mat(renk), 0, 1.25, -0.2));
  const cam = mat(0x2a3a5a, { emissive: 0x101830 });
  g.add(kutu(1.62, 0.45, 0.05, cam, 0, 1.25, 0.92));
  g.add(kutu(1.62, 0.45, 0.05, cam, 0, 1.25, -1.32));
  for (const sx of [-1, 1]) g.add(kutu(0.05, 0.42, 1.9, cam, sx * 0.81, 1.27, -0.2, false));
  const tek = mat(0x15151a);
  for (const sx of [-0.92, 0.92]) for (const sz of [-1.35, 1.35]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.25, 16), tek); t.rotation.z = Math.PI / 2; t.position.set(sx, 0.33, sz); kenarli(t, 40); g.add(t); }
  for (const sx of [-0.6, 0.6]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.15, 0.05), new THREE.MeshBasicMaterial({ color: 0xfff1c0 })); f.position.set(sx, 0.7, 2.11); g.add(f); const s = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.15, 0.05), new THREE.MeshBasicMaterial({ color: 0x8a1a1a })); s.position.set(sx, 0.7, -2.11); g.add(s); }
  g.position.set(x, 0, z); g.rotation.y = yon; sahne.add(g); return g;
}

function agac(sahne, x, z) {
  const g = new THREE.Group();
  const govde = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 2.8, 8), mat(0x4a3324)); govde.position.y = 1.55; kenarli(govde, 40); g.add(govde);
  const ym = mat(0x2f5a3c);
  [[0, 3.6, 0, 1.2], [0.6, 3.2, 0.3, 0.9], [-0.6, 3.3, -0.2, 0.9], [0.1, 4.3, -0.1, 0.85]].forEach(([a, b, c, r]) => {
    const k = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), ym); k.position.set(a, b, c); kenarli(k, 25); g.add(k);
  });
  g.add(kutu(0.9, 0.05, 0.9, mat(0x3a3530), 0, 0.17, 0));
  g.position.set(x, 0, z); sahne.add(g);
}

function motosiklet(sahne, x, z) {
  // z eksenine paralel, ön taraf +z
  const g = new THREE.Group();
  const kirmizi = mat(0xd23a2e), siyah = mat(0x22232a);
  for (const sz of [-0.6, 0.62]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.12, 18), mat(0x17171c)); t.rotation.z = Math.PI / 2; t.position.set(0, 0.26, sz); kenarli(t, 40); g.add(t);
    const j = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.14, 12), mat(0x9aa0aa)); j.rotation.z = Math.PI / 2; j.position.set(0, 0.26, sz); g.add(j); }
  g.add(kutu(0.36, 0.3, 1.1, kirmizi, 0, 0.5, -0.05));
  g.add(kutu(0.34, 0.12, 0.7, siyah, 0, 0.74, -0.2));
  const on = kutu(0.38, 0.75, 0.22, kirmizi, 0, 0.75, 0.5); on.rotation.x = -0.25; g.add(on);
  g.add(kutu(0.7, 0.05, 0.05, siyah, 0, 1.18, 0.62));
  const far = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff4c9 })); far.position.set(0, 1.02, 0.66); g.add(far);
  const logo = tuval(256, 128, (c, W, H) => { c.fillStyle = '#1d6b70'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.fillRect(30, 34, 196, 60); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(30, 34, 196, 60); c.fillStyle = '#c45a1c'; c.font = '900 36px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('KAPINDA', W / 2, 66); });
  const yesil = mat(0x1d6b70), lm = mat(0xffffff, { map: logo });
  const kt = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.48, 0.5), [lm, lm, mat(0x17575b), yesil, yesil, yesil]); kt.position.set(0, 1.08, -0.42); g.add(kenarli(kt));
  g.position.set(x, 0, z); sahne.add(g); return g;
}

function gokyuzu(sahne) {
  const geo = new THREE.SphereGeometry(400, 32, 16);
  const renk = [], c1 = new THREE.Color(0x0f1430), c2 = new THREE.Color(0x3a3060), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = THREE.MathUtils.clamp(p.getY(i) / 400, 0, 1); const c = c2.clone().lerp(c1, Math.pow(t, 0.6)); renk.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(renk, 3));
  sahne.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })));
  const yp = [];
  for (let i = 0; i < 500; i++) { const a = rnd() * Math.PI * 2, e = 0.15 + rnd() * 1.2; yp.push(Math.cos(a) * Math.cos(e) * 380, Math.sin(e) * 380, Math.sin(a) * Math.cos(e) * 380); }
  const yg = new THREE.BufferGeometry(); yg.setAttribute('position', new THREE.Float32BufferAttribute(yp, 3));
  sahne.add(new THREE.Points(yg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8 })));
  const ay = new THREE.Mesh(new THREE.CircleGeometry(14, 32), new THREE.MeshBasicMaterial({ color: 0xf6eecf, fog: false }));
  ay.position.set(-60, 140, -330); ay.lookAt(0, 0, 0); sahne.add(ay);
}

export function kurDunya(sahne) {
  seed = 12345;
  const nesne = {};
  sahne.background = null;
  sahne.fog = new THREE.Fog(0x2a2850, 30, 120);
  gokyuzu(sahne);
  sahne.add(new THREE.HemisphereLight(0x9aa0d0, 0x40304a, 1.6));
  const ay = new THREE.DirectionalLight(0xb8c0ff, 0.7); ay.position.set(-20, 40, 10); sahne.add(ay);
  // zemin
  const asfalt = tuval(256, 256, (c, W, H) => { c.fillStyle = '#2b2c3a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 600; i++) { c.fillStyle = `rgba(90,92,110,${rnd() * 0.5})`; c.fillRect(rnd() * W, rnd() * H, 2, 2); } });
  asfalt.wrapS = asfalt.wrapT = THREE.RepeatWrapping; asfalt.repeat.set(2, 40);
  const yol = new THREE.Mesh(new THREE.PlaneGeometry(7, 170), mat(0xffffff, { map: asfalt })); yol.rotation.x = -Math.PI / 2; yol.position.set(0, 0, -55); sahne.add(yol);
  for (let z = 30; z > -140; z -= 6) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 3), new THREE.MeshToonMaterial({ color: 0xd9d4c0, gradientMap: GRAD })); s.rotation.x = -Math.PI / 2; s.position.set(0, 0.01, z); sahne.add(s); }
  const karo = tuval(256, 256, (c, W, H) => { c.fillStyle = '#57536a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#46425a'; c.lineWidth = 6; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(0, i * 64); c.lineTo(W, i * 64); c.stroke(); } for (let r = 0; r < 4; r++) for (let x = (r % 2) * 64; x <= W; x += 128) { c.beginPath(); c.moveTo(x, r * 64); c.lineTo(x, r * 64 + 64); c.stroke(); } });
  karo.wrapS = karo.wrapT = THREE.RepeatWrapping; karo.repeat.set(1.5, 85);
  for (const sd of [-1, 1]) {
    const k = new THREE.Mesh(new THREE.BoxGeometry(3, 0.15, 170), [mat(0x8a8698), mat(0x8a8698), mat(0xffffff, { map: karo }), mat(0x57536a), mat(0x8a8698), mat(0x8a8698)]);
    k.position.set(sd * 5, 0.075, -55); kenarli(k); sahne.add(k);
  }
  // binalar
  const renkler = ['#7d7090', '#6f7f9a', '#8c7466', '#76866f', '#8a6f78', '#6d6588', '#7a6a5a', '#5f7080'];
  for (const sd of [-1, 1]) {
    let z = 30;
    while (z > -140) {
      if (sd > 0 && z === 5) { bufe(sahne, nesne); z = -5; continue; }
      let w = 7 + Math.floor(rnd() * 5);
      if (sd > 0 && z > 5 && z - w < 5) w = z - 5;
      if (w >= 2) sahne.add(bina(sd, z, w, 10 + Math.floor(rnd() * 9), sec(renkler), { balkon: rnd() < 0.6 }));
      z -= w;
    }
  }
  // lambalar, arabalar, ağaçlar
  lamba(sahne, 6.0, -9, true); lamba(sahne, 6.0, 13, false); lamba(sahne, -6.0, -2, true); lamba(sahne, -6.0, -26, true); lamba(sahne, -6.0, -50, false); lamba(sahne, 6.0, -33, false); lamba(sahne, 6.0, -58, false);
  araba(sahne, -2.4, -9, 0x3e6e9a); araba(sahne, -2.4, -17, 0xb9b4a8); araba(sahne, -2.4, 7, 0x8a2a2a); araba(sahne, -2.4, -32, 0x2f5a3c); araba(sahne, 2.4, -22, 0xd9c36a, Math.PI);
  agac(sahne, -5.2, -13); agac(sahne, -5.2, -38); agac(sahne, 5.4, -15); agac(sahne, 5.4, 10);
  nesne.motor = motosiklet(sahne, 2.9, -3.4);
  // kanca sahnesi farları (görünmez başlar)
  const farlar = new THREE.Group();
  for (const sx of [-0.65, 0.65]) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfffbe8, fog: false })); f.position.x = sx; farlar.add(f);
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: haleDoku(), color: 0xfff1c4, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); h.scale.set(5, 5, 1); h.position.x = sx; farlar.add(h);
  }
  const fl = new THREE.PointLight(0xfff1c4, 0, 30, 1.0); farlar.add(fl); farlar.userData.isik = fl;
  farlar.visible = false; sahne.add(farlar); nesne.farlar = farlar; sahne.userData.farlar = farlar;

  // ---- yaya geçidi + Moda Caddesi tabelası ----
  for (let i = 0; i < 7; i++) { const z = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 0.45), new THREE.MeshToonMaterial({ color: 0xe8e4d8, gradientMap: GRAD })); z.rotation.x = -Math.PI / 2; z.position.set(0, 0.012, -27.5 - i * 0.9); sahne.add(z); }
  const tabelaD = tuval(512, 160, (c, W, H) => { c.fillStyle = '#1f4f9a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#fff'; c.lineWidth = 8; c.strokeRect(8, 8, W - 16, H - 16); c.fillStyle = '#fff'; c.font = '900 64px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MODA CAD.', W / 2, H / 2 + 4); });
  const tdM = mat(0xffffff, { map: tabelaD, emissive: 0xffffff, emissiveMap: tabelaD, emissiveIntensity: 0.3 });
  sahne.add(kutu(0.07, 2.6, 0.07, mat(0x30343c), 5.6, 1.45, -26.5));
  const td = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.38, 1.2), [tdM, tdM, mat(0x1f4f9a), mat(0x1f4f9a), mat(0x1f4f9a), mat(0x1f4f9a)]); td.position.set(5.6, 2.85, -26.5); kenarli(td); sahne.add(td);
  // ---- siyah sedan (hareketli) ----
  const sedan = araba(sahne, 2.0, -60, 0x0b0b0e, Math.PI); sedan.visible = false; nesne.sedan = sedan;
  const plakaD = tuval(256, 64, (c, W, H) => { c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, W, H); c.fillStyle = '#1f4f9a'; c.fillRect(0, 0, 34, H); c.fillStyle = '#fff'; c.font = '700 16px Inter'; c.fillText('TR', 6, 50); c.strokeStyle = '#111'; c.lineWidth = 4; c.strokeRect(2, 2, W - 4, H - 4); c.fillStyle = '#111'; c.font = '900 40px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('34 HK 2147', 145, 34); });
  for (const sz of [2.13, -2.13]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.13), new THREE.MeshBasicMaterial({ map: plakaD })); pl.position.set(0, 0.45, sz); if (sz < 0) pl.rotation.y = Math.PI; sedan.add(pl); }
  // ezik tampon (sağ ön)
  const ezik = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.32, 0.12), mat(0x2a2a30)); ezik.position.set(0.55, 0.5, 2.08); ezik.rotation.set(0.2, 0.35, 0.15); kenarli(ezik); sedan.add(ezik);
  const catlak = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.14), new THREE.MeshBasicMaterial({ color: 0x3a3a40 })); catlak.position.set(0.6, 0.7, 2.14); sedan.add(catlak);
  // ---- ateş ----
  const ates = new THREE.Group(); const atesDoku = tuval(128, 128, (c) => { const g = c.createRadialGradient(64, 70, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(0.35, 'rgba(255,170,50,0.9)'); g.addColorStop(0.7, 'rgba(230,60,20,0.5)'); g.addColorStop(1, 'rgba(200,30,10,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  for (let i = 0; i < 14; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: atesDoku, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.userData.kalici = true; ates.add(sp); }
  const atesI = new THREE.PointLight(0xff8a3a, 0, 9, 1.2); ates.add(atesI); ates.userData.isik = atesI; ates.visible = false; sahne.add(ates); nesne.ates = ates;
  // ---- Hakan'ın fırını (sol, z=-14) ----
  const firinD = tuval(512, 128, (c, W, H) => { c.fillStyle = '#5a2a14'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffd59a'; c.font = '900 64px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HAKAN FIRIN', W / 2, H / 2 + 4); });
  const fM = mat(0xffffff, { map: firinD, emissive: 0xffffff, emissiveMap: firinD, emissiveIntensity: 0.9 });
  const fs = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.6, 2.4), [fM, fM, mat(0x5a2a14), mat(0x5a2a14), mat(0x5a2a14), mat(0x5a2a14)]); fs.position.set(-6.35, 3.2, -14); kenarli(fs); sahne.add(fs);
  const fIsik = new THREE.PointLight(0xffb060, 3, 7, 1.4); fIsik.position.set(-5.6, 2.6, -14); sahne.add(fIsik);
  // ---- benzin bidonu ----
  const bidon = new THREE.Group(); bidon.add(kutu(0.32, 0.42, 0.18, mat(0xc0281e), 0, 0.21, 0)); bidon.add(kutu(0.2, 0.06, 0.05, mat(0x22232a), 0, 0.46, 0)); bidon.add(kutu(0.05, 0.1, 0.05, mat(0xe0c020), 0.12, 0.47, 0));
  bidon.visible = false; sahne.add(bidon); nesne.bidon = bidon;
  // ---- Mert'in çatı katı odası (x=200) ----
  nesne.oda = oda(sahne);
  // ---- DEVİR TESLİM ekleri ----
  devirEkleri(sahne, nesne);
  // ---- gündüz/gece ----
  nesne.zaman = zamanKur(sahne);
  return nesne;
}

function oda(sahne) {
  const g = new THREE.Group(); const X = 200;
  const duvarD = tuval(256, 256, (c, W, H) => { c.fillStyle = '#c9b48f'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(120,90,60,0.25)'; c.lineWidth = 6; for (let x = 0; x < W; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } });
  duvarD.wrapS = duvarD.wrapT = THREE.RepeatWrapping; duvarD.repeat.set(3, 2);
  const dM = mat(0xffffff, { map: duvarD, side: THREE.DoubleSide });
  const duz = (w, h, m, x, y, z, rx, ry) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(X + x, y, z); q.rotation.set(rx, ry, 0); g.add(q); return q; };
  // 4.5 x 4 oda, tavan 2.6; pencere arka duvarda (z=-2)
  duz(4.5, 2.6, dM, 0, 1.3, -2, 0, 0); duz(4.5, 2.6, dM, 0, 1.3, 2, 0, Math.PI);
  duz(4, 2.6, dM, -2.25, 1.3, 0, 0, Math.PI / 2); duz(4, 2.6, dM, 2.25, 1.3, 0, 0, -Math.PI / 2);
  const parke = tuval(256, 256, (c, W, H) => { c.fillStyle = '#8a5f3c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#6b4529'; c.lineWidth = 4; for (let y = 0; y < H; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (y / 32 % 2) * 64; x < W; x += 128) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 32); c.stroke(); } } });
  parke.wrapS = parke.wrapT = THREE.RepeatWrapping; parke.repeat.set(2, 2);
  duz(4.5, 4, mat(0xffffff, { map: parke, side: THREE.DoubleSide }), 0, 0, 0, -Math.PI / 2, 0);
  duz(4.5, 4, mat(0xe8dcc6, { side: THREE.DoubleSide }), 0, 2.6, 0, Math.PI / 2, 0);
  // pencere: şehir manzarası
  const manzara = tuval(512, 320, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#141a3a'); gr.addColorStop(1, '#3a2f5c'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { const x = i * 20, h = 60 + rnd() * 160; c.fillStyle = '#1e1b33'; c.fillRect(x, H - h, 20, h); for (let y = H - h + 8; y < H - 6; y += 14) if (rnd() < 0.4) { c.fillStyle = '#f4c66a'; c.fillRect(x + 5, y, 5, 6); } }
    c.fillStyle = '#f6eecf'; c.beginPath(); c.arc(420, 60, 26, 0, Math.PI * 2); c.fill(); });
  const pen = duz(1.8, 1.2, new THREE.MeshBasicMaterial({ map: manzara }), 0.6, 1.55, -1.99, 0, 0); pen.userData.manzara = true; g.userData.pencere = pen;
  g.add(kutu(1.9, 0.08, 0.12, mat(0xf1ebe0), X + 0.6, 2.18, -1.95)); g.add(kutu(1.9, 0.08, 0.12, mat(0xf1ebe0), X + 0.6, 0.92, -1.95));
  g.add(kutu(0.08, 1.3, 0.12, mat(0xf1ebe0), X - 0.35, 1.55, -1.95)); g.add(kutu(0.08, 1.3, 0.12, mat(0xf1ebe0), X + 1.55, 1.55, -1.95)); g.add(kutu(0.06, 1.3, 0.1, mat(0xf1ebe0), X + 0.6, 1.55, -1.95));
  // yatak
  g.add(kutu(1.1, 0.35, 2.0, mat(0x6b4a33), X - 1.6, 0.18, -0.5)); g.add(kutu(1.05, 0.15, 1.95, mat(0x3f6f9a), X - 1.6, 0.42, -0.5));
  g.add(kutu(0.7, 0.12, 0.4, mat(0xf2efe8), X - 1.6, 0.55, -1.25)); g.add(kutu(1.1, 0.8, 0.08, mat(0x6b4a33), X - 1.6, 0.6, -1.52));
  // masa + laptop + lamba
  g.add(kutu(1.3, 0.05, 0.6, mat(0x9a6a3a), X + 1.5, 0.75, 0.6)); for (const dx of [-0.6, 0.6]) for (const dz of [-0.25, 0.25]) g.add(kutu(0.05, 0.75, 0.05, mat(0x5a3a22), X + 1.5 + dx, 0.37, 0.6 + dz, false));
  const ekranD = tuval(128, 96, (c, W, H) => { c.fillStyle = '#b3261e'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = '900 16px Inter'; c.fillText('YARIN HABER', 10, 24); c.fillStyle = '#f3f4f7'; c.fillRect(8, 34, W - 16, H - 42); });
  const lp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.02), [mat(0x2a2a30), mat(0x2a2a30), mat(0x2a2a30), mat(0x2a2a30), new THREE.MeshBasicMaterial({ map: ekranD }), mat(0x2a2a30)]);
  lp.position.set(X + 1.45, 0.92, 0.45); lp.rotation.y = -0.3; kenarli(lp); g.add(lp);
  g.add(kutu(0.42, 0.02, 0.3, mat(0x2a2a30), X + 1.45, 0.785, 0.6));
  const lmb = new THREE.PointLight(0xffd59a, 3.5, 7, 1.3); lmb.position.set(X + 1.9, 1.3, 0.8); g.add(lmb);
  g.add(kutu(0.18, 0.25, 0.18, mat(0xe8c35a, { emissive: 0xe8a030, emissiveIntensity: 0.6 }), X + 1.95, 0.9, 0.85));
  // poster + kurye montu askıda
  const poster = tuval(200, 280, (c, W, H) => { c.fillStyle = '#1f2a44'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8732a'; c.beginPath(); c.arc(100, 120, 60, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.font = '900 30px Inter'; c.textAlign = 'center'; c.fillText('İSTANBUL', 100, 240); });
  duz(0.6, 0.85, mat(0xffffff, { map: poster }), -2.24, 1.6, 0.8, 0, Math.PI / 2);
  g.add(kutu(0.5, 0.7, 0.12, mat(0xe8732a), X + 2.15, 1.5, -1.2));
  const tavan = new THREE.PointLight(0xfff0d8, 2.2, 8, 1.2); tavan.position.set(X, 2.4, 0); g.add(tavan);
  sahne.add(g); return g;
}

// ================= DEVİR TESLİM =================
function tabelaDoku(metin, zemin, yazi, w = 1024, h = 200, font = 120) {
  return tuval(w, h, (c, W, H) => { c.fillStyle = zemin; c.fillRect(0, 0, W, H); c.strokeStyle = INK; c.lineWidth = 14; c.strokeRect(0, 0, W, H);
    c.fillStyle = yazi; c.font = `900 ${font}px Inter`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(metin, W / 2, H / 2 + 6); });
}
function devirEkleri(sahne, nesne) {
  // ---------- FİNCAN kafe (sol cephe, z 2.6..-3.0, +x'e bakar) ----------
  const kafe = new THREE.Group(); kafe.name = 'kafe';
  const vitrin = tuval(1024, 600, (c, W, H) => {
    c.fillStyle = '#2f5a4a'; c.fillRect(0, 0, W, H);
    const cam = (x, y, w, h) => { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffe8b0'); g.addColorStop(1, '#e8a860'); c.fillStyle = g; c.fillRect(x, y, w, h);
      // içerideki raf ve lambalar
      c.fillStyle = '#7a4a2a'; c.fillRect(x, y + h * 0.55, w, 10); for (let i = 0; i < 6; i++) { c.fillStyle = ['#f6f2ea', '#c0392b', '#2f5a4a'][i % 3]; c.fillRect(x + 20 + i * (w - 40) / 6, y + h * 0.55 - 34, 22, 34); }
      for (let i = 0; i < 3; i++) { const lx = x + (i + 0.5) * w / 3; c.strokeStyle = '#3a2a1a'; c.lineWidth = 3; c.beginPath(); c.moveTo(lx, y); c.lineTo(lx, y + 60); c.stroke(); c.fillStyle = '#fff4c8'; c.beginPath(); c.arc(lx, y + 70, 14, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#5a3a24'; c.fillRect(x, y + h - 70, w, 70); c.strokeStyle = INK; c.lineWidth = 8; c.strokeRect(x, y, w, h); };
    cam(40, 60, 380, 440); cam(604, 60, 380, 440);
    c.fillStyle = '#1f3a30'; c.fillRect(450, 110, 124, 450); c.strokeStyle = INK; c.lineWidth = 8; c.strokeRect(450, 110, 124, 450);
    c.fillStyle = '#ffe2a0'; c.fillRect(470, 140, 84, 200); c.strokeRect(470, 140, 84, 200); c.fillStyle = '#d8b44a'; c.beginPath(); c.arc(548, 360, 8, 0, 7); c.fill();
    c.fillStyle = '#f6ecd8'; c.font = '700 44px Inter'; c.textAlign = 'center'; c.fillText('KAHVE · TATLI', 230, 560); c.fillText('AÇILDI!', 794, 560);
  });
  const vM = mat(0xffffff, { map: vitrin, emissive: 0xffffff, emissiveMap: vitrin, emissiveIntensity: 0.55 });
  const on = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.2), vM); on.position.set(-6.44, 1.75, -0.2); on.rotation.y = Math.PI / 2; kenarli(on); kafe.add(on);
  const tab = tabelaDoku('FİNCAN', '#f6ecd8', '#2f5a4a', 1024, 200, 130);
  const tM = new THREE.MeshToonMaterial({ map: tab, gradientMap: GRAD, emissive: 0xffffff, emissiveMap: tab, emissiveIntensity: 0.7 });
  const tb = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.62, 3.6), [tM, tM, mat(0xf6ecd8), mat(0xf6ecd8), mat(0xf6ecd8), mat(0xf6ecd8)]); tb.position.set(-6.35, 3.72, -0.2); kenarli(tb); kafe.add(tb);
  const tenteD = tuval(512, 128, (c, W, H) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#f6ecd8' : '#2f6a52'; c.fillRect(i * 32, 0, 32, H); } });
  const tnm = mat(0xffffff, { map: tenteD, side: THREE.DoubleSide });
  const tp = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.0), tnm); tp.position.set(-5.98, 3.05, -0.2); tp.rotation.set(0, Math.PI / 2, 0); tp.rotateX(-0.45); kenarli(tp); kafe.add(tp);
  // dış masalar
  const masa = (x, z) => { const g = new THREE.Group(); g.add(kutu(0.7, 0.05, 0.7, mat(0xf2ece0), 0, 0.88, 0)); g.add(kutu(0.07, 0.75, 0.07, mat(0x2a2a30), 0, 0.5, 0, false));
    for (const sz of [-0.55, 0.55]) { g.add(kutu(0.4, 0.05, 0.4, mat(0x2f6a52), 0, 0.6, sz)); g.add(kutu(0.4, 0.45, 0.05, mat(0x2f6a52), 0, 0.85, sz + Math.sign(sz) * 0.2)); g.add(kutu(0.05, 0.45, 0.05, mat(0x2a2a30), 0, 0.37, sz, false)); }
    g.add(kutu(0.1, 0.1, 0.1, mat(0xf6f2ea), 0.1, 0.96, 0.1)); g.position.set(x, 0.15, z); return g; };
  const masalar = new THREE.Group(); masalar.add(masa(-5.0, 1.6)); masalar.add(masa(-5.0, -2.0)); kafe.add(masalar);
  const pano = tuval(256, 360, (c, W, H) => { c.fillStyle = '#2a2a2a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8a5a34'; c.lineWidth = 16; c.strokeRect(0, 0, W, H); c.fillStyle = '#fff'; c.textAlign = 'center';
    c.font = '900 46px Inter'; c.fillText('BEDAVA', W / 2, 110); c.fillText('TADIM', W / 2, 165); c.fillStyle = '#ffd23f'; c.font = '700 34px Inter'; c.fillText('ilk kahve', W / 2, 240); c.fillText('bizden ☕', W / 2, 285); });
  const pm = mat(0xffffff, { map: pano });
  const pn = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.0, 0.7), [pm, pm, mat(0x8a5a34), mat(0x8a5a34), mat(0x8a5a34), mat(0x8a5a34)]); pn.position.set(-4.25, 0.68, -0.2); pn.rotation.z = 0.12; kenarli(pn); kafe.add(pn);
  const kIsik = new THREE.PointLight(0xffc880, 4, 9, 1.3); kIsik.position.set(-5.4, 2.4, -0.2); kafe.add(kIsik);
  // kepenk (kapalıyken)
  const kepD = tuval(256, 256, (c, W, H) => { c.fillStyle = '#7a7d8a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#5c5f6c'; c.lineWidth = 4; for (let y = 6; y < H; y += 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } });
  kepD.wrapS = kepD.wrapT = THREE.RepeatWrapping; kepD.repeat.set(2, 2);
  const kafeKep = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.2), mat(0xffffff, { map: kepD })); kafeKep.position.set(-6.42, 1.75, -0.2); kafeKep.rotation.y = Math.PI / 2; kenarli(kafeKep); kafe.add(kafeKep);
  sahne.add(kafe);
  nesne.kafeAc = (a) => { kafeKep.visible = !a; masalar.visible = a; pn.visible = a; };
  nesne.kafeAc(false);

  // ---------- Nadide'nin balkonu (sol, 1. kat, z=-0.4) ----------
  const bal = new THREE.Group();
  bal.add(kutu(1.1, 0.16, 2.6, mat(0x6a5f78), -5.95, 6.42, -0.4));
  const kork = tuval(512, 128, (c) => { c.clearRect(0, 0, 512, 128); c.fillStyle = '#2a2433'; c.fillRect(0, 0, 512, 10); c.fillRect(0, 118, 512, 10); for (let x = 0; x < 512; x += 22) c.fillRect(x, 0, 6, 128); });
  const km = new THREE.MeshBasicMaterial({ map: kork, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, color: 0xb0a8c0 });
  const kp = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.95), km); kp.position.set(-5.42, 6.98, -0.4); kp.rotation.y = Math.PI / 2; bal.add(kp);
  for (const sz of [-1.3, 0.5]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.95), km); s.position.set(-5.95, 6.98, -0.4 + sz); bal.add(s); }
  for (const z of [-1.3, -0.4, 0.5]) { bal.add(kutu(0.22, 0.2, 0.26, mat(0xb4563a), -5.45, 7.55, z)); const ci = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), mat(0xd23a4a)); ci.position.set(-5.45, 7.75, z); kenarli(ci, 25); bal.add(ci);
    const yp = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 0), mat(0x3f7a4a)); yp.position.set(-5.45, 7.7, z + 0.12); bal.add(yp); }
  const balKapi = tuval(256, 400, (c, W, H) => { c.fillStyle = '#ffdca0'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(190,100,140,0.8)'; c.fillRect(0, 0, 90, H); c.fillRect(W - 70, 0, 70, H); c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(0, 0, W, H); c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.stroke(); });
  const bk = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.1), mat(0xffffff, { map: balKapi, emissive: 0xffffff, emissiveMap: balKapi, emissiveIntensity: 0.7 })); bk.position.set(-6.47, 7.55, -0.4); bk.rotation.y = Math.PI / 2; bal.add(bk);
  const bIsik = new THREE.PointLight(0xffd2a0, 2.2, 5, 1.4); bIsik.position.set(-5.6, 8.0, -0.4); bal.add(bIsik);
  sahne.add(bal);

  // ---------- büfe kepengi, kasa, gazete standı, bedava çay tabelası ----------
  const bkep = new THREE.Group(); bkep.position.set(6.47, 2.74, 0);
  const bkm = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.6), mat(0xffffff, { map: kepD, side: THREE.DoubleSide })); bkm.rotation.y = -Math.PI / 2; bkm.position.y = -1.3; kenarli(bkm); bkep.add(bkm);
  sahne.add(bkep); nesne.bufeKepenk = (k) => { bkep.visible = k > 0.01; bkep.scale.y = Math.max(0.01, k); };
  nesne.bufeKepenk(0);
  const kasa = new THREE.Group(); kasa.add(kutu(0.38, 0.22, 0.45, mat(0x3a3e48), 0, 0.11, 0)); const ke = kutu(0.06, 0.18, 0.36, mat(0x7fd0a0, { emissive: 0x3a8a5a, emissiveIntensity: 0.6 }), -0.12, 0.3, 0); ke.rotation.z = 0.4; kasa.add(ke);
  kasa.add(kutu(0.22, 0.04, 0.3, mat(0xd8d4cc), 0.06, 0.24, 0)); kasa.position.set(7.15, 1.22, -0.9); nesne.tezgah.add(kasa);
  const pos = kutu(0.12, 0.05, 0.2, mat(0x22232a), 7.1, 1.25, -1.45); nesne.tezgah.add(pos);
  const gaz = tuval(256, 256, (c, W, H) => { c.fillStyle = '#f2efe6'; c.fillRect(0, 0, W, H); for (let i = 0; i < 3; i++) { c.fillStyle = '#1b1410'; c.font = '900 30px Inter'; c.fillText(['GÜNDEM', 'SPOR', 'MODA HABER'][i], 10, 40 + i * 84); c.fillStyle = '#b3261e'; c.fillRect(10, 52 + i * 84, 150, 8); c.fillStyle = '#8a8a8a'; c.fillRect(10, 66 + i * 84, 230, 6); } });
  const gs = new THREE.Group(); gs.add(kutu(0.5, 1.1, 0.06, mat(0x2a2d3a), 0, 0.7, 0)); const gm = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.9), mat(0xffffff, { map: gaz })); gm.position.set(-0.04, 0.75, 0); gm.rotation.y = -Math.PI / 2; gm.rotation.z = 0; gs.add(gm);
  gs.position.set(6.05, 0.15, -2.15); gs.rotation.y = 0; sahne.add(gs);
  const cayT = tuval(512, 340, (c, W, H) => { c.fillStyle = '#fdf8e8'; c.fillRect(0, 0, W, H); c.strokeStyle = INK; c.lineWidth = 12; c.strokeRect(0, 0, W, H); c.textAlign = 'center'; c.fillStyle = '#c0392b'; c.font = '900 100px Inter'; c.fillText('BEDAVA', W / 2, 130); c.fillStyle = INK; c.font = '900 130px Inter'; c.fillText('ÇAY!', W / 2, 280); });
  const ct = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.66), mat(0xffffff, { map: cayT, side: THREE.DoubleSide })); ct.position.set(6.3, 1.85, 1.6); ct.rotation.y = -Math.PI / 2; ct.rotation.z = 0.05; ct.visible = false; sahne.add(ct); nesne.cayTabela = ct;
  // büfe önü çay tabureleri (d.tabure ile görünür)
  const tbr = new THREE.Group(); tbr.name = 'tabure';
  for (const z of [0.35, 1.35]) {
    tbr.add(kutu(0.42, 0.06, 0.42, mat(0x8a5a32), 3.95, 0.47, z));
    for (const [dx, dz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) tbr.add(kutu(0.04, 0.32, 0.04, mat(0x5e3c20), 3.95 + dx, 0.31, z + dz, false));
  }
  tbr.add(kutu(0.5, 0.04, 0.5, mat(0xb07a46), 3.95, 0.56, 0.85)); tbr.add(kutu(0.06, 0.4, 0.06, mat(0x5e3c20), 3.95, 0.35, 0.85, false));
  tbr.visible = false; sahne.add(tbr); nesne.tabure = tbr;

  // ---------- Tunç'un arabası ----------
  const lim = araba(sahne, 2.2, -60, 0x08080a, 0); lim.visible = false; nesne.limuzin = lim;
  lim.add(kutu(1.82, 0.04, 4.0, mat(0xc8ccd4), 0, 0.92, 0, false));
  const lp = tuval(256, 64, (c, W, H) => { c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, W, H); c.fillStyle = '#1f4f9a'; c.fillRect(0, 0, 34, H); c.fillStyle = '#fff'; c.font = '700 16px Inter'; c.fillText('TR', 6, 50); c.strokeStyle = '#111'; c.lineWidth = 4; c.strokeRect(2, 2, W - 4, H - 4); c.fillStyle = '#111'; c.font = '900 40px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('34 TNC 001', 145, 34); });
  for (const sz of [2.13, -2.13]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.13), new THREE.MeshBasicMaterial({ map: lp })); pl.position.set(0, 0.45, sz); if (sz < 0) pl.rotation.y = Math.PI; lim.add(pl); }
  const limFar = new THREE.Group();
  for (const sx of [-0.6, 0.6]) { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: haleDoku(), color: 0xfff1c4, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); h.scale.set(1.6, 1.6, 1); h.position.set(sx, 0.7, 2.2); h.userData.kalici = true; limFar.add(h); }
  const lfi = new THREE.PointLight(0xfff1c4, 6, 14, 1.2); lfi.position.set(0, 0.8, 3.2); limFar.add(lfi); lim.add(limFar); nesne.limFar = limFar;

  // ---------- plaza toplantı odası (x=400) ----------
  nesne.plaza = plaza(sahne);
  // ---------- Rıza'nın evi (x=300) ----------
  nesne.ev = rizaEvi(sahne);
}

function plaza(sahne) {
  const g = new THREE.Group(); const X = 400;
  const duz = (w, h, m, x, y, z, rx, ry) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(X + x, y, z); q.rotation.set(rx, ry, 0); g.add(q); return q; };
  const zem = tuval(256, 256, (c, W, H) => { c.fillStyle = '#5a6070'; c.fillRect(0, 0, W, H); c.strokeStyle = '#4c5260'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, H); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(W, i * 64); c.stroke(); } });
  zem.wrapS = zem.wrapT = THREE.RepeatWrapping; zem.repeat.set(4, 3);
  duz(12, 8, mat(0xffffff, { map: zem, side: THREE.DoubleSide }), 0, 0, 0, -Math.PI / 2, 0);
  duz(12, 8, mat(0xeef0f4, { side: THREE.DoubleSide }), 0, 3.0, 0, Math.PI / 2, 0);
  // cam cephe + şehir (z=-4)
  const sehir = tuval(1024, 300, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#8ab8e8'); gr.addColorStop(1, '#dfe8f2'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) { const x = i * 36 + rnd() * 10, w = 26 + rnd() * 20, h = 80 + rnd() * 190; c.fillStyle = ['#6a7a98', '#7e8eac', '#5a6a88', '#8a9ab6'][i % 4]; c.fillRect(x, H - h, w, h); c.fillStyle = 'rgba(255,255,255,0.35)'; for (let y = H - h + 8; y < H - 4; y += 12) c.fillRect(x + 4, y, w - 8, 4); } });
  duz(12, 3, new THREE.MeshBasicMaterial({ map: sehir }), 0, 1.5, -4, 0, 0);
  for (let i = -6; i <= 6; i += 2) g.add(kutu(0.08, 3, 0.08, mat(0x2a2d36), X + i, 1.5, -3.95, false));
  g.add(kutu(12, 0.08, 0.1, mat(0x2a2d36), X, 0.6, -3.95, false));
  const duvar = mat(0xdfe2e8, { side: THREE.DoubleSide });
  duz(8, 3, duvar, -6, 1.5, 0, 0, Math.PI / 2); duz(8, 3, duvar, 6, 1.5, 0, 0, -Math.PI / 2); duz(12, 3, duvar, 0, 1.5, 4, 0, Math.PI);
  // masa + sandalyeler
  g.add(kutu(1.6, 0.08, 5.0, mat(0xf4f4f6), X, 0.76, 0.2)); g.add(kutu(0.3, 0.72, 3.6, mat(0x9aa0aa), X, 0.36, 0.2));
  for (const sx of [-1.15, 1.15]) for (const z of [-1.6, 0.2, 2.0]) { g.add(kutu(0.55, 0.08, 0.55, mat(0x2a2d36), X + sx, 0.5, z)); g.add(kutu(0.08, 0.7, 0.55, mat(0x2a2d36), X + sx * 1.25, 0.85, z)); }
  for (const z of [-1.0, 0.8, 2.0]) g.add(kutu(0.3, 0.02, 0.22, mat(0xc8ccd4), X + (z > 0 ? 0.5 : -0.5), 0.81, z));
  // ekran (masanın ucu, z=-3.6 değil; yan duvar x=-6)
  const ekr = tuval(640, 360, (c, W, H) => { c.fillStyle = '#10203a'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = '900 52px Inter'; c.fillText('Q3 SİNERJİ', 30, 70); c.fillStyle = '#7ab0ff'; c.font = '700 26px Inter'; c.fillText('Müşteri deneyimi · KPI · Büyüme', 30, 110);
    c.strokeStyle = '#e8732a'; c.lineWidth = 10; c.beginPath(); c.moveTo(40, 320); c.lineTo(180, 260); c.lineTo(300, 280); c.lineTo(460, 170); c.lineTo(600, 130); c.stroke(); c.fillStyle = '#ffd23f'; c.font = '900 40px Inter'; c.fillText('↗ %300', 440, 120); });
  const em = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.35), new THREE.MeshBasicMaterial({ map: ekr })); em.position.set(X - 5.95, 1.75, 0.2); em.rotation.y = Math.PI / 2; g.add(em);
  g.add(kutu(0.05, 1.45, 2.5, mat(0x1a1a1e), X - 5.98, 1.75, 0.2));
  // bitkiler
  for (const [x, z] of [[-5.3, -3.3], [5.3, -3.3], [5.3, 3.3]]) { g.add(kutu(0.5, 0.6, 0.5, mat(0xf2f2f2), X + x, 0.3, z)); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 1), mat(0x3f7a4a)); b.position.set(X + x, 1.05, z); kenarli(b, 25); g.add(b); }
  for (const x of [-3, 0, 3]) { const l = new THREE.PointLight(0xf0f4ff, 3.2, 9, 1.2); l.position.set(X + x, 2.8, 0); g.add(l); g.add(kutu(1.6, 0.04, 0.3, mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.8 }), X + x, 2.97, 0, false)); }
  sahne.add(g); return g;
}

function rizaEvi(sahne) {
  const g = new THREE.Group(); const X = 300;
  const duz = (w, h, m, x, y, z, rx, ry) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(X + x, y, z); q.rotation.set(rx, ry, 0); g.add(q); return q; };
  const duvarD = tuval(256, 256, (c, W, H) => { c.fillStyle = '#7f9484'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,0.08)'; for (let y = 0; y < H; y += 32) for (let x = (y / 32 % 2) * 32; x < W; x += 64) { c.beginPath(); c.arc(x + 16, y + 16, 6, 0, 7); c.fill(); } });
  duvarD.wrapS = duvarD.wrapT = THREE.RepeatWrapping; duvarD.repeat.set(3, 2);
  const dM = mat(0xffffff, { map: duvarD, side: THREE.DoubleSide });
  duz(5, 2.7, dM, 0, 1.35, -2.2, 0, 0); duz(5, 2.7, dM, 0, 1.35, 2.2, 0, Math.PI); duz(4.4, 2.7, dM, -2.5, 1.35, 0, 0, Math.PI / 2); duz(4.4, 2.7, dM, 2.5, 1.35, 0, 0, -Math.PI / 2);
  const parke = tuval(256, 256, (c, W, H) => { c.fillStyle = '#7a5a3c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#5e4429'; c.lineWidth = 4; for (let y = 0; y < H; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } });
  parke.wrapS = parke.wrapT = THREE.RepeatWrapping; parke.repeat.set(2, 2);
  duz(5, 4.4, mat(0xffffff, { map: parke, side: THREE.DoubleSide }), 0, 0, 0, -Math.PI / 2, 0);
  duz(5, 4.4, mat(0xe8e0cc, { side: THREE.DoubleSide }), 0, 2.7, 0, Math.PI / 2, 0);
  const kilim = tuval(256, 192, (c, W, H) => { c.fillStyle = '#9a2a2a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e8c35a'; c.lineWidth = 8; c.strokeRect(14, 14, W - 28, H - 28); for (let i = 0; i < 5; i++) { c.fillStyle = ['#e8c35a', '#2a4a7a', '#f2ead8'][i % 3]; c.beginPath(); c.moveTo(40 + i * 44, H / 2); c.lineTo(62 + i * 44, H / 2 - 30); c.lineTo(84 + i * 44, H / 2); c.lineTo(62 + i * 44, H / 2 + 30); c.fill(); } });
  duz(2.4, 1.6, mat(0xffffff, { map: kilim }), 0.2, 0.01, 0.2, -Math.PI / 2, 0);
  // pencere: gece sokak + büfe tabelası ışığı
  const manz = tuval(512, 320, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#141a3a'); gr.addColorStop(1, '#3a2f5c'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) { c.fillStyle = '#2a2440'; c.fillRect(i * 60, 70 + (i % 3) * 20, 56, H); for (let y = 100; y < H; y += 40) if (rnd() < 0.45) { c.fillStyle = '#f4c66a'; c.fillRect(i * 60 + 14, y, 12, 16); } }
    c.fillStyle = '#ffd36e'; c.font = '900 34px Inter'; c.fillText('FİNCAN', 300, 290); });
  duz(1.6, 1.2, new THREE.MeshBasicMaterial({ map: manz }), -0.8, 1.55, -2.19, 0, 0);
  g.add(kutu(1.7, 0.07, 0.1, mat(0xeee6d6), X - 0.8, 2.18, -2.15)); g.add(kutu(1.7, 0.07, 0.1, mat(0xeee6d6), X - 0.8, 0.93, -2.15)); g.add(kutu(0.06, 1.3, 0.1, mat(0xeee6d6), X - 0.8, 1.55, -2.15));
  const perde = mat(0xc8a050); g.add(kutu(0.35, 1.6, 0.06, perde, X - 1.8, 1.5, -2.1)); g.add(kutu(0.35, 1.6, 0.06, perde, X + 0.2, 1.5, -2.1));
  // kanepe
  g.add(kutu(2.2, 0.45, 0.9, mat(0x6a4a7a), X + 0.9, 0.3, -1.55)); g.add(kutu(2.2, 0.6, 0.25, mat(0x5a3a6a), X + 0.9, 0.75, -1.95)); for (const sx of [-1.05, 1.05]) g.add(kutu(0.2, 0.35, 0.9, mat(0x5a3a6a), X + 0.9 + sx, 0.65, -1.55));
  g.add(kutu(0.6, 0.06, 0.6, mat(0xf2ead8), X + 0.9, 0.56, -1.4)); // dantel örtü
  // sehpa + defter + anahtar
  g.add(kutu(0.9, 0.06, 0.55, mat(0x6a4529), X + 0.9, 0.45, -0.5)); for (const dx of [-0.38, 0.38]) g.add(kutu(0.05, 0.42, 0.05, mat(0x4a301c), X + 0.9 + dx, 0.22, -0.5, false));
  g.add(kutu(0.25, 0.04, 0.32, mat(0x6a3a24), X + 0.75, 0.5, -0.5)); g.add(kutu(0.08, 0.01, 0.12, mat(0xd8b44a), X + 1.1, 0.49, -0.45, false));
  // eski tv + duvar saati + fotoğraf
  g.add(kutu(0.6, 0.7, 0.6, mat(0x5a4a3a), X - 2.1, 0.35, 0.8)); g.add(kutu(0.55, 0.45, 0.5, mat(0x2a2a30), X - 2.05, 0.95, 0.8));
  const tvE = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.32), new THREE.MeshBasicMaterial({ color: 0x3a5a7a })); tvE.position.set(X - 1.79, 0.97, 0.8); tvE.rotation.y = Math.PI / 2; g.add(tvE);
  const saat = tuval(128, 128, (c) => { c.fillStyle = '#f6f0e0'; c.beginPath(); c.arc(64, 64, 58, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 24); c.moveTo(64, 64); c.lineTo(92, 74); c.stroke(); });
  duz(0.45, 0.45, new THREE.MeshBasicMaterial({ map: saat, transparent: true }), 1.0, 2.1, -2.18, 0, 0);
  const foto = tuval(200, 160, (c, W, H) => { c.fillStyle = '#e8d8b0'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8402f'; c.fillRect(30, 40, 140, 30); c.fillStyle = '#5a4a5e'; c.fillRect(30, 70, 140, 70); c.fillStyle = '#ffd36e'; c.font = '900 22px Inter'; c.fillText('BÜFE 24', 52, 34); c.fillStyle = '#7a5a3c'; c.fillRect(85, 90, 30, 50); c.strokeStyle = '#6a4a2a'; c.lineWidth = 14; c.strokeRect(0, 0, W, H); });
  duz(0.6, 0.48, mat(0xffffff, { map: foto }), 2.48, 1.7, -0.6, 0, -Math.PI / 2);
  // lambader
  g.add(kutu(0.05, 1.5, 0.05, mat(0x2a2a30), X - 2.0, 0.75, -1.7, false)); const ab = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 0.35, 12), mat(0xf2d8a0, { emissive: 0xe8a040, emissiveIntensity: 0.7 })); ab.position.set(X - 2.0, 1.6, -1.7); kenarli(ab, 40); g.add(ab);
  const l1 = new THREE.PointLight(0xffc880, 3.4, 7, 1.3); l1.position.set(X - 1.9, 1.7, -1.4); g.add(l1);
  const l2 = new THREE.PointLight(0x9ab0ff, 0.9, 5, 1.3); l2.position.set(X - 0.8, 1.6, -1.6); g.add(l2);
  sahne.add(g); return g;
}

function zamanKur(sahne) {
  const isiklar = [], emis = [], haleler = [], gece = [];
  sahne.traverse(o => {
    if (o.isPointLight) isiklar.push([o, o.intensity]);
    if (o.isHemisphereLight) sahne.userData.hemi = o;
    if (o.isDirectionalLight) sahne.userData.gunes = o;
    if (o.isSprite && o.material.blending === THREE.AdditiveBlending) haleler.push(o);
    if (o.isPoints || (o.geometry && o.geometry.type === 'CircleGeometry')) gece.push(o);
    if (o.material && o.position.x < 150 && !(o.parent && o.parent.parent && o.parent.parent.position && o.parent.parent.position.x > 150)) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if ((m.emissiveMap || (m.emissive && m.emissive.getHex() > 0)) && !emis.some(e => e[0] === m)) emis.push([m, m.emissiveIntensity]); });
  });
  const gok = sahne.children.find(o => o.geometry && o.geometry.type === 'SphereGeometry' && o.geometry.parameters.radius === 400);
  const geceRenk = gok.geometry.attributes.color.array.slice();
  const gunRenk = new Float32Array(geceRenk.length); const p = gok.geometry.attributes.position;
  const c1 = new THREE.Color(0x6fa8e6), c2 = new THREE.Color(0xf3d9b8);
  for (let i = 0; i < p.count; i++) { const t = THREE.MathUtils.clamp(p.getY(i) / 400, 0, 1); const c = c2.clone().lerp(c1, Math.pow(t, 0.5)); gunRenk.set([c.r, c.g, c.b], i * 3); }
  const aksamRenk = new Float32Array(geceRenk.length), sabahRenk = new Float32Array(geceRenk.length);
  const a1 = new THREE.Color(0x3a3a7a), a2 = new THREE.Color(0xf08a5a), s1 = new THREE.Color(0x8ab0e0), s2 = new THREE.Color(0xf6c8a8);
  for (let i = 0; i < p.count; i++) { const t = THREE.MathUtils.clamp(p.getY(i) / 400, 0, 1); aksamRenk.set(a2.clone().lerp(a1, Math.pow(t, 0.45)).toArray(), i * 3); sabahRenk.set(s2.clone().lerp(s1, Math.pow(t, 0.5)).toArray(), i * 3); }
  let mod = 'gece';
  return (yeni) => {
    if (yeni === mod) return; mod = yeni;
    const gun = yeni === 'gunduz', kar = yeni === 'karanlik', ak = yeni === 'aksam', sab = yeni === 'sabah';
    gok.geometry.attributes.color.array.set(gun ? gunRenk : ak ? aksamRenk : sab ? sabahRenk : geceRenk); gok.geometry.attributes.color.needsUpdate = true;
    sahne.fog.color.set(gun ? 0xcfd8e8 : ak ? 0x8a5a7a : sab ? 0xd8c8c8 : 0x2a2850);
    if (ak || sab) {
      const h = sahne.userData.hemi; h.color.set(ak ? 0xffc8a8 : 0xe8e0f0); h.groundColor.set(ak ? 0x5a3a5a : 0x7a6a6a); h.intensity = ak ? 2.0 : 2.3;
      const g = sahne.userData.gunes; g.color.set(ak ? 0xffa070 : 0xffe0c0); g.intensity = ak ? 1.4 : 1.6; g.position.set(ak ? -30 : 30, 12, ak ? -20 : 10);
      for (const [l, i] of isiklar) if (l.position.x < 150) l.intensity = i * (ak ? 0.75 : 0.25);
      for (const [m, i] of emis) m.emissiveIntensity = i * (ak ? 0.8 : 0.3);
      for (const s of haleler) if (!s.userData.kalici && s.parent !== sahne.userData.farlar) s.visible = ak;
      for (const o of gece) o.visible = false;
      return;
    }
    const h = sahne.userData.hemi; h.color.set(gun ? 0xdfe8ff : 0x9aa0d0); h.groundColor.set(gun ? 0x8a7a6a : 0x40304a); h.intensity = gun ? 2.6 : 1.6;
    const g = sahne.userData.gunes; g.color.set(gun ? 0xfff0d8 : 0xb8c0ff); g.intensity = gun ? 2.2 : 0.7; g.position.set(gun ? 25 : -20, 40, gun ? 15 : 10);
    for (const [l, i] of isiklar) if (l.position.x < 150) l.intensity = gun ? i * 0.15 : kar ? 0 : i;
    for (const [m, i] of emis) m.emissiveIntensity = gun ? i * 0.15 : kar ? 0 : i;
    h.intensity = gun ? 2.6 : kar ? 0.9 : 1.6;
    for (const s of haleler) if (!s.userData.kalici && s.parent !== sahne.userData.farlar) s.visible = !gun && !kar;
    for (const o of gece) o.visible = !gun;
  };
}

