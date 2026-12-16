/**
 * Videosu olmayan bölümleri, üretim reposundaki bitmiş videolardan Bunny Stream'e yükler ve yayına açar.
 * Gerekli: BUNNY_KUTUPHANE_ID, BUNNY_API_ANAHTARI ve canlı veritabanı için DATABASE_URL/POSTGRES_URL (.env.local).
 *
 * Kullanım:
 *   npx tsx --env-file=.env.local scripts/bunny-aktar.ts <yapim-slug> <video-deseni>
 * Örnek (üretim reposu web/ ile yan yana klonlanmışsa):
 *   npx tsx --env-file=.env.local scripts/bunny-aktar.ts yarinin-haberi "../../parmakdizi-uretim/bolum{no}/bolum.mp4"
 */
import fs from "node:fs";
import path from "node:path";
import { and, eq } from "drizzle-orm";
import { db, sema } from "../src/db";

const API = "https://video.bunnycdn.com";

async function main() {
  const [slug, desen] = process.argv.slice(2);
  if (!slug || !desen?.includes("{no}")) throw new Error('Kullanım: bunny-aktar.ts <yapim-slug> "<klasör>/bolum{no}/bolum.mp4"');
  const kutuphane = process.env.BUNNY_KUTUPHANE_ID;
  const anahtar = process.env.BUNNY_API_ANAHTARI;
  if (!kutuphane || !anahtar) throw new Error("BUNNY_KUTUPHANE_ID ve BUNNY_API_ANAHTARI gerekli.");

  const [yapim] = await db.select().from(sema.yapimlar).where(eq(sema.yapimlar.slug, slug));
  if (!yapim) throw new Error(`Yapım bulunamadı: ${slug}`);
  const liste = await db.select().from(sema.bolumler).where(and(eq(sema.bolumler.yapimId, yapim.id), eq(sema.bolumler.kaynak, "")));

  for (const b of liste) {
    const dosya = path.resolve(desen.replace("{no}", String(b.no)));
    if (!fs.existsSync(dosya)) {
      console.warn(`Atlandı, dosya yok: ${dosya}`);
      continue;
    }
    const r = await fetch(`${API}/library/${kutuphane}/videos`, {
      method: "POST",
      headers: { AccessKey: anahtar, "Content-Type": "application/json" },
      body: JSON.stringify({ title: `${yapim.ad} · ${b.no}. Bölüm: ${b.ad}` }),
    });
    if (!r.ok) throw new Error(`Video oluşturulamadı (${r.status})`);
    const { guid } = (await r.json()) as { guid: string };
    process.stdout.write(`${b.no}. bölüm yükleniyor… `);
    const y = await fetch(`${API}/library/${kutuphane}/videos/${guid}`, {
      method: "PUT",
      headers: { AccessKey: anahtar, "Content-Type": "application/octet-stream" },
      body: fs.readFileSync(dosya),
    });
    if (!y.ok) throw new Error(`Yükleme hatası (${y.status})`);
    await db
      .update(sema.bolumler)
      .set({ kaynakTur: "bunny", kaynak: guid, durum: "yayinda", yayinTarihi: new Date() })
      .where(eq(sema.bolumler.id, b.id));
    console.log("tamam");
  }
  console.log("Bitti. Bunny videoları birkaç dakika içinde işleyip yayına hazırlar.");
  process.exit(0);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
