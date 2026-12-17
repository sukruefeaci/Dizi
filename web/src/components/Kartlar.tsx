import Link from "next/link";
import type { KartYapim } from "@/lib/veri";
import { EgikKart } from "./EgikKart";
import { BolumIlerlemesi } from "./BolumIlerlemesi";
import { gorsel } from "@/lib/gorsel";

const OYNAT = "M7 4.5v15a1 1 0 0 0 1.52.85l12.2-7.5a1 1 0 0 0 0-1.7L8.52 3.65A1 1 0 0 0 7 4.5Z";

export function OynatRozeti({ buyuk }: { buyuk?: boolean }) {
  return (
    <span className={`grid place-items-center rounded-full bg-white/95 text-black shadow-lg transition duration-500 ease-[var(--ease-yay)] ${buyuk ? "size-14" : "size-11"} scale-75 opacity-0 group-hover:scale-100 group-hover:opacity-100`}>
      <svg viewBox="0 0 24 24" className={`${buyuk ? "size-6" : "size-5"} translate-x-[1px]`} fill="currentColor"><path d={OYNAT} /></svg>
    </span>
  );
}

export function AfisKarti({ y, genis, sira }: { y: KartYapim; genis?: boolean; sira?: number }) {
  const yakinda = y.durum === "yakinda";
  const yeni = !yakinda && y.sonBolum && Date.now() - new Date(y.sonBolum).getTime() < 7 * 864e5;
  return (
    <Link href={`/dizi/${y.slug}`} className={`group block snap-start shrink-0 ${genis ? "w-full" : "w-[40vw] sm:w-[200px] lg:w-[220px]"}`}>
      <EgikKart className="rounded-[22px]">
        <div className="relative aspect-[9/16] overflow-hidden rounded-[22px] bg-yuzey-2 golge">
          {y.afisUrl ? (
            <img src={gorsel(y.afisUrl, 384)} alt={y.ad} loading="lazy"
              className="size-full object-cover transition duration-700 ease-[var(--ease-apple)] group-hover:scale-[1.06]" />
          ) : (
            <div className="grid size-full place-items-center bg-gradient-to-br from-vurgu/30 to-mor/30 p-4 text-center font-baslik text-xl font-bold">{y.ad}</div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
          <div className="absolute inset-0 grid place-items-center"><OynatRozeti /></div>
          <div className="absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/10" />
          <div className="absolute left-2.5 top-2.5 flex gap-1.5">
            {yakinda && <span className="rounded-full bg-white px-2.5 py-1 text-[10.5px] font-extrabold tracking-wide text-black">YAKINDA</span>}
            {yeni && <span className="rounded-full bg-vurgu px-2.5 py-1 text-[10.5px] font-extrabold tracking-wide text-white">YENİ BÖLÜM</span>}
          </div>
          {sira !== undefined && <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent" />}
          {sira !== undefined && (
            <span className="absolute -bottom-4 left-2 font-baslik text-[92px] font-extrabold leading-none text-white/95 [text-shadow:0_4px_24px_rgba(0,0,0,0.6)] [-webkit-text-stroke:1px_rgba(0,0,0,0.25)]">{sira}</span>
          )}
        </div>
      </EgikKart>
      <div className="mt-3 px-1">
        <p className="truncate text-[15px] font-semibold tracking-[-0.01em] transition-colors group-hover:text-vurgu">{y.ad}</p>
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

const dk = (sn: number) => (sn ? `${Math.max(1, Math.round(sn / 60))} dk` : "");

export function BolumKarti({ b, ilerleme, ustYazi, genis }: { b: KartBolum; ilerleme?: number; ustYazi?: string; genis?: boolean }) {
  const dikey = b.yon === "dikey";
  return (
    <Link href={`/izle/${b.yapimSlug}/${b.id}`}
      className={`group block snap-start shrink-0 ${genis ? "w-full" : dikey ? "w-[36vw] sm:w-[176px] lg:w-[190px]" : "w-[74vw] sm:w-[340px]"}`}>
      <EgikKart className="rounded-[22px]" derece={8}>
        <div className={`relative overflow-hidden rounded-[22px] bg-yuzey-2 golge ${dikey ? "aspect-[9/16]" : "aspect-video"}`}>
          {b.kapakUrl && (
            <img src={gorsel(b.kapakUrl, 640)} alt={`${b.yapimAd ?? ""} ${b.no}. Bölüm: ${b.ad}`.trim()} loading="lazy" className="size-full object-cover transition duration-700 ease-[var(--ease-apple)] group-hover:scale-[1.06]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/0 to-black/0" />
          <div className="absolute inset-0 grid place-items-center"><OynatRozeti /></div>
          <div className="absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/10" />
          <span className="absolute left-3 top-3 grid size-8 place-items-center rounded-full bg-black/60 font-baslik text-[14px] font-bold text-white ring-1 ring-white/15">{b.no}</span>
          {b.sureSn > 0 && <span className="absolute right-3 top-3 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white">{dk(b.sureSn)}</span>}
          {ilerleme !== undefined ? (
            <div className="absolute inset-x-3 bottom-3 h-[4px] overflow-hidden rounded-full bg-white/25">
              <div className="h-full rounded-full bg-vurgu" style={{ width: `${Math.max(3, Math.min(100, ilerleme * 100))}%` }} />
            </div>
          ) : (
            <BolumIlerlemesi bolumId={b.id} />
          )}
        </div>
      </EgikKart>
      <div className="mt-3 px-1">
        <p className="truncate text-[12px] font-semibold uppercase tracking-wide text-soluk-2">{ustYazi ?? `${b.no}. Bölüm`}</p>
        <p className="truncate text-[15px] font-semibold tracking-[-0.01em] transition-colors group-hover:text-vurgu">{b.ad}</p>
      </div>
    </Link>
  );
}
