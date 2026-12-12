// Gece sokağı: apartmanlar, büfe, sokak lambası, kaldırım, asfalt. 1080x1920 dikey kadraj.
const INK = '#1b1410';

function rnd(seed) { let x = seed; return () => (x = (x * 16807) % 2147483647) / 2147483647; }

function pencere(x, y, w, h, yanik, r, perde) {
  let s = `<rect x="${x - 10}" y="${y - 10}" width="${w + 20}" height="${h + 20}" fill="#5d5470" stroke="${INK}" stroke-width="5"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${yanik ? '#f4c66a' : '#1d2236'}" stroke="${INK}" stroke-width="5"/>`;
  if (yanik) {
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#pencereIsik)"/>`;
    if (perde) s += `<path d="M ${x},${y} L ${x + w * 0.32},${y} Q ${x + w * 0.2},${y + h * 0.5} ${x + w * 0.3},${y + h} L ${x},${y + h} Z" fill="#c9774a" opacity="0.85"/>`;
    if (r() > 0.6) s += `<rect x="${x + w * 0.55}" y="${y + h * 0.45}" width="${w * 0.22}" height="${h * 0.55}" rx="10" fill="#7a4f2e" opacity="0.6"/>`;
  } else {
    s += `<path d="M ${x + 8},${y + h - 10} L ${x + w * 0.5},${y + 12}" stroke="#3a4262" stroke-width="5"/>`;
  }
  s += `<path d="M ${x + w / 2},${y} L ${x + w / 2},${y + h} M ${x},${y + h * 0.38} L ${x + w},${y + h * 0.38}" stroke="${INK}" stroke-width="4"/>`;
  s += `<rect x="${x - 16}" y="${y + h + 8}" width="${w + 32}" height="14" fill="#6b6380" stroke="${INK}" stroke-width="4"/>`;
  return s;
}

function balkon(x, y, w) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="16" fill="#4d4660" stroke="${INK}" stroke-width="5"/>`;
  s += `<rect x="${x}" y="${y - 80}" width="${w}" height="8" fill="#202330" stroke="${INK}" stroke-width="3"/>`;
  for (let i = 0; i <= w; i += 18) s += `<path d="M ${x + i},${y - 76} L ${x + i},${y}" stroke="#202330" stroke-width="4"/>`;
  return s;
}

function bina(x0, w, ust, renk, tarama, seed) {
  const r = rnd(seed);
  let s = `<rect x="${x0}" y="${ust}" width="${w}" height="${1300 - ust}" fill="${renk}" stroke="${INK}" stroke-width="7"/>`;
  // sıva dokusu
  for (let i = 0; i < 40; i++) {
    const x = x0 + r() * w, y = ust + r() * (1150 - ust);
    s += `<path d="M ${x},${y} l ${8 + r() * 14},${r() * 4 - 2}" stroke="${tarama}" stroke-width="3" opacity="0.6"/>`;
  }
  // kat çizgileri
  for (let y = ust + 230; y < 1000; y += 230) s += `<rect x="${x0}" y="${y}" width="${w}" height="12" fill="${tarama}" opacity="0.7"/>`;
  // saçak
  s += `<rect x="${x0 - 14}" y="${ust - 22}" width="${w + 28}" height="30" fill="#3a344a" stroke="${INK}" stroke-width="6"/>`;
  return { s, r };
}

function sokakArka() {
  let s = '';
  s += `<defs>
    <linearGradient id="gok" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0f1430"/><stop offset="0.6" stop-color="#2a2850"/><stop offset="1" stop-color="#4a3a5e"/>
    </linearGradient>
    <linearGradient id="pencereIsik" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff2c4" stop-opacity="0.7"/><stop offset="1" stop-color="#e99a45" stop-opacity="0.3"/>
    </linearGradient>
    <radialGradient id="lambaIsik" cx="0.5" cy="0" r="1">
      <stop offset="0" stop-color="#ffd98a" stop-opacity="0.75"/><stop offset="0.5" stop-color="#ffb85c" stop-opacity="0.22"/><stop offset="1" stop-color="#ffb85c" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="lambaHale"><stop offset="0" stop-color="#fff3c8" stop-opacity="0.9"/><stop offset="1" stop-color="#ffcf73" stop-opacity="0"/></radialGradient>
    <linearGradient id="asfalt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2c3a"/><stop offset="1" stop-color="#1a1b25"/></linearGradient>
    <linearGradient id="bufeIc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a6"/><stop offset="1" stop-color="#f0a654"/></linearGradient>
    <radialGradient id="vinyet" cx="0.5" cy="0.45" r="0.75"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#05040f" stop-opacity="0.55"/></radialGradient>
  </defs>`;
  s += `<rect width="1080" height="1920" fill="url(#gok)"/>`;
  // yıldızlar + ay
  const r0 = rnd(7);
  for (let i = 0; i < 40; i++) s += `<circle cx="${r0() * 1080}" cy="${r0() * 300}" r="${1 + r0() * 2}" fill="#fff" opacity="${0.3 + r0() * 0.6}"/>`;
  s += `<circle cx="860" cy="130" r="54" fill="#f6eecf" stroke="${INK}" stroke-width="5"/><circle cx="880" cy="118" r="54" fill="#2a2850" opacity="0.0"/>
        <circle cx="842" cy="118" r="10" fill="#e3d7ad"/><circle cx="878" cy="150" r="7" fill="#e3d7ad"/>`;
  // uzak siluet
  s += `<path d="M 0,420 L 60,420 L 60,360 L 140,360 L 140,400 L 230,400 L 230,330 L 260,300 L 290,330 L 290,410 L 400,410 L 400,380 L 520,380 L 520,420 L 640,420 L 640,350 L 700,350 L 700,420 L 820,420 L 820,370 L 960,370 L 960,410 L 1080,410 L 1080,700 L 0,700 Z" fill="#231f3e"/>`;
  // binalar
  const b1 = bina(-20, 560, 300, '#4b4566', '#3c3754', 11);
  s += b1.s;
  for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) {
    const y = 360 + k * 230, x = 30 + j * 175;
    s += pencere(x, y, 110, 150, b1.r() > 0.45 || (k === 1 && j === 1), b1.r, b1.r() > 0.4);
  }
  s += balkon(10, 750, 520);
  const b2 = bina(540, 560, 380, '#5a4a5e', '#4a3c4e', 23);
  s += b2.s;
  for (let k = 0; k < 2; k++) for (let j = 0; j < 3; j++) {
    const y = 440 + k * 230, x = 585 + j * 170;
    s += pencere(x, y, 110, 150, b2.r() > 0.55, b2.r, true);
  }
  s += balkon(560, 600, 500);
  // klima + kablolar
  s += `<rect x="440" y="560" width="80" height="56" rx="6" fill="#c8c6cc" stroke="${INK}" stroke-width="5"/><circle cx="480" cy="588" r="18" fill="none" stroke="${INK}" stroke-width="4"/>
        <path d="M -10,280 Q 300,350 640,300 T 1100,330" fill="none" stroke="#14121f" stroke-width="5"/>
        <path d="M -10,250 Q 400,320 1100,270" fill="none" stroke="#14121f" stroke-width="4"/>`;
  // zemin kat: sol kapalı kepenk, sağda büfe
  s += `<rect x="-20" y="1000" width="560" height="300" fill="#3a3550" stroke="${INK}" stroke-width="7"/>`;
  s += `<rect x="30" y="1050" width="320" height="230" fill="#5f6272" stroke="${INK}" stroke-width="6"/>`;
  for (let y = 1065; y < 1280; y += 22) s += `<path d="M 30,${y} L 350,${y}" stroke="#474a58" stroke-width="5"/>`;
  s += `<path d="M 60,1110 q 40,-30 90,6 q 30,20 60,-10" fill="none" stroke="#e86b8a" stroke-width="7" stroke-linecap="round" opacity="0.8"/>`;
  s += `<rect x="390" y="1060" width="110" height="220" fill="#2a2638" stroke="${INK}" stroke-width="6"/><circle cx="480" cy="1170" r="6" fill="#d6b45a"/>`;
  // büfe
  s += `<rect x="540" y="1000" width="560" height="300" fill="#4a3c4e" stroke="${INK}" stroke-width="7"/>`;
  s += `<rect x="590" y="1060" width="440" height="230" fill="url(#bufeIc)" stroke="${INK}" stroke-width="7"/>`;
  for (let i = 0; i < 4; i++) {
    const y = 1090 + i * 48;
    s += `<rect x="610" y="${y + 30}" width="400" height="8" fill="#9a6a3a" stroke="${INK}" stroke-width="3"/>`;
    for (let j = 0; j < 9; j++) s += `<rect x="${618 + j * 44}" y="${y + 4}" width="30" height="26" rx="3" fill="${['#d9534f', '#3e8ed0', '#f2f2f2', '#5cb85c', '#f0ad4e'][(i * 3 + j) % 5]}" stroke="${INK}" stroke-width="3"/>`;
  }
  s += `<path d="M 570,1000 L 1060,1000 L 1080,1056 L 550,1056 Z" fill="#c8402f" stroke="${INK}" stroke-width="6"/>`;
  for (let x = 580; x < 1060; x += 70) s += `<path d="M ${x},1000 L ${x - 10},1056 L ${x + 25},1056 L ${x + 32},1000 Z" fill="#f1e6d2" stroke="${INK}" stroke-width="3"/>`;
  s += `<rect x="650" y="930" width="320" height="64" rx="10" fill="#1f1c2c" stroke="${INK}" stroke-width="6"/>
        <text x="810" y="976" text-anchor="middle" font-family="Inter" font-weight="900" font-size="44" fill="#ffd36e" letter-spacing="6">BÜFE 24</text>`;
  // kaldırım
  s += `<rect x="0" y="1296" width="1080" height="260" fill="#57536a" stroke="${INK}" stroke-width="6"/>`;
  for (let y = 1340; y < 1556; y += 52) s += `<path d="M 0,${y} L 1080,${y}" stroke="#46425a" stroke-width="5"/>`;
  for (let row = 0; row < 5; row++) for (let x = (row % 2) * 60; x < 1080; x += 120) s += `<path d="M ${x},${1296 + row * 52} l -6,52" stroke="#46425a" stroke-width="5"/>`;
  s += `<rect x="0" y="1550" width="1080" height="34" fill="#8a8698" stroke="${INK}" stroke-width="6"/>`;
  // yol
  s += `<rect x="0" y="1584" width="1080" height="340" fill="url(#asfalt)"/>`;
  for (let x = 20; x < 1080; x += 220) s += `<rect x="${x}" y="1760" width="130" height="18" fill="#d9d4c0" opacity="0.8"/>`;
  const r3 = rnd(99);
  for (let i = 0; i < 140; i++) s += `<circle cx="${r3() * 1080}" cy="${1600 + r3() * 320}" r="${1 + r3() * 2.5}" fill="#4a4c5e" opacity="0.7"/>`;
  s += `<path d="M 150,1840 q 80,-20 170,6 q -60,30 -170,-6 Z" fill="#3c4a72" opacity="0.6"/>`;
  // sokak lambası (sol)
  s += `<path d="M 0,560 L 260,1584 L -200,1584 Z" fill="url(#lambaIsik)" opacity="0.9"/>`;
  s += `<rect x="58" y="520" width="22" height="1060" fill="#1f2230" stroke="${INK}" stroke-width="5"/>
        <path d="M 69,530 Q 70,470 150,470" fill="none" stroke="#1f2230" stroke-width="16"/>
        <path d="M 120,470 L 200,470 L 186,500 L 134,500 Z" fill="#2a2d3c" stroke="${INK}" stroke-width="5"/>
        <circle cx="160" cy="512" r="70" fill="url(#lambaHale)"/>
        <ellipse cx="160" cy="503" rx="22" ry="8" fill="#fff6d0"/>`;
  return s;
}

function motor(x, y, s = 1) {
  // y = tekerlek tabanı
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="8" rx="300" ry="18" fill="#000" opacity="0.35"/>
    <circle cx="-190" cy="-70" r="72" fill="#17171c" stroke="${INK}" stroke-width="7"/><circle cx="-190" cy="-70" r="34" fill="#9aa0aa" stroke="${INK}" stroke-width="5"/>
    <circle cx="190" cy="-70" r="72" fill="#17171c" stroke="${INK}" stroke-width="7"/><circle cx="190" cy="-70" r="34" fill="#9aa0aa" stroke="${INK}" stroke-width="5"/>
    <path d="M -250,-120 Q -230,-190 -150,-190 L -110,-200 L -150,-330 L -120,-336 L -70,-190 L 60,-150 Q 140,-150 160,-200 L 250,-200 Q 290,-150 270,-110 L 120,-100 Q 60,-80 -60,-90 Q -140,-140 -250,-120 Z" fill="#d23a2e" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M -230,-130 Q -200,-170 -150,-172" fill="none" stroke="#f06a5a" stroke-width="10" stroke-linecap="round"/>
    <path d="M 40,-150 Q 120,-140 150,-190" fill="none" stroke="#9a2219" stroke-width="10"/>
    <path d="M 40,-210 L 250,-210 Q 262,-238 230,-246 L 60,-246 Q 30,-240 40,-210 Z" fill="#26262c" stroke="${INK}" stroke-width="7"/>
    <path d="M -190,-345 L -100,-345" stroke="#22232a" stroke-width="18" stroke-linecap="round"/>
    <ellipse cx="-212" cy="-290" rx="26" ry="20" fill="#fff4c9" stroke="${INK}" stroke-width="6"/>
    <rect x="70" y="-470" width="230" height="210" rx="16" fill="#1d6b70" stroke="${INK}" stroke-width="7"/>
    <rect x="70" y="-470" width="230" height="42" rx="12" fill="#17575b" stroke="${INK}" stroke-width="6"/>
    <rect x="98" y="-394" width="174" height="60" rx="10" fill="#fff" stroke="${INK}" stroke-width="5"/>
    <text x="185" y="-352" text-anchor="middle" font-family="Inter" font-weight="900" font-size="32" fill="#c45a1c">KAPINDA</text>
    <rect x="260" y="-430" width="40" height="160" fill="#145055" opacity="0.6"/>
    <path d="M 150,-262 L 150,-212 M 250,-262 L 250,-212" stroke="${INK}" stroke-width="10"/>
  </g>`;
}

module.exports = { sokakArka, motor };

// Görünüm kutusu (vb=[x,y,w,h] dünya koordinatı) ile 1080x1920 tam SVG. Kontur kalınlıkları yakınlaşmaya göre inceltilir.
function sokakSVG(vb, o = {}) {
  const k = 1080 / vb[2];
  const m = (o.kontur || 1.1) / k;
  let ic = sokakArka().replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${(w * Math.max(m, 0.35)).toFixed(2)}"`);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="${vb.join(' ')}" preserveAspectRatio="xMidYMid slice">`;
  if (o.blur) s += `<defs><filter id="bl" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${o.blur / k}"/></filter></defs><g filter="url(#bl)">${ic}</g>`;
  else s += ic;
  if (o.karart) s += `<rect x="-2000" y="-2000" width="6000" height="6000" fill="${o.karartRenk || '#0b0a1c'}" opacity="${o.karart}"/>`;
  return s + '</svg>';
}
module.exports.sokakSVG = sokakSVG;
