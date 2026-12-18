"use client";
import { AnimatePresence, motion } from "motion/react";
import type { KartYapim } from "@/lib/veri";
import { AfisKarti } from "./Kartlar";
import { BosDurum } from "./BosDurum";
import { SayfaReklami } from "./reklam/SayfaReklami";

export function SayfaBasligi({ baslik, alt, ust }: { baslik: string; alt?: string; ust?: string }) {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute -left-20 -top-24 size-72 rounded-full isik [--i:var(--color-vurgu)] opacity-[.15]" />
      <div className="pointer-events-none absolute left-32 -top-10 size-52 rounded-full isik [--i:var(--color-mor)] opacity-[.15]" />
      {ust && <p className="anim-belir relative text-[12px] font-bold uppercase tracking-[0.18em] text-vurgu">{ust}</p>}
      <h1 className="baslik-dev anim-belir relative mt-2 text-[44px] [animation-delay:50ms] sm:text-[64px]">{baslik}</h1>
      {alt && <p className="anim-belir relative mt-3 text-[16px] text-soluk [animation-delay:100ms] sm:text-[18px]">{alt}</p>}
    </div>
  );
}

export function Izgara({ baslik, alt, ust, ara, yapimlar, bos }: {
  baslik: string; alt?: string; ust?: string; yapimlar: KartYapim[];
  /** Başlık ile ızgara arasına konacak içerik (ör. tür çipleri) */
  ara?: React.ReactNode;
  bos?: { emoji: string; baslik: string; yazi?: string; dugme?: { yazi: string; href: string } } | null;
}) {
  return (
    <div className="mx-auto max-w-[1500px] px-[var(--kenar)] pt-28 pb-10 sm:pt-32">
      <SayfaBasligi baslik={baslik} alt={alt} ust={ust} />
      {ara && <div className="mt-8">{ara}</div>}
      {yapimlar.length > 0 && <SayfaReklami birim="serit" className="mt-8" />}
      {yapimlar.length ? (
        <motion.div layout className="mt-10 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          <AnimatePresence mode="popLayout" initial={false}>
            {yapimlar.map((y, i) => (
              <motion.div key={y.id} layout
                initial={{ opacity: 0, y: 30, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: Math.min(i, 12) * 0.05, type: "spring", stiffness: 160, damping: 20 } }}
                exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.25 } }}>
                <AfisKarti y={y} genis />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : bos ? (
        <BosDurum {...bos} />
      ) : null}
    </div>
  );
}
