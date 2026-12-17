import "server-only";
import { unstable_cache } from "next/cache";
import { and, asc, desc, eq, inArray, lte, or, sql } from "drizzle-orm";
import { db, sema } from "@/db";
import { kaynakCoz, otomatikKapak, type OynatmaKaynagi } from "./kaynak";

const { yapimlar, bolumler, reklamlar, ayarlar } = sema;

/**
 * Ziyaretçi sayfaları veritabanına her istekte gitmesin diye veriler önbelleğe alınır.
 * Admin panelinde bir şey kaydedilince "katalog" etiketi silinir (bkz. admin/islemler.ts),
 * zamanlı bölümler en geç ÖNBELLEK_SN saniye içinde görünür.
 */
export const KATALOG_ETIKETI = "katalog";
const ONBELLEK_SN = 300;
export const onbellek = <A extends unknown[], R>(f: (...a: A) => Promise<R>, ad: string) =>
  unstable_cache(f, [ad], { tags: [KATALOG_ETIKETI], revalidate: ONBELLEK_SN });

/** Yayında sayılan bölüm: yayında ya da zamanı gelmiş zamanlı yayın. */
export const yayindaBolum = or(
  eq(bolumler.durum, "yayinda"),
  and(eq(bolumler.durum, "zamanli"), lte(bolumler.yayinTarihi, sql`now()`)),
);

export type KartYapim = {
  id: number;
  slug: string;
  ad: string;
  slogan: string;
  ozet: string;
  tur: "dizi" | "film";
  yon: "dikey" | "yatay";
  turler: string[];
  yil: number | null;
  yasSiniri: string;
  afisUrl: string | null;
  kapakUrl: string | null;
  durum: string;
  oneCikan: boolean;
  bolumSayisi: number;
  sonBolum: string | null;
};

export const vitrinYapimlari = onbellek(vitrinYapimlariDb, "vitrin");

async function vitrinYapimlariDb(): Promise<KartYapim[]> {
  const satirlar = await db
    .select({
      y: yapimlar,
      bolumSayisi: sql<number>`count(${bolumler.id})`.mapWith(Number),
      sonBolum: sql<string | null>`max(coalesce(${bolumler.yayinTarihi}, ${bolumler.olusturma}))`,
    })
    .from(yapimlar)
    .leftJoin(bolumler, and(eq(bolumler.yapimId, yapimlar.id), yayindaBolum))
    .where(inArray(yapimlar.durum, ["yayinda", "yakinda"]))
    .groupBy(yapimlar.id)
    .orderBy(asc(yapimlar.sira), desc(yapimlar.olusturma));
  return satirlar.map(({ y, bolumSayisi, sonBolum }) => ({
    id: y.id,
    slug: y.slug,
    ad: y.ad,
    slogan: y.slogan,
    ozet: y.ozet,
    tur: y.tur,
    yon: y.yon,
    turler: y.turler,
    yil: y.yil,
    yasSiniri: y.yasSiniri,
    afisUrl: y.afisUrl,
    kapakUrl: y.kapakUrl,
    durum: y.durum,
    oneCikan: y.oneCikan,
    bolumSayisi,
    sonBolum: sonBolum ? new Date(sonBolum).toISOString() : null,
  }));
}

export type SunulanBolum = {
  id: number;
  sezon: number;
  no: number;
  ad: string;
  ozet: string;
  sureSn: number;
  kapakUrl: string | null;
  /** Yayın tarihi (ISO) */
  tarih: string;
};

export const yapimGetir = onbellek(yapimGetirDb, "yapim");

async function yapimGetirDb(slug: string) {
  const [y] = await db.select().from(yapimlar).where(eq(yapimlar.slug, slug)).limit(1);
  if (!y || y.durum === "taslak") return null;
  const b = await db
    .select()
    .from(bolumler)
    .where(and(eq(bolumler.yapimId, y.id), yayindaBolum))
    .orderBy(asc(bolumler.sezon), asc(bolumler.no));
  const liste: SunulanBolum[] = b.map((x) => ({
    id: x.id,
    sezon: x.sezon,
    no: x.no,
    ad: x.ad,
    ozet: x.ozet,
    sureSn: x.sureSn,
    kapakUrl: x.kapakUrl ?? otomatikKapak(x.kaynakTur, x.kaynak),
    tarih: new Date(x.yayinTarihi ?? x.olusturma).toISOString(),
  }));
  // Önbellek JSON sakladığı için tarih alanları dışarıda bırakılır
  const { olusturma: _o, ...yapim } = y;
  return { yapim, bolumler: liste, ham: b.map((x) => ({ kaynakTur: x.kaynakTur, kaynak: x.kaynak })) };
}

export type OynatmaBolumu = SunulanBolum & { kaynak: OynatmaKaynagi };

export async function izlemeVerisi(slug: string) {
  const s = await yapimGetir(slug);
  if (!s) return null;
  const liste: OynatmaBolumu[] = s.ham.map((x, i) => ({ ...s.bolumler[i], kaynak: kaynakCoz(x.kaynakTur, x.kaynak) }));
  return { yapim: s.yapim, bolumler: liste };
}

export type ReklamAyari = { aktif: boolean; siklik: number };

export async function ayarGetir<T>(anahtar: string, varsayilan: T): Promise<T> {
  const [a] = await db.select().from(ayarlar).where(eq(ayarlar.anahtar, anahtar)).limit(1);
  return (a?.deger as T) ?? varsayilan;
}

export async function ayarKaydet(anahtar: string, deger: unknown) {
  await db
    .insert(ayarlar)
    .values({ anahtar, deger })
    .onConflictDoUpdate({ target: ayarlar.anahtar, set: { deger } });
}

export type OynatmaReklami = { id: number; kaynak: OynatmaKaynagi; hedefUrl: string | null; atlaSn: number | null; agirlik: number };

export const aktifReklamlar = onbellek(aktifReklamlarDb, "reklam");

async function aktifReklamlarDb(): Promise<{ ayar: ReklamAyari; liste: OynatmaReklami[] }> {
  const ayar = await ayarGetir<ReklamAyari>("reklam", { aktif: false, siklik: 3 });
  if (!ayar.aktif) return { ayar, liste: [] };
  const r = await db.select().from(reklamlar).where(eq(reklamlar.aktif, true));
  return {
    ayar,
    liste: r
      .map((x) => ({ id: x.id, kaynak: kaynakCoz(x.kaynakTur, x.kaynak), hedefUrl: x.hedefUrl, atlaSn: x.atlaSn, agirlik: x.agirlik }))
      .filter((x) => x.kaynak.tip === "video"),
  };
}

export function sureYaz(sn: number) {
  if (!sn) return "";
  const dk = Math.floor(sn / 60);
  if (dk >= 60) return `${Math.floor(dk / 60)} sa ${dk % 60} dk`;
  return dk > 0 ? `${dk} dk ${sn % 60 ? (sn % 60) + " sn" : ""}`.trim() : `${sn} sn`;
}

/** Yayındaki tüm bölümler, kart biçiminde (ana sayfa satırları ve "devam et" için). */
export const tumBolumKartlari = onbellek(tumBolumKartlariDb, "bolumler");

async function tumBolumKartlariDb() {
  const r = await db
    .select({ b: bolumler, slug: yapimlar.slug, yAd: yapimlar.ad, yon: yapimlar.yon })
    .from(bolumler)
    .innerJoin(yapimlar, eq(bolumler.yapimId, yapimlar.id))
    .where(and(yayindaBolum, eq(yapimlar.durum, "yayinda")))
    .orderBy(asc(yapimlar.id), asc(bolumler.sezon), asc(bolumler.no));
  return r.map(({ b, slug, yAd, yon }) => ({
    id: b.id,
    no: b.no,
    sezon: b.sezon,
    ad: b.ad,
    ozet: b.ozet,
    sureSn: b.sureSn,
    kapakUrl: b.kapakUrl ?? otomatikKapak(b.kaynakTur, b.kaynak),
    yapimSlug: slug,
    yapimAd: yAd,
    yon,
    tarih: new Date(b.yayinTarihi ?? b.olusturma).toISOString(),
  }));
}
