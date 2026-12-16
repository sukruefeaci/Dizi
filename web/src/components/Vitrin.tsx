import Link from "next/link";
import type { KartYapim } from "@/lib/veri";
import { ListeDugmesi } from "./ListeDugmesi";
import { Ikon } from "./Ikon";

export function metaYazi(y: Pick<KartYapim, "tur" | "turler" | "yil" | "yasSiniri" | "bolumSayisi" | "yon">) {
  return [
    y.tur === "film" ? "Film" : "Dizi",
    y.yon === "dikey" ? "Dikey" : null,
    y.turler.slice(0, 2).join(", "),
    y.yil,
    y.tur === "dizi" && y.bolumSayisi ? `${y.bolumSayisi} bölüm` : null,
  ].filter(Boolean);
}

/** Ana sayfanın büyük vitrini: telefonda dikey afiş, geniş ekranda yatay kapak. */
export function Vitrin({ y, izleHref, oynatYazi = "İzle" }: { y: KartYapim; izleHref: string | null; oynatYazi?: string }) {
  return (
    <section className="relative h-[86svh] min-h-[560px] max-h-[920px] w-full overflow-hidden">
      <picture>
        {y.kapakUrl && <source media="(min-width: 768px)" srcSet={y.kapakUrl} />}
        <img src={y.afisUrl ?? y.kapakUrl ?? ""} alt="" className="absolute inset-0 size-full object-cover object-top md:object-center" />
      </picture>
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black/10" />
      <div className="absolute inset-0 hidden md:block bg-gradient-to-r from-black/85 via-black/30 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 px-[var(--kenar)] pb-10 sm:pb-16 anim-belir">
        <div className="max-w-xl">
          <p className="hidden md:block text-[13px] font-semibold uppercase tracking-[0.14em] text-vurgu-acik">{y.durum === "yakinda" ? "Çok yakında" : "Öne çıkan"}</p>
          <h1 className={`baslik-buyuk mt-2 text-[44px] sm:text-[64px] lg:text-[76px] ${y.afisUrl ? "sr-only md:not-sr-only md:block" : ""}`}>{y.ad}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 text-[14px] text-soluk">
            <span className="rounded-[5px] border border-white/40 px-1.5 text-[12px] font-semibold text-white/80">{y.yasSiniri}</span>
            {metaYazi(y).map((m, i) => (
              <span key={i} className="flex items-center gap-2">{i > 0 && <span className="text-soluk-2">·</span>}{m}</span>
            ))}
          </p>
          {y.slogan && <p className="mt-4 text-[19px] sm:text-[22px] font-semibold tracking-[-0.015em]">{y.slogan}</p>}
          <p className="mt-2 line-clamp-2 md:line-clamp-3 text-[15px] leading-relaxed text-soluk sm:text-[16px]">{y.ozet}</p>
          <div className="mt-6 flex items-center gap-3">
            {izleHref ? (
              <Link href={izleHref} className="dugme-beyaz px-7"><Ikon ad="oynat" className="text-[16px]" />{oynatYazi}</Link>
            ) : (
              <span className="dugme-cam cursor-default">Çok yakında</span>
            )}
            <ListeDugmesi slug={y.slug} />
            <Link href={`/dizi/${y.slug}`} aria-label="Ayrıntılar" className="grid size-11 place-items-center rounded-full cam-acik hover:bg-white/25 transition text-[19px]">
              <Ikon ad="bilgi" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
