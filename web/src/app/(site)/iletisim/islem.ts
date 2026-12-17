"use server";
import { and, eq, gt, sql } from "drizzle-orm";
import { db, sema } from "@/db";

export type IletisimDurumu = { tamam?: boolean; hata?: string; alanlar?: Record<string, string> } | null;

const KONULAR = ["parmak", "genel", "oneri", "hata", "isbirligi", "reklam", "telif", "kvkk"] as const;

export async function mesajGonder(_: IletisimDurumu, f: FormData): Promise<IletisimDurumu> {
  const al = (k: string) => String(f.get(k) ?? "").trim();
  const ad = al("ad").slice(0, 80);
  const eposta = al("eposta").slice(0, 160).toLowerCase();
  const konu = (KONULAR as readonly string[]).includes(al("konu")) ? al("konu") : "genel";
  const mesaj = al("mesaj").slice(0, 4000);
  const paylasimIzni = konu === "parmak" && f.get("paylasimIzni") === "on";
  const alanlar = { ad, eposta, konu, mesaj };

  // Robot tuzakları: görünmez alan doldurulmuşsa ya da form çok hızlı gönderildiyse sessizce kabul et
  const acilis = Number(al("acilis"));
  if (al("web") || (acilis && Date.now() - acilis < 2500)) return { tamam: true };

  if (ad.length < 2) return { hata: "Adını yazar mısın?", alanlar };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(eposta)) return { hata: "Geçerli bir e-posta adresi gir; cevabı oraya yazacağız.", alanlar };
  if (mesaj.length < 10) return { hata: "Mesajın biraz kısa kaldı, biraz daha anlatır mısın?", alanlar };

  // Aynı adresten saatte en fazla 3 mesaj
  const [{ sayi }] = await db
    .select({ sayi: sql<number>`count(*)`.mapWith(Number) })
    .from(sema.mesajlar)
    .where(and(eq(sema.mesajlar.eposta, eposta), gt(sema.mesajlar.olusturma, sql`now() - interval '1 hour'`)));
  if (sayi >= 3) return { hata: "Kısa sürede çok mesaj gönderdin. Biraz sonra tekrar dene.", alanlar };

  await db.insert(sema.mesajlar).values({ ad, eposta, konu, mesaj, paylasimIzni });
  return { tamam: true };
}
