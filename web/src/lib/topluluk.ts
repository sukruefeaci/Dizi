import "server-only";
import crypto from "node:crypto";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import webpush from "web-push";
import { db, sema } from "@/db";
import { ayarGetir, ayarKaydet, onbellek } from "./veri";
import { SITE } from "./site";

const { oylamalar, oylamaSecenekleri, oylamaOylari, mesajlar, bildirimAbonelikleri } = sema;

// ---------------- Oylama ----------------

export type SunulanOylama = {
  id: number;
  baslik: string;
  aciklama: string;
  secenekler: { id: number; ad: string; aciklama: string; gorselUrl: string | null }[];
};

async function aktifOylamaDb(): Promise<SunulanOylama | null> {
  const [o] = await db.select().from(oylamalar).where(eq(oylamalar.aktif, true)).orderBy(desc(oylamalar.id)).limit(1);
  if (!o) return null;
  const s = await db.select().from(oylamaSecenekleri).where(eq(oylamaSecenekleri.oylamaId, o.id)).orderBy(asc(oylamaSecenekleri.sira), asc(oylamaSecenekleri.id));
  if (s.length < 2) return null;
  return { id: o.id, baslik: o.baslik, aciklama: o.aciklama, secenekler: s.map((x) => ({ id: x.id, ad: x.ad, aciklama: x.aciklama, gorselUrl: x.gorselUrl })) };
}
export const aktifOylama = onbellek(aktifOylamaDb, "oylama");

/** Oy kimliği: IP + tarayıcı + oylama → tek yönlü özet. IP saklanmaz; aynı cihaz/ağ bir oylamada bir kez oy verir. */
export function oyKimligi(ip: string, ua: string, oylamaId: number) {
  const tuz = process.env.OTURUM_GIZLI ?? "pd-oylama";
  return crypto.createHash("sha256").update(`${tuz}|oy|${oylamaId}|${ip}|${ua}`).digest("base64url").slice(0, 22);
}

export async function oylamaSonucu(oylamaId: number, kimlik?: string) {
  const s = await db.select({ id: oylamaSecenekleri.id, oy: oylamaSecenekleri.oy }).from(oylamaSecenekleri).where(eq(oylamaSecenekleri.oylamaId, oylamaId));
  let secim: number | null = null;
  if (kimlik) {
    const [k] = await db.select({ s: oylamaOylari.secenekId }).from(oylamaOylari)
      .where(and(eq(oylamaOylari.oylamaId, oylamaId), eq(oylamaOylari.kimlik, kimlik))).limit(1);
    secim = k?.s ?? null;
  }
  return { oylar: Object.fromEntries(s.map((x) => [x.id, x.oy])) as Record<number, number>, toplam: s.reduce((t, x) => t + x.oy, 0), secim };
}

export async function oyVer(oylamaId: number, secenekId: number, kimlik: string): Promise<"tamam" | "zaten" | "gecersiz"> {
  const [o] = await db.select({ aktif: oylamalar.aktif }).from(oylamalar).where(eq(oylamalar.id, oylamaId)).limit(1);
  if (!o?.aktif) return "gecersiz";
  const [s] = await db.select({ id: oylamaSecenekleri.id }).from(oylamaSecenekleri)
    .where(and(eq(oylamaSecenekleri.id, secenekId), eq(oylamaSecenekleri.oylamaId, oylamaId))).limit(1);
  if (!s) return "gecersiz";
  const eklenen = await db.insert(oylamaOylari).values({ oylamaId, kimlik, secenekId }).onConflictDoNothing().returning({ k: oylamaOylari.kimlik });
  if (!eklenen.length) return "zaten";
  await db.update(oylamaSecenekleri).set({ oy: sql`${oylamaSecenekleri.oy} + 1` }).where(eq(oylamaSecenekleri.id, secenekId));
  return "tamam";
}

// ---------------- İzleyicilerden ----------------

/** Ana sayfada gösterilecek mesajlar: izinli + admin'in öne çıkardığı; yalnızca ilk ad görünür. */
async function izleyiciMesajlariDb() {
  const l = await db.select({ ad: mesajlar.ad, mesaj: mesajlar.mesaj }).from(mesajlar)
    .where(and(eq(mesajlar.oneCikan, true), eq(mesajlar.paylasimIzni, true))).orderBy(desc(mesajlar.olusturma)).limit(6);
  return l.map((m) => ({ ad: m.ad.trim().split(/\s+/)[0].slice(0, 30), mesaj: m.mesaj.length > 260 ? m.mesaj.slice(0, 257).trimEnd() + "…" : m.mesaj }));
}
export const izleyiciMesajlari = onbellek(izleyiciMesajlariDb, "izleyiciler");

// ---------------- Bildirimler (web push) ----------------

type Vapid = { publicKey: string; privateKey: string };

/** VAPID anahtarları: ortamda varsa onlar, yoksa ilk kullanımda üretilip veritabanında saklanır (ek ayar gerekmez). */
export async function vapidAnahtarlari(): Promise<Vapid> {
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY)
    return { publicKey: process.env.VAPID_PUBLIC_KEY, privateKey: process.env.VAPID_PRIVATE_KEY };
  const v = await ayarGetir<Vapid | null>("vapid", null);
  if (v?.publicKey && v.privateKey) return v;
  const yeni = webpush.generateVAPIDKeys();
  await ayarKaydet("vapid", yeni);
  // Aynı anda iki istek üretmiş olabilir: kayıtlı olanı esas al
  return (await ayarGetir<Vapid | null>("vapid", null)) ?? yeni;
}

export async function aboneEkle(a: { endpoint: string; p256dh: string; auth: string }) {
  await db.insert(bildirimAbonelikleri).values(a).onConflictDoUpdate({ target: bildirimAbonelikleri.endpoint, set: { p256dh: a.p256dh, auth: a.auth } });
}
export async function aboneSil(endpoint: string) {
  await db.delete(bildirimAbonelikleri).where(eq(bildirimAbonelikleri.endpoint, endpoint));
}
export async function aboneSayisi() {
  const [r] = await db.select({ n: sql<number>`count(*)`.mapWith(Number) }).from(bildirimAbonelikleri);
  return r?.n ?? 0;
}

/** Tüm abonelere bildirim gönderir; geçersizleşmiş abonelikleri temizler. */
export async function bildirimGonder(icerik: { baslik: string; mesaj: string; url: string; gorsel?: string | null }) {
  const v = await vapidAnahtarlari();
  webpush.setVapidDetails(SITE.url?.startsWith("https://") ? SITE.url : "https://www.parmakdizi.com", v.publicKey, v.privateKey);
  const liste = await db.select().from(bildirimAbonelikleri);
  const govde = JSON.stringify({ baslik: icerik.baslik, mesaj: icerik.mesaj, url: icerik.url, gorsel: icerik.gorsel ?? null });
  let basarili = 0, silinen = 0, hatali = 0;
  for (let i = 0; i < liste.length; i += 25) {
    await Promise.all(liste.slice(i, i + 25).map(async (a) => {
      try {
        await webpush.sendNotification({ endpoint: a.endpoint, keys: { p256dh: a.p256dh, auth: a.auth } }, govde, { TTL: 60 * 60 * 24 * 2, urgency: "normal" });
        basarili++;
      } catch (e) {
        const kod = (e as { statusCode?: number }).statusCode;
        if (kod === 404 || kod === 410) { await aboneSil(a.endpoint); silinen++; } else hatali++;
      }
    }));
  }
  return { toplam: liste.length, basarili, silinen, hatali };
}
