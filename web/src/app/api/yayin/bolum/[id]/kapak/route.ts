import { eq } from "drizzle-orm";
import { db, sema } from "@/db";
import { gorselKaydet } from "@/lib/depo";
import { hata, katalogYenile, yayinYetkili, yetkisiz } from "@/lib/yayinApi";

/** Bölüm kapağı: multipart/form-data, alan adı "kapak" (JPG/PNG/WEBP, en çok 4 MB). */
export async function POST(istek: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!yayinYetkili(istek)) return yetkisiz();
  const id = Number((await params).id);
  const f = await istek.formData().catch(() => null);
  const dosya = f?.get("kapak");
  if (!(dosya instanceof File)) return hata("kapak dosyası gelmedi.");
  try {
    const url = await gorselKaydet(dosya, "bolum");
    const r = await db.update(sema.bolumler).set({ kapakUrl: url }).where(eq(sema.bolumler.id, id)).returning({ id: sema.bolumler.id });
    if (!r.length) return hata("Bölüm bulunamadı.", 404);
    katalogYenile();
    return Response.json({ kapakUrl: url });
  } catch (e) {
    return hata((e as Error).message);
  }
}
