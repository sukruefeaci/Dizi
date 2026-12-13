// Ortak bölüm yardımcıları: zaman çizelgesi, ağız senkronu, altyazı, konfeti, kartlar, ses miksajı.
const fs = require('fs'), path = require('path'), { spawnSync, execFileSync } = require('child_process');
const YATAY = (() => { try { return !!JSON.parse(fs.readFileSync(path.join(path.resolve(process.argv[2] || '.'), 'senaryo.json'), 'utf8')).yatay; } catch { return false; } })();
const FPS = 30, W = YATAY ? 1920 : 1080, H = YATAY ? 1080 : 1920, INK = '#1b1410';
const yum = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const sure = f => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

function zamanCizelgesi(BOLUM) {
  const sen = JSON.parse(fs.readFileSync(path.join(BOLUM, 'senaryo.json'), 'utf8'));
  const kel = JSON.parse(fs.readFileSync(path.join(BOLUM, 'ses', 'replikler.json'), 'utf8'));
  const SFX_SES = { korna: 0.45, whoosh: 0.55, bildirim: 0.9, kalabalik: 0.45, vurus: 0.9, fren: 0.7, motor: 0.4, ates: 0.5, tiktak: 0.5, kapi: 0.6, kalp: 0.7, kibrit: 0.7, yangin_tupu: 0.6, cay: 0.5, ...(sen.sfx_ses || {}) };
  const segler = [], sesler = [], muzikler = [], ortamlar = [];
  let t = 0;
  for (const a of sen.akis) {
    if (a.tip === 'muzik' || a.tip === 'ortam') {
      const L = a.tip === 'muzik' ? muzikler : ortamlar;
      if (L.length && L[L.length - 1].t1 == null) L[L.length - 1].t1 = t + (a.kayma || 0);
      if (a.ad) L.push({ f: path.join(BOLUM, 'ses', `${a.tip === 'muzik' ? 'muzik' : 'ortam'}_${a.ad}.mp3`), t0: t + (a.kayma || 0), v: a.v ?? (a.tip === 'muzik' ? 0.3 : 0.22), fin: a.fin ?? 1.2, fout: a.fout ?? 1.5, t1: null });
      continue;
    }
    if (a.tip === 'replik') {
      const f = path.join(BOLUM, 'ses', a.id + '.mp3');
      const d = sure(f);
      const on = a.sfx_once ? (a.once_sure ?? 1.1) : 0.05;
      if (a.sfx_once) sesler.push({ f: path.join(BOLUM, 'ses', `sfx_${a.sfx_once}.mp3`), t, v: SFX_SES[a.sfx_once] ?? 0.6 });
      if (a.sfx_alt) sesler.push({ f: path.join(BOLUM, 'ses', `sfx_${a.sfx_alt}.mp3`), t, v: SFX_SES[a.sfx_alt] ?? 0.6 });
      for (const e of a.sfx_ek || []) sesler.push({ f: path.join(BOLUM, 'ses', `sfx_${e.ad}.mp3`), t: t + e.t, v: e.v ?? SFX_SES[e.ad] ?? 0.6 });
      sesler.push({ f, t: t + on, v: 1, ses: true });
      const kelimeler = kel[a.id].map(w => ({ w: w.w, s: t + on + w.start, e: t + on + w.end }));
      const bagir = /shouting|screaming|ecstatic/.test(a.metin);
      const yeni = { ...a, sen: !!sen.sahneler, bas: t, son: t + on + d + (a.bosluk ?? 0.25), konusma: [t + on, t + on + d], kelimeler, bagir };
      const once = segler[segler.length - 1];
      if (once && once.tip === 'sfx' && once.plan === a.plan) {
        yeni.bas = once.bas;
        for (const k of ['sahne', 'nesne', 'durum']) if (once[k] && !a[k]) yeni[k] = once[k];
        if (once.oyuncu) yeni.oyuncu = { ...once.oyuncu, ...(a.oyuncu || {}) };
        segler[segler.length - 1] = yeni;
      }
      else segler.push(yeni);
      t = yeni.son;
    } else if (a.tip === 'kart') {
      if (a.sfx) sesler.push({ f: path.join(BOLUM, 'ses', `sfx_${a.sfx}.mp3`), t, v: SFX_SES[a.sfx] ?? 0.6 });
      segler.push({ ...a, plan: 'kart', bas: t, son: t + a.sure });
      t += a.sure;
    } else if (a.tip === 'sfx') {
      if (a.ad) sesler.push({ f: path.join(BOLUM, 'ses', `sfx_${a.ad}.mp3`), t, v: a.v ?? SFX_SES[a.ad] ?? 0.6 });
      if (a.plan) segler.push({ ...a, bas: t, son: t + a.sure });
      else segler[segler.length - 1].son += a.sure;
      t += a.sure;
    }
  }
  const TOPLAM = t + 0.2;
  const NKARE = Math.ceil(TOPLAM * FPS);
  for (const L of [muzikler, ortamlar]) if (L.length && L[L.length - 1].t1 == null) L[L.length - 1].t1 = TOPLAM;

  return { sen, segler, sesler, muzikler, ortamlar, TOPLAM, NKARE, BOLUM };
}

function agiz(seg, kim, tg) {
  if (!seg.kelimeler || (seg.kim || '').toLowerCase() !== kim) return 'kapali';
  for (const w of seg.kelimeler) {
    if (tg >= w.s && tg <= w.e) {
      if (w.e - tg < 0.04) return 'az';
      const f = Math.floor((tg - w.s) * 11) % 4;
      if (seg.bagir) return (seg.sen && /korkmus/.test(seg.ifade || '') ? ['bagir', 'o', 'bagir', 'az'] : ['bagir', 'acik', 'bagir', 'az'])[f];
      if (seg.sen && /korkmus|uzgun|saskin|sinirli/.test(seg.ifade || '')) return ['o', 'az', 'o', 'kapali'][f];
      return ['acik', 'az', 'o', 'az'][f];
    }
  }
  return 'kapali';
}
const konusuyor = (seg, kim, tg) => seg.konusma && (seg.kim || '').toLowerCase() === kim && tg >= seg.konusma[0] && tg <= seg.konusma[1];
function goz(tohum, tg) { const p = 3.1 + (tohum % 7) * 0.23; const f = (tg + tohum * 0.37) % p; return f < 0.11 ? 1 : 0; }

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
function filmGruplar(seg) {
  if (!seg.kelimeler) return [];
  const g = []; let cur = [];
  for (const w of seg.kelimeler) {
    const temiz = w.w.replace(/^[^\p{L}\p{N}"“]+/u, '');
    if (!temiz) continue;
    const uz = cur.map(x => x.t).join(' ').length + temiz.length;
    if (cur.length && uz > 46) { g.push(cur); cur = []; }
    cur.push({ ...w, t: temiz });
    if (/[.!?…]$/.test(w.w) && cur.map(x => x.t).join(' ').length > 18) { g.push(cur); cur = []; }
  }
  if (cur.length) g.push(cur);
  return g;
}
function altyazi(seg, tg, y) {
  if (y == null) return '';
  if (YATAY) {
    const gs = filmGruplar(seg); let aktif = null;
    for (let i = 0; i < gs.length; i++) {
      const bas = gs[i][0].s - 0.08, son = i + 1 < gs.length ? gs[i + 1][0].s - 0.08 : gs[i][gs[i].length - 1].e + 0.45;
      if (tg >= bas && tg < son) { aktif = gs[i]; break; }
    }
    if (!aktif) return '';
    const metin = aktif.map(w => w.t).join(' ').replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const a = yum((tg - aktif[0].s + 0.08) / 0.1);
    return `<g opacity="${a.toFixed(3)}"><text x="${W / 2}" y="${H - 58}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="44"
      fill="#ffffff" stroke="#0b0a10" stroke-width="9" stroke-linejoin="round" paint-order="stroke">${metin}</text></g>`;
  }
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


function kartSVG(seg, tl) {
  const a = Math.min(yum(tl / 0.3), 1 - yum((tl - seg.sure + 0.3) / 0.3));
  const z = 1 + tl * 0.03;
  const son = seg.metin === 'DEVAM EDECEK';
  let s = `<rect width="${W}" height="${H}" fill="#07060f"/>`;
  s += `<g opacity="${a.toFixed(3)}" transform="translate(${W / 2},${YATAY ? H / 2 - 10 : 940}) scale(${z.toFixed(4)})">
    ${seg.alt ? `<text x="0" y="-120" text-anchor="middle" font-family="Inter" font-weight="800" font-size="64" fill="#ffd23f" letter-spacing="8">${seg.alt}</text>` : ''}
    <text x="0" y="20" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${Math.min(son ? 120 : 112, Math.floor((YATAY ? 1500 : 960) / (seg.metin.length * 0.72)))}" fill="#fff" stroke="${INK}" stroke-width="10" paint-order="stroke" letter-spacing="2">${seg.metin}</text>
    ${son || seg.alt2 ? `<text x="0" y="130" text-anchor="middle" font-family="Inter" font-weight="700" font-size="48" fill="#e8732a" letter-spacing="6">${seg.alt2 || '2. BÖLÜM YAKINDA'}</text>` : ''}
    ${(seg.satirlar || []).map((l, i) => `<text x="0" y="${130 + i * 92}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="74" fill="${i === seg.satirlar.length - 1 ? '#ffd23f' : '#fff'}" stroke="${INK}" stroke-width="8" paint-order="stroke">${l}</text>`).join('')}
  </g>`;
  return { ic: s, yazi: null };
}

function sesMiks(Z, out) {
  const { BOLUM, sesler, TOPLAM } = Z;
  const sesD = path.join(BOLUM, 'ses');
  const args = ['-y', '-v', 'error'];
  const fx = [];
  sesler.forEach((s, i) => { args.push('-i', s.f); fx.push(i); });
  const nA = sesler.length;
  const ipucu = Z.muzikler && Z.muzikler.length;
  let f = '';
  if (ipucu) {
    let n = nA;
    const bus = (L, ad) => {
      const etk = [];
      for (const c of L) {
        args.push('-stream_loop', '-1', '-i', c.f);
        const d = Math.max(0.5, c.t1 - c.t0), ms = Math.round(c.t0 * 1000);
        f += `[${n}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:${d.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=${c.fin},afade=t=out:st=${Math.max(0, d - c.fout).toFixed(3)}:d=${c.fout},volume=${c.v},adelay=${ms}|${ms}[${ad}${n}];`;
        etk.push(`[${ad}${n}]`); n++;
      }
      return etk;
    };
    const mz = bus(Z.muzikler, 'mz'), oz = bus(Z.ortamlar, 'oz');
    sesler.forEach((s, i) => {
      const ms = Math.round(s.t * 1000);
      f += `[${i}:a]aresample=44100,aformat=channel_layouts=stereo,volume=${s.v},adelay=${ms}|${ms}[a${i}];`;
    });
    const vs = sesler.map((s, i) => s.ses ? `[a${i}]` : null).filter(Boolean), ss = sesler.map((s, i) => s.ses ? null : `[a${i}]`).filter(Boolean);
    f += `${vs.join('')}amix=inputs=${vs.length}:normalize=0,asplit=2[v1][v2];`;
    f += `${ss.join('')}amix=inputs=${ss.length}:normalize=0[sx];`;
    f += `${mz.join('')}amix=inputs=${mz.length}:normalize=0,atrim=0:${TOPLAM}[m0];`;
    f += oz.length ? `${oz.join('')}amix=inputs=${oz.length}:normalize=0,atrim=0:${TOPLAM}[amb];` : `anullsrc=r=44100:cl=stereo,atrim=0:${TOPLAM}[amb];`;
    f += `[m0][v2]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md];`;
    f += `[v1][sx][amb][md]amix=inputs=4:normalize=0,atrim=0:${TOPLAM},loudnorm=I=-15:TP=-1.5:LRA=11[out]`;
    args.push('-filter_complex', f, '-map', '[out]', '-ar', '44100', '-c:a', 'aac', '-b:a', '192k', out);
    const r = spawnSync('ffmpeg', args, { stdio: 'inherit' });
    if (r.status) throw new Error('ses miksajı başarısız');
    return;
  }
  args.push('-stream_loop', '-1', '-i', path.join(sesD, 'sfx_ortam.mp3'));
  args.push('-stream_loop', '-1', '-i', path.join(sesD, 'muzik.mp3'));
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


module.exports = { YATAY, FPS, W, H, INK, yum, zamanCizelgesi, agiz, konusuyor, goz, konfeti, altyazi, kartSVG, sesMiks };
