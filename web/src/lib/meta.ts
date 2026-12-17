import type { KartYapim } from "./veri";

/** Yapımın kısa bilgi çipleri: Dizi · Dikey · Tür · Yıl · Bölüm sayısı. */
export function metaYazi(y: Pick<KartYapim, "tur" | "turler" | "yil" | "bolumSayisi" | "yon">) {
  return [
    y.tur === "film" ? "Film" : "Dizi",
    y.yon === "dikey" ? "Dikey" : null,
    y.turler.slice(0, 2).join(", "),
    y.yil,
    y.tur === "dizi" && y.bolumSayisi ? `${y.bolumSayisi} bölüm` : null,
  ].filter(Boolean) as (string | number)[];
}
