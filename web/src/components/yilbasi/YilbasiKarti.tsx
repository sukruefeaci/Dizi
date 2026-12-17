"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { yeniYilHedefi } from "@/lib/yilbasi";
import { gorsel } from "@/lib/gorsel";
import { KAR_OLAYI, karAcikMi, karAyarla } from "./Kar";

export type Maraton = { ad: string; slug: string; ilkBolumId: number; bolumSayisi: number; toplamDk: number; afisUrl: string | null };

function Hane({ deger, ad }: { deger: number | null; ad: string }) {
  const y = deger === null ? "--" : String(deger).padStart(2, "0");
  return (
    <div className="flex flex-col items-center">
      <div className="relative grid h-[64px] w-[62px] place-items-center overflow-hidden rounded-2xl bg-white/10 ring-1 ring-white/15 backdrop-blur sm:h-[84px] sm:w-[80px]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={y} initial={{ y: -28, opacity: 0, filter: "blur(4px)" }} animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
            exit={{ y: 28, opacity: 0, filter: "blur(4px)" }} transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="font-baslik text-[32px] font-bold tabular-nums tracking-[-0.03em] sm:text-[44px]">{y}</motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">{ad}</span>
    </div>
  );
}

const KONFETI = ["🎉", "✨", "🎆", "🥂", "⭐", "🎊"];

/** Ana sayfada yeni yıla geri sayım + yılbaşı maratonu (yalnızca yılbaşı döneminde görünür). */
export function YilbasiKarti({ maraton }: { maraton: Maraton | null }) {
  const [kalan, setKalan] = useState<number | null>(null);
  const [yil, setYil] = useState<number>(() => yeniYilHedefi().yil);
  const [kar, setKar] = useState(true);

  useEffect(() => {
    const t = () => {
      const h = yeniYilHedefi();
      setYil(h.yil);
      setKalan(Math.max(0, h.zaman - Date.now()));
    };
    t();
    const z = setInterval(t, 1000);
    const k = () => setKar(karAcikMi());
    k();
    window.addEventListener(KAR_OLAYI, k);
    return () => { clearInterval(z); window.removeEventListener(KAR_OLAYI, k); };
  }, []);

  // 1 Ocak'ta hedef bir sonraki yıla kayar; ilk 6 gün "mutlu yıllar" göster
  const ocak = kalan !== null && kalan === 0;
  const sn = kalan === null ? null : Math.floor(kalan / 1000);
  const parca = sn === null ? null : { g: Math.floor(sn / 86400), s: Math.floor((sn % 86400) / 3600), d: Math.floor((sn % 3600) / 60), n: sn % 60 };

  return (
    <section className="yilbasi-blok mx-auto mb-12 max-w-[1500px] px-[var(--kenar)]">
      <div data-tema="koyu" className="grenli relative overflow-hidden rounded-[30px] bg-[#120b16] p-6 text-white sm:rounded-[36px] sm:p-10">
        {/* Arka plan ışıltıları */}
        <div className="pointer-events-none absolute -left-20 -top-28 size-80 rounded-full bg-[#e4252b]/35 blur-[110px]" />
        <div className="pointer-events-none absolute -bottom-32 right-10 size-96 rounded-full bg-[#1f9d55]/30 blur-[120px]" />
        <div className="pointer-events-none absolute right-1/3 top-0 size-60 rounded-full bg-[#ffd23f]/15 blur-[100px]" />

        <div className="relative grid items-center gap-10 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-[#ffd23f]">
              <motion.span animate={{ rotate: [0, -15, 15, 0] }} transition={{ duration: 2, repeat: Infinity, repeatDelay: 2 }}>🎄</motion.span>
              {ocak ? "Yeni yıl" : "Yılbaşı geri sayımı"}
            </p>
            {ocak ? (
              <>
                <h2 className="baslik-dev mt-3 text-[40px] sm:text-[58px]">Mutlu yıllar! <span className="inline-block">🎆</span></h2>
                <p className="mt-3 max-w-md text-[16px] leading-relaxed text-white/75">{yil} senin yılın olsun. Yeni yıla yeni bir diziyle başla.</p>
                <div aria-hidden className="pointer-events-none absolute inset-0">
                  {Array.from({ length: 14 }, (_, i) => (
                    <motion.span key={i} className="absolute text-[22px]" style={{ left: `${(i * 37) % 100}%`, top: "100%" }}
                      animate={{ y: [-10, -260 - (i % 4) * 40], opacity: [0, 1, 0], rotate: [0, (i % 2 ? 1 : -1) * 120] }}
                      transition={{ duration: 3 + (i % 3), repeat: Infinity, delay: i * 0.35 }}>{KONFETI[i % KONFETI.length]}</motion.span>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h2 className="baslik-dev mt-3 text-[36px] sm:text-[52px] text-balance">{yil}’ye ne kaldı?</h2>
                <div className="mt-6 flex gap-2.5 sm:gap-3.5" aria-live="off">
                  <Hane deger={parca?.g ?? null} ad="gün" />
                  <Hane deger={parca?.s ?? null} ad="saat" />
                  <Hane deger={parca?.d ?? null} ad="dakika" />
                  <Hane deger={parca?.n ?? null} ad="saniye" />
                </div>
              </>
            )}
            <button onClick={() => karAyarla(!kar)}
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-[13.5px] font-semibold ring-1 ring-white/15 transition hover:bg-white/15 active:scale-95">
              <span>❄️</span>{kar ? "Karı durdur" : "Kar yağsın"}
            </button>
          </div>

          {maraton && (
            <Link href={`/izle/${maraton.slug}/${maraton.ilkBolumId}`}
              className="group relative flex items-center gap-5 rounded-[26px] bg-white/[0.07] p-4 ring-1 ring-white/12 transition duration-300 hover:-translate-y-1 hover:bg-white/[0.11] sm:p-5">
              {maraton.afisUrl && (
                <img src={gorsel(maraton.afisUrl, 256)} alt="" loading="lazy"
                  className="aspect-[9/16] w-[86px] shrink-0 rounded-2xl object-cover shadow-xl ring-1 ring-white/15 transition duration-500 group-hover:rotate-[-3deg] sm:w-[104px]" />
              )}
              <div className="min-w-0">
                <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#3ddc84]">🍿 Yılbaşı maratonu</p>
                <p className="mt-1.5 font-baslik text-[21px] font-bold leading-tight tracking-[-0.02em] sm:text-[24px]">
                  {maraton.ad}: tamamı {maraton.toplamDk} dakika
                </p>
                <p className="mt-1 text-[14px] text-white/65">{maraton.bolumSayisi} bölüm · tek oturuşta biter</p>
                <span className="dugme-ana mt-4 h-10 px-5 text-[14px]">Maratona başla <span className="transition group-hover:translate-x-1">→</span></span>
              </div>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
