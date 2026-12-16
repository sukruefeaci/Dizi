import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";

/**
 * Sadece yerel geliştirme: repodaki bölüm videolarını (../bolumN/bolum.mp4) sarma (Range) desteğiyle sunar.
 * Canlıda videolar Bunny'den gelir; bu adres 404 döner.
 */
const KOK = path.resolve(process.cwd(), "..");

export async function GET(istek: Request, { params }: { params: Promise<{ yol: string[] }> }) {
  if (process.env.NODE_ENV === "production") return new Response("Bulunamadı", { status: 404 });
  const { yol } = await params;
  const dosya = path.resolve(KOK, ...yol);
  if (!dosya.startsWith(KOK + path.sep) || !/\.(mp4|webm|m4v)$/.test(dosya) || !fs.existsSync(dosya))
    return new Response("Bulunamadı", { status: 404 });

  const boyut = fs.statSync(dosya).size;
  const aralik = istek.headers.get("range");
  const basliklar: Record<string, string> = { "Content-Type": "video/mp4", "Accept-Ranges": "bytes" };
  if (aralik) {
    const m = aralik.match(/bytes=(\d*)-(\d*)/);
    const bas = m?.[1] ? parseInt(m[1]) : 0;
    const son = m?.[2] ? Math.min(parseInt(m[2]), boyut - 1) : Math.min(bas + 4 * 1024 * 1024, boyut - 1);
    const akis = fs.createReadStream(dosya, { start: bas, end: son });
    return new Response(Readable.toWeb(akis) as ReadableStream, {
      status: 206,
      headers: { ...basliklar, "Content-Range": `bytes ${bas}-${son}/${boyut}`, "Content-Length": String(son - bas + 1) },
    });
  }
  return new Response(Readable.toWeb(fs.createReadStream(dosya)) as ReadableStream, {
    headers: { ...basliklar, "Content-Length": String(boyut) },
  });
}
