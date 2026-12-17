import { asc } from "drizzle-orm";
import { db, sema } from "@/db";
import { yayinYetkili, yetkisiz } from "@/lib/yayinApi";
import { bunnyHazirMi } from "@/lib/bunny";

export const dynamic = "force-dynamic";

/** Yapımlar ve bölümleri (yükleme betiği hangi numaranın sırada olduğunu buradan görür). */
export async function GET(istek: Request) {
  if (!yayinYetkili(istek)) return yetkisiz();
  const [y, b] = await Promise.all([
    db.select().from(sema.yapimlar).orderBy(asc(sema.yapimlar.sira)),
    db.select().from(sema.bolumler).orderBy(asc(sema.bolumler.sezon), asc(sema.bolumler.no)),
  ]);
  return Response.json({
    bunny: bunnyHazirMi(),
    yapimlar: y.map((x) => ({
      slug: x.slug, ad: x.ad, durum: x.durum,
      bolumler: b.filter((z) => z.yapimId === x.id).map((z) => ({ id: z.id, sezon: z.sezon, no: z.no, ad: z.ad, durum: z.durum, yayinTarihi: z.yayinTarihi })),
    })),
  });
}
