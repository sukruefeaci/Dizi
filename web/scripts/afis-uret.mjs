// Mevcut kapak görsellerinden dikey dizi afişleri ve bölüm küçük resimleri üretir (tek seferlik, tohum verisi için).
// Kullanım: node scripts/afis-uret.mjs   (repo kökünde bolumN/ klasörleri olmalı)
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // önceden kurulu Playwright
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const KOK = path.resolve(process.cwd(), "..");
const CIKTI = path.join(process.cwd(), "public/tohum");
fs.mkdirSync(CIKTI, { recursive: true });

// Bölüm küçük resimleri (dikey kareler)
const KARELER = { 1: 25, 2: 25, 3: 50, 4: 4, 5: 50, 6: 25, 7: 50 };
for (const [n, t] of Object.entries(KARELER)) {
  execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(t), "-i", path.join(KOK, `bolum${n}/bolum.mp4`),
    "-frames:v", "1", "-vf", "scale=540:960", "-q:v", "4", path.join(CIKTI, `yh-b${n}.jpg`)]);
}
// Yatay kapaklar (ana sayfa vitrini)
for (const [ad, kaynak] of [["yh-kapak", "bolum1/kapak.png"], ["dt-kapak", "devir_teslim/bolum1/kapak.png"]]) {
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path.join(KOK, kaynak), "-q:v", "3", path.join(CIKTI, `${ad}.jpg`)]);
}

const veri = (p) => "data:image/png;base64," + fs.readFileSync(path.join(KOK, p)).toString("base64");
const afis = ({ gorsel, x, yukseklik, ust, alt, renk, etiket }) => `<!doctype html><html><body style="margin:0">
<div style="width:720px;height:1280px;position:relative;overflow:hidden;font-family:Inter;
  background:radial-gradient(120% 70% at 50% 75%, #5a2a6e 0%, #241445 45%, #0b0716 100%)">
  <img src="${gorsel}" style="position:absolute;bottom:0;left:${x}px;height:${yukseklik}px;
    -webkit-mask-image:linear-gradient(180deg,transparent 0%,transparent 12%,#000 34%);mask-image:linear-gradient(180deg,transparent 0%,transparent 12%,#000 34%)">
  <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,7,22,.95) 0%,rgba(11,7,22,.2) 38%,rgba(0,0,0,0) 60%,rgba(0,0,0,.55) 100%)"></div>
  <div style="position:absolute;top:120px;left:0;right:0;text-align:center">
    <div style="font-weight:700;font-size:26px;letter-spacing:8px;color:#ffffffb3">${etiket}</div>
    <div style="font-family:'Inter Display';font-weight:900;font-size:118px;line-height:1;margin-top:26px;color:${renk};letter-spacing:-2px">${ust}</div>
    <div style="font-family:'Inter Display';font-weight:900;font-size:118px;line-height:1;color:#fff;letter-spacing:-2px">${alt}</div>
  </div>
</div></body></html>`;

const tarayici = await chromium.launch();
const sayfa = await tarayici.newPage({ viewport: { width: 720, height: 1280 } });
for (const [ad, ayar] of Object.entries({
  "yh-afis": { gorsel: veri("bolum1/kapak.png"), x: -70, yukseklik: 900, ust: "YARININ", alt: "HABERİ", renk: "#ffd23f", etiket: "DİKEY ANİMASYON DİZİ" },
  "dt-afis": { gorsel: veri("devir_teslim/bolum1/kapak.png"), x: -110, yukseklik: 1100, ust: "DEVİR", alt: "TESLİM", renk: "#ffd23f", etiket: "ANİMASYON DİZİ" },
})) {
  await sayfa.setContent(afis(ayar), { waitUntil: "load" });
  await sayfa.screenshot({ path: path.join(CIKTI, `${ad}.jpg`), type: "jpeg", quality: 85 });
}
await tarayici.close();
console.log("Afişler public/tohum/ klasörüne yazıldı.");
