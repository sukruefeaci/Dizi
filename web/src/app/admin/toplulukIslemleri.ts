"use server";
import { revalidatePath, updateTag } from "next/cache";
import { eq, ne } from "drizzle-orm";
import { db, sema } from "@/db";
import { adminGerekli } from "@/lib/oturum";
import { gorselKaydet } from "@/lib/depo";
import { KATALOG_ETIKETI } from "@/lib/veri";
import { bildirimGonder } from "@/lib/topluluk";

export type IslemDurumu = { hata?: string; tamam?: string } | undefined;

const metin = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const sayi = (f: FormData, k: string) => { const s = metin(f, k); return s === "" ? null : Number(s); };

function yenile(yol: string) {
  updateTag(KATALOG_ETIKETI);
  revalidatePath("/", "layout");
  revalidatePath(yol);
}

// ---------------- Oylama ----------------

export async function oylamaOlustur(_: IslemDurumu, f: FormData): Promise<IslemDurumu> {
  await adminGerekli();
  const baslik = metin(f, "baslik").slice(0, 120);
  if (!baslik) return { hata: "Oylama başlığı boş olamaz." };
  const secenekler: { ad: string; aciklama: string; gorsel: File | null }[] = [];
  for (let i = 0; i < 4; i++) {
    const ad = metin(f, `ad${i}`).slice(0, 80);
    if (!ad) continue;
    const g = f.get(`gorsel${i}`);
    secenekler.push({ ad, aciklama: metin(f, `aciklama${i}`).slice(0, 200), gorsel: g instanceof File && g.size > 0 ? g : null });
  }
  if (secenekler.length < 2) return { hata: "En az 2 seçenek yazın." };
  let gorseller: (string | null)[];
  try {
    gorseller = await Promise.all(secenekler.map((s) => (s.gorsel ? gorselKaydet(s.gorsel, "oylama") : null)));
  } catch (e) {
    return { hata: e instanceof Error ? e.message : "Görsel yüklenemedi." };
  }
  const aktif = f.get("aktif") === "on";
  const [o] = await db.insert(sema.oylamalar).values({ baslik, aciklama: metin(f, "aciklama").slice(0, 300), aktif }).returning({ id: sema.oylamalar.id });
  await db.insert(sema.oylamaSecenekleri).values(secenekler.map((s, i) => ({ oylamaId: o.id, ad: s.ad, aciklama: s.aciklama, gorselUrl: gorseller[i], sira: i })));
  if (aktif) await db.update(sema.oylamalar).set({ aktif: false }).where(ne(sema.oylamalar.id, o.id));
  yenile("/admin/oylamalar");
  return { tamam: aktif ? "Oylama oluşturuldu ve ana sayfada yayında." : "Oylama oluşturuldu (kapalı)." };
}

export async function oylamaDurum(f: FormData) {
  await adminGerekli();
  const id = sayi(f, "id");
  if (!id) return;
  const aktif = metin(f, "aktif") === "1";
  if (aktif) await db.update(sema.oylamalar).set({ aktif: false }).where(ne(sema.oylamalar.id, id));
  await db.update(sema.oylamalar).set({ aktif }).where(eq(sema.oylamalar.id, id));
  yenile("/admin/oylamalar");
}

export async function oylamaSil(f: FormData) {
  await adminGerekli();
  const id = sayi(f, "id");
  if (id) {
    await db.delete(sema.oylamaOylari).where(eq(sema.oylamaOylari.oylamaId, id));
    await db.delete(sema.oylamalar).where(eq(sema.oylamalar.id, id));
  }
  yenile("/admin/oylamalar");
}

// ---------------- İzleyicilerden ----------------

export async function mesajOneCikar(f: FormData) {
  await adminGerekli();
  const id = sayi(f, "id");
  if (id) await db.update(sema.mesajlar).set({ oneCikan: metin(f, "one") === "1" }).where(eq(sema.mesajlar.id, id));
  yenile("/admin/mesajlar");
}

// ---------------- Bildirim ----------------

export async function bildirimYolla(_: IslemDurumu, f: FormData): Promise<IslemDurumu> {
  await adminGerekli();
  const baslik = metin(f, "baslik").slice(0, 80);
  const mesaj = metin(f, "mesaj").slice(0, 200);
  let url = metin(f, "url") || "/";
  if (!baslik || !mesaj) return { hata: "Başlık ve mesaj gerekli." };
  if (!url.startsWith("/")) {
    try { const u = new URL(url); url = u.pathname + u.search; } catch { return { hata: "Bağlantı geçersiz. /izle/... gibi site içi bir yol yazın." }; }
  }
  const gorsel = metin(f, "gorsel") || null;
  try {
    const s = await bildirimGonder({ baslik, mesaj, url, gorsel: gorsel && /^https:\/\//.test(gorsel) ? gorsel : null });
    revalidatePath("/admin/bildirimler");
    if (!s.toplam) return { hata: "Henüz abone yok; bildirim gönderilmedi." };
    return { tamam: `${s.basarili}/${s.toplam} kişiye gönderildi.${s.silinen ? ` ${s.silinen} eski abonelik temizlendi.` : ""}${s.hatali ? ` ${s.hatali} hata.` : ""}` };
  } catch (e) {
    return { hata: e instanceof Error ? e.message : "Gönderilemedi." };
  }
}
