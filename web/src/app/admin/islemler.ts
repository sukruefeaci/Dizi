"use server";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, ne } from "drizzle-orm";
import { db, sema } from "@/db";
import { adminGerekli, oturumAc, oturumKapat, sifreDogruMu } from "@/lib/oturum";
import { gorselKaydet } from "@/lib/depo";
import { bunnyHazirMi, bunnyVideoDurumu, bunnyVideoOlustur, bunnyYuklemeImzasi } from "@/lib/bunny";
import { ayarKaydet, KATALOG_ETIKETI } from "@/lib/veri";
import type { KaynakTur } from "@/db/sema";
import { slugYap } from "@/lib/slug";

export type FormDurumu = { hata?: string; tamam?: string } | undefined;

const metin = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const sayi = (f: FormData, k: string) => {
  const s = metin(f, k);
  return s === "" ? null : Number(s);
};

async function gorselAl(f: FormData, alan: string, klasor: string): Promise<string | undefined> {
  const d = f.get(alan);
  if (d instanceof File && d.size > 0) return gorselKaydet(d, klasor);
  if (metin(f, `${alan}_sil`) === "1") return "";
  return undefined;
}

function yenile() {
  updateTag(KATALOG_ETIKETI);
  revalidatePath("/", "layout");
}

// ---------------- Oturum ----------------

export async function girisYap(_: FormDurumu, f: FormData): Promise<FormDurumu> {
  await new Promise((r) => setTimeout(r, 400)); // kaba kuvvet denemelerini yavaşlat
  if (!sifreDogruMu(metin(f, "sifre"))) return { hata: "Şifre hatalı." };
  await oturumAc();
  redirect("/admin");
}

export async function cikisYap() {
  await oturumKapat();
  redirect("/admin/giris");
}

// ---------------- Yapımlar ----------------

export async function yapimKaydet(_: FormDurumu, f: FormData): Promise<FormDurumu> {
  await adminGerekli();
  const id = sayi(f, "id");
  const ad = metin(f, "ad");
  if (!ad) return { hata: "Ad boş olamaz." };
  const slug = slugYap(metin(f, "slug") || ad);
  if (!slug) return { hata: "Geçerli bir adres (slug) girin." };
  const cakisma = await db
    .select({ id: sema.yapimlar.id })
    .from(sema.yapimlar)
    .where(id ? and(eq(sema.yapimlar.slug, slug), ne(sema.yapimlar.id, id)) : eq(sema.yapimlar.slug, slug));
  if (cakisma.length) return { hata: `“${slug}” adresi başka bir yapımda kullanılıyor.` };

  let yeniId = id;
  try {
    const afis = await gorselAl(f, "afis", "afis");
    const kapak = await gorselAl(f, "kapak", "kapak");
    const deger = {
      ad,
      slug,
      tur: (metin(f, "tur") === "film" ? "film" : "dizi") as "dizi" | "film",
      yon: (metin(f, "yon") === "yatay" ? "yatay" : "dikey") as "dikey" | "yatay",
      slogan: metin(f, "slogan"),
      ozet: metin(f, "ozet"),
      turler: metin(f, "turler").split(",").map((s) => s.trim()).filter(Boolean),
      yil: sayi(f, "yil"),
      yasSiniri: metin(f, "yasSiniri") || "7+",
      durum: (["taslak", "yayinda", "yakinda"].includes(metin(f, "durum")) ? metin(f, "durum") : "taslak") as "taslak" | "yayinda" | "yakinda",
      oneCikan: f.get("oneCikan") === "on",
      sira: sayi(f, "sira") ?? 0,
      ...(afis !== undefined ? { afisUrl: afis || null } : {}),
      ...(kapak !== undefined ? { kapakUrl: kapak || null } : {}),
    };
    if (id) await db.update(sema.yapimlar).set(deger).where(eq(sema.yapimlar.id, id));
    else [{ id: yeniId }] = await db.insert(sema.yapimlar).values(deger).returning({ id: sema.yapimlar.id });
    if (deger.oneCikan) await db.update(sema.yapimlar).set({ oneCikan: false }).where(ne(sema.yapimlar.id, yeniId!));
  } catch (e) {
    return { hata: (e as Error).message };
  }
  yenile();
  if (!id) redirect(`/admin/yapimlar/${yeniId}`);
  return { tamam: "Kaydedildi." };
}

export async function yapimSil(f: FormData) {
  await adminGerekli();
  const id = sayi(f, "id");
  if (id) await db.delete(sema.yapimlar).where(eq(sema.yapimlar.id, id));
  yenile();
  redirect("/admin/yapimlar");
}

// ---------------- Bölümler ----------------

export async function bolumKaydet(_: FormDurumu, f: FormData): Promise<FormDurumu> {
  await adminGerekli();
  const id = sayi(f, "id");
  const yapimId = sayi(f, "yapimId");
  if (!yapimId) return { hata: "Yapım bulunamadı." };
  const ad = metin(f, "ad");
  if (!ad) return { hata: "Bölüm adı boş olamaz." };
  const no = sayi(f, "no");
  if (!no || no < 1) return { hata: "Bölüm numarası 1 ya da daha büyük olmalı." };
  const kaynakTur = metin(f, "kaynakTur") as KaynakTur;
  if (!["bunny", "youtube", "vimeo", "link"].includes(kaynakTur)) return { hata: "Video kaynağı seçin." };
  const durum = metin(f, "durum") as "taslak" | "yayinda" | "zamanli";
  const tarihMetni = metin(f, "yayinTarihi");
  const yayinTarihi = tarihMetni ? new Date(tarihMetni) : null;
  if (durum === "zamanli" && (!yayinTarihi || isNaN(+yayinTarihi))) return { hata: "Zamanlı yayın için tarih ve saat seçin." };
  if (durum === "yayinda" && !metin(f, "kaynak")) return { hata: "Yayına almak için önce bir video ekleyin." };

  try {
    const kapak = await gorselAl(f, "kapak", "bolum");
    const deger = {
      yapimId,
      ad,
      no,
      sezon: sayi(f, "sezon") ?? 1,
      ozet: metin(f, "ozet"),
      sureSn: Math.round(sayi(f, "sureSn") ?? 0),
      kaynakTur,
      kaynak: metin(f, "kaynak"),
      durum: ["taslak", "yayinda", "zamanli"].includes(durum) ? durum : "taslak",
      yayinTarihi: durum === "zamanli" ? yayinTarihi : durum === "yayinda" ? (yayinTarihi ?? new Date()) : yayinTarihi,
      ...(kapak !== undefined ? { kapakUrl: kapak || null } : {}),
    };
    if (id) await db.update(sema.bolumler).set(deger).where(eq(sema.bolumler.id, id));
    else await db.insert(sema.bolumler).values(deger);
  } catch (e) {
    return { hata: (e as Error).message };
  }
  yenile();
  redirect(`/admin/yapimlar/${yapimId}`);
}

export async function bolumSil(f: FormData) {
  await adminGerekli();
  const id = sayi(f, "id");
  const yapimId = sayi(f, "yapimId");
  if (id) await db.delete(sema.bolumler).where(eq(sema.bolumler.id, id));
  yenile();
  redirect(`/admin/yapimlar/${yapimId}`);
}

export async function bolumDurumDegistir(f: FormData) {
  await adminGerekli();
  const id = sayi(f, "id");
  const durum = metin(f, "durum") as "taslak" | "yayinda";
  if (id) {
    await db
      .update(sema.bolumler)
      .set({ durum, ...(durum === "yayinda" ? { yayinTarihi: new Date() } : {}) })
      .where(eq(sema.bolumler.id, id));
  }
  yenile();
}

// ---------------- Bunny yükleme ----------------

export async function bunnyYuklemeBaslat(baslik: string) {
  await adminGerekli();
  if (!bunnyHazirMi()) throw new Error("Bunny Stream ayarlı değil.");
  const guid = await bunnyVideoOlustur(baslik || "Yeni video");
  return bunnyYuklemeImzasi(guid);
}

export async function bunnyDurumSorgula(guid: string) {
  await adminGerekli();
  return bunnyVideoDurumu(guid);
}

// ---------------- Reklamlar ----------------

export async function reklamAyarKaydet(f: FormData) {
  await adminGerekli();
  await ayarKaydet("reklam", { aktif: f.get("aktif") === "on", siklik: Math.max(1, sayi(f, "siklik") ?? 3) });
  yenile();
}

export async function reklamKaydet(_: FormDurumu, f: FormData): Promise<FormDurumu> {
  await adminGerekli();
  const ad = metin(f, "ad");
  if (!ad) return { hata: "Reklam adı boş olamaz." };
  const kaynak = metin(f, "kaynak");
  if (!kaynak) return { hata: "Reklam videosu ekleyin." };
  const atlanamaz = f.get("atlanamaz") === "on";
  const deger = {
    ad,
    kaynakTur: (metin(f, "kaynakTur") === "bunny" ? "bunny" : "link") as "bunny" | "link",
    kaynak,
    hedefUrl: metin(f, "hedefUrl") || null,
    atlaSn: atlanamaz ? null : Math.max(0, sayi(f, "atlaSn") ?? 5),
    agirlik: Math.max(1, sayi(f, "agirlik") ?? 1),
    aktif: f.get("aktif") === "on",
  };
  const id = sayi(f, "id");
  if (id) await db.update(sema.reklamlar).set(deger).where(eq(sema.reklamlar.id, id));
  else await db.insert(sema.reklamlar).values(deger);
  yenile();
  redirect("/admin/reklamlar");
}

export async function reklamSil(f: FormData) {
  await adminGerekli();
  const id = sayi(f, "id");
  if (id) await db.delete(sema.reklamlar).where(eq(sema.reklamlar.id, id));
  yenile();
  redirect("/admin/reklamlar");
}

// ---------------- İlk kurulum ----------------

/** Veritabanı boşsa hazır dizileri (Yarının Haberi, Devir Teslim) ekler. Bölümler taslak gelir; videoları panelden eklenir. */
export async function hazirIcerikYukle() {
  await adminGerekli();
  const { default: veri } = await import("@/db/tohum-verisi.json");
  for (const { bolumler, ...yapim } of veri as unknown as (typeof sema.yapimlar.$inferInsert & { bolumler: (typeof sema.bolumler.$inferInsert)[] })[]) {
    const var_ = await db.select({ id: sema.yapimlar.id }).from(sema.yapimlar).where(eq(sema.yapimlar.slug, yapim.slug));
    if (var_.length) continue;
    const [{ id }] = await db.insert(sema.yapimlar).values(yapim).returning({ id: sema.yapimlar.id });
    for (const b of bolumler) await db.insert(sema.bolumler).values({ ...b, yapimId: id });
  }
  yenile();
  redirect("/admin/yapimlar");
}

// ---------------- Mesajlar ----------------

export async function mesajOkundu(f: FormData) {
  await adminGerekli();
  const id = sayi(f, "id");
  if (id) await db.update(sema.mesajlar).set({ okundu: metin(f, "okundu") === "1" }).where(eq(sema.mesajlar.id, id));
  revalidatePath("/admin/mesajlar");
}

export async function mesajSil(f: FormData) {
  await adminGerekli();
  const id = sayi(f, "id");
  if (id) await db.delete(sema.mesajlar).where(eq(sema.mesajlar.id, id));
  yenile(); // öne çıkarılmış olabilir: ana sayfadaki "İzleyicilerden" köşesi de yenilensin
  revalidatePath("/admin/mesajlar");
}
