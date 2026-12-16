import Link from "next/link";
import type { KartYapim } from "@/lib/veri";

export function AfisKarti({ y, genis }: { y: KartYapim; genis?: boolean }) {
  const yakinda = y.durum === "yakinda";
  return (
    <Link href={`/dizi/${y.slug}`}
      className={`group snap-start shrink-0 ${genis ? "w-full" : "w-[38vw] sm:w-[200px] lg:w-[220px]"}`}>
      <div className="relative aspect-[9/16] overflow-hidden rounded-2xl bg-yuzey kart-golge">
        {y.afisUrl ? (
          <img src={y.afisUrl} alt={y.ad} loading="lazy"
            className="size-full object-cover transition duration-500 ease-[var(--ease-apple)] group-hover:scale-[1.04]" />
        ) : (
          <div className="grid size-full place-items-center p-4 text-center text-xl font-bold">{y.ad}</div>
        )}
        <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10" />
        {yakinda && <span className="absolute left-2.5 top-2.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-black">YAKINDA</span>}
        {!yakinda && y.yon === "dikey" && (
          <span className="absolute left-2.5 top-2.5 rounded-full cam-acik px-2.5 py-1 text-[11px] font-semibold">Dikey</span>
        )}
      </div>
      <div className="mt-2.5 px-0.5">
        <p className="truncate text-[15px] font-semibold">{y.ad}</p>
        <p className="truncate text-[13px] text-soluk">
          {yakinda ? "Çok yakında" : y.tur === "film" ? `Film · ${y.turler[0] ?? ""}` : `${y.bolumSayisi} bölüm · ${y.turler[0] ?? ""}`}
        </p>
      </div>
    </Link>
  );
}

export type KartBolum = {
  id: number;
  no: number;
  sezon: number;
  ad: string;
  ozet: string;
  sureSn: number;
  kapakUrl: string | null;
  yapimSlug: string;
  yapimAd: string;
  yon: "dikey" | "yatay";
};

export function BolumKarti({ b, ilerleme, ustYazi }: { b: KartBolum; ilerleme?: number; ustYazi?: string }) {
  const dikey = b.yon === "dikey";
  return (
    <Link href={`/izle/${b.yapimSlug}/${b.id}`}
      className={`group snap-start shrink-0 ${dikey ? "w-[34vw] sm:w-[170px] lg:w-[180px]" : "w-[72vw] sm:w-[320px]"}`}>
      <div className={`relative overflow-hidden rounded-2xl bg-yuzey kart-golge ${dikey ? "aspect-[9/16]" : "aspect-video"}`}>
        {b.kapakUrl && (
          <img src={b.kapakUrl} alt="" loading="lazy" className="size-full object-cover transition duration-500 ease-[var(--ease-apple)] group-hover:scale-[1.04]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/0 to-black/0" />
        <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10" />
        <span className="absolute bottom-3 left-3 grid size-9 place-items-center rounded-full cam-acik opacity-90 transition group-hover:scale-110 group-hover:bg-white group-hover:text-black">
          <svg viewBox="0 0 24 24" className="size-4 translate-x-[1px]" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.52.85l12.2-7.5a1 1 0 0 0 0-1.7L8.52 3.65A1 1 0 0 0 7 4.5Z" /></svg>
        </span>
        {ilerleme !== undefined && (
          <div className="absolute inset-x-3 bottom-1.5 h-[3px] overflow-hidden rounded-full bg-white/25">
            <div className="h-full bg-white" style={{ width: `${Math.min(100, ilerleme * 100)}%` }} />
          </div>
        )}
      </div>
      <div className="mt-2.5 px-0.5">
        <p className="text-[12px] font-medium uppercase tracking-wide text-soluk-2">{ustYazi ?? `${b.no}. Bölüm`}</p>
        <p className="truncate text-[15px] font-semibold">{b.ad}</p>
      </div>
    </Link>
  );
}
