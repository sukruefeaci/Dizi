"use client";
import { Ikon } from "./Ikon";
import { mesajlar, paylas } from "@/lib/paylasim";

/** Dizi / film sayfasındaki paylaş düğmesi: hazır mesajla telefonun paylaş menüsü (yoksa kopyala). */
export function PaylasDugmesi({ baslik, slug, film }: { baslik: string; slug: string; film?: boolean }) {
  const tikla = () =>
    paylas({ yol: `/dizi/${slug}`, mesaj: film ? mesajlar.film(baslik) : mesajlar.dizi(baslik), yer: "dz", yapim: slug }, "ps");
  return (
    <button onClick={tikla} aria-label="Paylaş" title="Paylaş" className="dugme-yuvarlak">
      <Ikon ad="paylas" />
    </button>
  );
}
