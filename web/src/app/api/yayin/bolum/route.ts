import { and, eq } from "drizzle-orm";
import { db, sema } from "@/db";
import { hata, katalogYenile, yayinYetkili, yetkisiz } from "@/lib/yayinApi";
import { bunnyHazirMi, bunnyVideoOlustur, bunnyYuklemeImzasi } from "@/lib/bunny";

/**
 * Bölümü oluşturur ya da (yapım + sezon + no eşleşirse) bilgilerini günceller.
 * Gövde: { yapim: slug, sezon?, no, ad, ozet?, yeniVideo?: boolean }
 * yeniVideo ise Bunny'de video açılır ve betiğin doğrudan Bunny'ye (TUS) yüklemesi için imza döner.
 * Mevcut bölümün videosu, yeni video işlenip /tamamla çağrılana kadar değişmez.
 */
export async function POST(istek: Request) {
  if (!yayinYetkili(istek)) return yetkisiz();
  const g = (await istek.json().catch(() => null)) as { yapim?: string; sezon?: number; no?: number; ad?: string; ozet?: string; yeniVideo?: boolean } | null;
  if (!g?.yapim) return hata("yapim (dizinin adres adı, ör. yarinin-haberi) gerekli.");
  const no = Number(g.no);
  if (!Number.isInteger(no) || no < 1) return hata("no 1 ya da daha büyük bir tam sayı olmalı.");
  const sezon = Number.isInteger(Number(g.sezon)) && Number(g.sezon) > 0 ? Number(g.sezon) : 1;
  const ad = String(g.ad ?? "").trim().slice(0, 200);
  if (!ad) return hata("ad (bölüm adı) boş olamaz.");

  const [y] = await db.select().from(sema.yapimlar).where(eq(sema.yapimlar.slug, g.yapim)).limit(1);
  if (!y) return hata(`"${g.yapim}" adresli dizi bulunamadı. Önce admin panelinden diziyi oluşturun.`, 404);

  const [mevcut] = await db.select().from(sema.bolumler)
    .where(and(eq(sema.bolumler.yapimId, y.id), eq(sema.bolumler.sezon, sezon), eq(sema.bolumler.no, no))).limit(1);
  const ozet = typeof g.ozet === "string" ? g.ozet.trim().slice(0, 3000) : undefined;

  let id: number;
  if (mevcut) {
    await db.update(sema.bolumler).set({ ad, ...(ozet !== undefined ? { ozet } : {}) }).where(eq(sema.bolumler.id, mevcut.id));
    id = mevcut.id;
  } else {
    const [r] = await db.insert(sema.bolumler)
      .values({ yapimId: y.id, sezon, no, ad, ozet: ozet ?? "", kaynakTur: "bunny", kaynak: "", durum: "taslak" })
      .returning({ id: sema.bolumler.id });
    id = r.id;
  }

  let tus = null;
  if (g.yeniVideo) {
    if (!bunnyHazirMi()) return hata("Bunny Stream ayarları sitede eksik (BUNNY_KUTUPHANE_ID, BUNNY_API_ANAHTARI, BUNNY_CDN_HOST).", 500);
    const guid = await bunnyVideoOlustur(`${y.ad} ${sezon > 1 ? `S${sezon} ` : ""}${no}. Bölüm - ${ad}`);
    tus = bunnyYuklemeImzasi(guid);
  }
  katalogYenile();
  return Response.json({ bolumId: id, yeni: !mevcut, durum: mevcut?.durum ?? "taslak", tus, admin: `/admin/yapimlar/${y.id}/bolum/${id}` });
}
