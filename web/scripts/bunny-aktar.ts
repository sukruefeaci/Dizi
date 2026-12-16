/**
 * Yerel dosyadan oynayan bölümleri (/medya/...) Bunny Stream'e yükler ve kaynaklarını Bunny'ye çevirir.
 * Gerekli: BUNNY_KUTUPHANE_ID, BUNNY_API_ANAHTARI (ve canlı veritabanı için DATABASE_URL).
 * Kullanım: npx tsx --env-file=.env.local scripts/bunny-aktar.ts
 */
import fs from "node:fs";
import path from "node:path";
import { eq, like } from "drizzle-orm";
import { db, sema } from "../src/db";

const API = "https://video.bunnycdn.com";
const KOK = path.resolve(process.cwd(), "..");

async function main() {
  const kutuphane = process.env.BUNNY_KUTUPHANE_ID;
  const anahtar = process.env.BUNNY_API_ANAHTARI;
  if (!kutuphane || !anahtar) throw new Error("BUNNY_KUTUPHANE_ID ve BUNNY_API_ANAHTARI gerekli.");

  const liste = await db.select().from(sema.bolumler).where(like(sema.bolumler.kaynak, "/medya/%"));
  for (const b of liste) {
    const dosya = path.join(KOK, b.kaynak.replace(/^\/medya\//, ""));
    if (!fs.existsSync(dosya)) {
      console.warn(`Atlandı, dosya yok: ${dosya}`);
      continue;
    }
    const r = await fetch(`${API}/library/${kutuphane}/videos`, {
      method: "POST",
      headers: { AccessKey: anahtar, "Content-Type": "application/json" },
      body: JSON.stringify({ title: `${b.no}. Bölüm — ${b.ad}` }),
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
    await db.update(sema.bolumler).set({ kaynakTur: "bunny", kaynak: guid }).where(eq(sema.bolumler.id, b.id));
    console.log("tamam");
  }
  console.log("Bitti. Bunny videoları birkaç dakika içinde işleyip yayına hazırlar.");
  process.exit(0);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
