"use client";
import { paylasimKaydet } from "./izci";
import { bildir } from "@/components/ui/Bildirim";

/** wa: WhatsApp · ps: telefonun paylaş menüsü · kp: link kopyalama */
export type Kanal = "wa" | "ps" | "kp";
/** son: bölüm sonu kartı · oyn: oynatıcıdaki paylaş düğmesi · dz: dizi sayfası */
export type Yer = "son" | "oyn" | "dz";

export type Paylasim = {
  yol: string; // örn. /izle/sis-saati/2
  mesaj: string;
  yer: Yer;
  yapim?: string;
  bolumId?: number;
  t?: number; // bu saniyeden açılsın
};

export function paylasimLinki(p: Paylasim, kanal: Kanal) {
  const q = new URLSearchParams({ p: `${kanal}-${p.yer}` });
  if (p.t && p.t > 0) q.set("t", String(Math.floor(p.t)));
  return `${location.origin}${p.yol}?${q}`;
}

const sec = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];

/** Merak uyandıran hazır paylaşım mesajları. */
export const mesajlar = {
  bolumSonu: (ad: string, no: number) =>
    sec([
      `"${ad}" ${no}. bölümü izledim, sonu inanılmaz 😱 Sen de 1. bölümden başla, sonra konuşalım:`,
      `Şu diziye bak 👀 "${ad}" — kısa bölümler, Türkçe, ücretsiz. ${no}. bölüme gelince bana yaz 😅`,
      `"${ad}" diye bir dizi buldum, bırakamıyorum 🙈 Bölümler kısa, hemen bitiyor:`,
    ]),
  diziBitti: (ad: string) => `"${ad}" dizisini bitirdim, çok iyiydi 🍿 Sen de izle, sonra konuşalım:`,
  film: (ad: string) => `"${ad}" filmini izledim, mutlaka izle 🍿 Kısa ve ücretsiz:`,
  sahne: (ad: string, no: number, sure: string) => `"${ad}" ${no}. bölümde şu sahneye bak 👀 ⏱️ ${sure}`,
  bolum: (ad: string, no: number) => `"${ad}" ${no}. bölüme bak 👀 Kısa, Türkçe ve ücretsiz:`,
  dizi: (ad: string) => `Şu diziye bak 👀 "${ad}" — telefona özel, kısa bölümlü Türkçe animasyon. Ücretsiz:`,
};

export async function paylas(p: Paylasim, kanal: Kanal): Promise<Kanal> {
  // Paylaş menüsü yoksa (çoğu bilgisayar) linki kopyala
  if (kanal === "ps" && !navigator.share) kanal = "kp";
  const url = paylasimLinki(p, kanal);
  paylasimKaydet({ kanal, yer: p.yer, yapim: p.yapim, bolumId: p.bolumId });
  if (kanal === "wa") {
    window.open(`https://wa.me/?text=${encodeURIComponent(`${p.mesaj} ${url}`)}`, "_blank", "noopener");
  } else if (kanal === "ps") {
    try { await navigator.share({ text: p.mesaj, url }); } catch {}
  } else {
    try {
      await navigator.clipboard.writeText(`${p.mesaj} ${url}`);
      bildir("Mesaj ve link kopyalandı", "paylas");
    } catch {
      bildir("Kopyalanamadı", "paylas");
    }
  }
  return kanal;
}
