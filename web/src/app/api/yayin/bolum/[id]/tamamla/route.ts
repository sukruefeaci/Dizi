import { eq } from "drizzle-orm";
import { db, sema } from "@/db";
import { bunnyVideoDurumu } from "@/lib/bunny";
import { hata, katalogYenile, yayinYetkili, yetkisiz } from "@/lib/yayinApi";

/**
 * Video Bunny'de işlendiyse bölüme bağlar ve yayın durumunu ayarlar.
 * Gövde: { videoId?, durum?: "taslak" | "yayinda" | "zamanli", yayinTarihi?: ISO }
 * Video henüz işleniyorsa 202 + { hazir:false, ilerleme } döner; betik biraz bekleyip tekrar sorar.
 */
export async function POST(istek: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!yayinYetkili(istek)) return yetkisiz();
  const id = Number((await params).id);
  const g = (await istek.json().catch(() => ({}))) as { videoId?: string; durum?: string; yayinTarihi?: string };
  const [b] = await db.select().from(sema.bolumler).where(eq(sema.bolumler.id, id)).limit(1);
  if (!b) return hata("Bölüm bulunamadı.", 404);

  const degisim: Partial<typeof sema.bolumler.$inferInsert> = {};
  if (g.videoId) {
    const d = await bunnyVideoDurumu(g.videoId);
    if (d.durum === 5) return hata("Bunny videoyu işleyemedi (hata). Dosyayı kontrol edip tekrar yükleyin.", 422);
    if (!d.hazir) return Response.json({ hazir: false, ilerleme: d.ilerleme, durum: d.durum }, { status: 202 });
    Object.assign(degisim, { kaynakTur: "bunny" as const, kaynak: g.videoId, sureSn: d.sureSn });
  }

  const kaynakVar = Boolean(degisim.kaynak || b.kaynak);
  if (g.durum === "yayinda" || g.durum === "zamanli") {
    if (!kaynakVar) return hata("Videosu olmayan bölüm yayınlanamaz.", 422);
    if (g.durum === "zamanli") {
      const t = new Date(String(g.yayinTarihi));
      if (isNaN(+t)) return hata("Zamanlı yayın için geçerli bir yayinTarihi (ISO) gerekli.");
      Object.assign(degisim, { durum: "zamanli" as const, yayinTarihi: t });
    } else {
      Object.assign(degisim, { durum: "yayinda" as const, yayinTarihi: b.durum === "yayinda" && b.yayinTarihi ? b.yayinTarihi : new Date() });
    }
  } else if (g.durum === "taslak") {
    Object.assign(degisim, { durum: "taslak" as const });
  }

  if (Object.keys(degisim).length) await db.update(sema.bolumler).set(degisim).where(eq(sema.bolumler.id, id));
  katalogYenile();
  const [son] = await db.select().from(sema.bolumler).where(eq(sema.bolumler.id, id)).limit(1);
  return Response.json({ hazir: true, bolum: { id: son.id, no: son.no, ad: son.ad, durum: son.durum, yayinTarihi: son.yayinTarihi, sureSn: son.sureSn } });
}
