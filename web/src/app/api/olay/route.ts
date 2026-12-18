import { and, eq, sql } from "drizzle-orm";
import { db, sema } from "@/db";
import { adminMi } from "@/lib/oturum";
import { botMu, cihazCoz, kaynakCoz, ziyaretciKimligi } from "@/lib/istatistikTopla";

/**
 * Anonim istatistik olayları (tarayıcıdan sendBeacon/fetch ile gelir):
 *  - sayfa:  { t:"sayfa", yol, ref?, utmKaynak?, utmKampanya?, oturum }  → { id }
 *  - sure:   { t:"sure", id, sn }                                         sayfada kalma süresi
 *  - izleme: { t:"izleme", id, bolumId, sn, yuzde }                       bölüm izleme oturumu
 *  - paylas: { t:"paylas", kanal, yer, yapim?, bolumId? }                 paylaşım düğmesi tıklaması
 */
type Olay =
  | { t: "sayfa"; yol: string; ref?: string; utmKaynak?: string; utmKampanya?: string; oturum: string }
  | { t: "sure"; id: number; sn: number }
  | { t: "izleme"; id: string; bolumId: number; sn: number; yuzde: number }
  | { t: "paylas"; kanal: string; yer: string; yapim?: string; bolumId?: number };

const KANALLAR = ["wa", "ps", "kp"];
const YERLER = ["son", "oyn", "dz"];

const kirp = (s: unknown, n: number) => (typeof s === "string" && s ? s.slice(0, n) : null);

export async function POST(istek: Request) {
  const ua = istek.headers.get("user-agent") ?? "";
  if (botMu(ua) || (await adminMi())) return new Response(null, { status: 204 });
  let o: Olay;
  try {
    o = JSON.parse(await istek.text());
  } catch {
    return new Response(null, { status: 400 });
  }
  const ip = (istek.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || istek.headers.get("x-real-ip") || "0";
  const ziyaretci = ziyaretciKimligi(ip, ua);

  try {
    if (o.t === "sayfa") {
      const yol = kirp(o.yol, 300);
      const oturum = kirp(o.oturum, 40);
      if (!yol || !yol.startsWith("/") || yol.startsWith("/admin") || !oturum) return new Response(null, { status: 400 });
      const c = cihazCoz(ua);
      const kendi = new URL(istek.url).hostname;
      const k = kaynakCoz(kirp(o.ref, 500), kirp(o.utmKaynak, 60), c.tarayici, kendi);
      const sehir = istek.headers.get("x-vercel-ip-city");
      const [r] = await db
        .insert(sema.ziyaretler)
        .values({
          ziyaretci,
          oturum,
          yol,
          kaynak: k.kaynak,
          kaynakAdres: k.adres,
          utmKaynak: kirp(o.utmKaynak, 60),
          utmKampanya: kirp(o.utmKampanya, 80),
          ulke: istek.headers.get("x-vercel-ip-country"),
          sehir: sehir ? decodeURIComponent(sehir) : null,
          ...c,
        })
        .returning({ id: sema.ziyaretler.id });
      // Ara sıra 2 yıldan eski kayıtları temizle
      if (Math.random() < 0.002) await db.delete(sema.ziyaretler).where(sql`${sema.ziyaretler.zaman} < now() - interval '2 years'`);
      return Response.json({ id: r.id });
    }
    if (o.t === "sure") {
      const sn = Math.max(0, Math.min(Math.round(Number(o.sn) || 0), 6 * 3600));
      if (Number.isInteger(o.id) && sn > 0)
        await db
          .update(sema.ziyaretler)
          .set({ sureSn: sql`greatest(${sema.ziyaretler.sureSn}, ${sn})` })
          .where(and(eq(sema.ziyaretler.id, o.id), eq(sema.ziyaretler.ziyaretci, ziyaretci)));
      return new Response(null, { status: 204 });
    }
    if (o.t === "paylas") {
      if (!KANALLAR.includes(o.kanal) || !YERLER.includes(o.yer)) return new Response(null, { status: 400 });
      const bolumId = Number(o.bolumId);
      await db.insert(sema.paylasimlar).values({
        ziyaretci, kanal: o.kanal, yer: o.yer, yapim: kirp(o.yapim, 120), bolumId: Number.isInteger(bolumId) ? bolumId : null,
      });
      return new Response(null, { status: 204 });
    }
    if (o.t === "izleme") {
      const id = kirp(o.id, 40);
      const bolumId = Number(o.bolumId);
      const sn = Math.max(0, Math.min(Math.round(Number(o.sn) || 0), 6 * 3600));
      const yuzde = Math.max(0, Math.min(Math.round(Number(o.yuzde) || 0), 100));
      if (!id || !Number.isInteger(bolumId)) return new Response(null, { status: 400 });
      await db
        .insert(sema.izlemeler)
        .values({ id, bolumId, ziyaretci, izlenenSn: sn, enIleriYuzde: yuzde, tamamlandi: yuzde >= 90 })
        .onConflictDoUpdate({
          target: sema.izlemeler.id,
          set: {
            izlenenSn: sql`greatest(${sema.izlemeler.izlenenSn}, ${sn})`,
            enIleriYuzde: sql`greatest(${sema.izlemeler.enIleriYuzde}, ${yuzde})`,
            tamamlandi: sql`${sema.izlemeler.tamamlandi} or ${yuzde >= 90}`,
          },
        });
      return new Response(null, { status: 204 });
    }
  } catch (e) {
    console.error("İstatistik kaydı başarısız:", e);
  }
  return new Response(null, { status: 204 });
}
