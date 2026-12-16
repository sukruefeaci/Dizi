import "server-only";
import crypto from "node:crypto";

const API = "https://video.bunnycdn.com";

export function bunnyHazirMi() {
  return Boolean(process.env.BUNNY_KUTUPHANE_ID && process.env.BUNNY_API_ANAHTARI && process.env.BUNNY_CDN_HOST);
}

function ayar() {
  const kutuphane = process.env.BUNNY_KUTUPHANE_ID;
  const anahtar = process.env.BUNNY_API_ANAHTARI;
  if (!kutuphane || !anahtar) throw new Error("Bunny ayarları eksik (BUNNY_KUTUPHANE_ID, BUNNY_API_ANAHTARI).");
  return { kutuphane, anahtar };
}

export async function bunnyVideoOlustur(baslik: string): Promise<string> {
  const { kutuphane, anahtar } = ayar();
  const r = await fetch(`${API}/library/${kutuphane}/videos`, {
    method: "POST",
    headers: { AccessKey: anahtar, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ title: baslik }),
  });
  if (!r.ok) throw new Error(`Bunny video oluşturulamadı (${r.status}).`);
  const j = (await r.json()) as { guid: string };
  return j.guid;
}

/** Tarayıcının dosyayı doğrudan Bunny'ye (TUS) yüklemesi için kısa ömürlü imza. Anahtar tarayıcıya gitmez. */
export function bunnyYuklemeImzasi(videoId: string) {
  const { kutuphane, anahtar } = ayar();
  const bitis = Math.floor(Date.now() / 1000) + 6 * 60 * 60;
  const imza = crypto.createHash("sha256").update(`${kutuphane}${anahtar}${bitis}${videoId}`).digest("hex");
  return { kutuphane, videoId, bitis, imza, uc: `${API}/tusupload` };
}

export type BunnyDurum = { durum: number; sureSn: number; hazir: boolean; ilerleme: number };

/** status: 0 sırada, 1 işleniyor, 2 kodlanıyor, 3 bitti, 4 çözünürlükler hazır, 5 hata */
export async function bunnyVideoDurumu(videoId: string): Promise<BunnyDurum> {
  const { kutuphane, anahtar } = ayar();
  const r = await fetch(`${API}/library/${kutuphane}/videos/${videoId}`, {
    headers: { AccessKey: anahtar, Accept: "application/json" },
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`Bunny durum alınamadı (${r.status}).`);
  const j = (await r.json()) as { status: number; length: number; encodeProgress: number };
  return { durum: j.status, sureSn: Math.round(j.length || 0), hazir: j.status === 3 || j.status === 4, ilerleme: j.encodeProgress ?? 0 };
}

export async function bunnyVideoSil(videoId: string) {
  const { kutuphane, anahtar } = ayar();
  await fetch(`${API}/library/${kutuphane}/videos/${videoId}`, { method: "DELETE", headers: { AccessKey: anahtar } });
}

export async function bunnyDosyaYukle(videoId: string, veri: Buffer | Uint8Array) {
  const { kutuphane, anahtar } = ayar();
  const r = await fetch(`${API}/library/${kutuphane}/videos/${videoId}`, {
    method: "PUT",
    headers: { AccessKey: anahtar, "Content-Type": "application/octet-stream" },
    body: veri as unknown as BodyInit,
  });
  if (!r.ok) throw new Error(`Bunny yükleme hatası (${r.status}).`);
}
