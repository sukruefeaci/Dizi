"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { KartYapim } from "@/lib/veri";
import { AfisKarti, BolumKarti, type KartBolum } from "@/components/Kartlar";
import { Ikon } from "@/components/Ikon";
import { BosDurum } from "@/components/BosDurum";
import { SayfaBasligi } from "@/components/Izgara";

const kucult = (s: string) => s.toLocaleLowerCase("tr-TR");

export function AraIcerik({ yapimlar, bolumler, q0, tur0 }: { yapimlar: KartYapim[]; bolumler: KartBolum[]; q0: string; tur0: string }) {
  const [q, setQ] = useState(q0);
  const [tur, setTur] = useState(tur0);
  const girdi = useRef<HTMLInputElement>(null);
  const turler = useMemo(() => [...new Set(yapimlar.flatMap((y) => y.turler))], [yapimlar]);

  // Adres çubuğunu sessizce güncelle (geri tuşu ve paylaşım için)
  useEffect(() => {
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (tur) p.set("tur", tur);
    const s = p.toString();
    history.replaceState(null, "", s ? `/ara?${s}` : "/ara");
  }, [q, tur]);

  const k = kucult(q.trim());
  const y = yapimlar.filter((x) => (!tur || x.turler.includes(tur)) && (!k || kucult([x.ad, x.ozet, x.slogan, ...x.turler].join(" ")).includes(k)));
  const b = k ? bolumler.filter((x) => kucult(`${x.ad} ${x.ozet} ${x.yapimAd}`).includes(k) && (!tur || yapimlar.find((z) => z.slug === x.yapimSlug)?.turler.includes(tur))) : [];

  return (
    <div className="mx-auto max-w-[1500px] px-[var(--kenar)] pt-28 pb-10 sm:pt-32">
      <SayfaBasligi ust="Keşfet" baslik="Ne izlesek?" />
      <div className="relative mt-8 max-w-2xl anim-belir [animation-delay:120ms]">
        <Ikon ad="ara" className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-[21px] text-soluk" />
        <input ref={girdi} value={q} onChange={(e) => setQ(e.target.value)} autoFocus placeholder="Dizi, bölüm ya da tür ara"
          enterKeyHint="search"
          className="h-16 w-full rounded-full bg-yuzey-2 pl-14 pr-14 text-[17px] outline-none ring-1 ring-cizgi transition placeholder:text-soluk-2 focus:bg-yuzey focus:ring-2 focus:ring-vurgu/60 golge" />
        <AnimatePresence>
          {q && (
            <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} onClick={() => { setQ(""); girdi.current?.focus(); }}
              aria-label="Temizle" className="absolute right-4 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-yuzey-3 text-[14px]">
              <Ikon ad="kapat" strokeWidth={2.5} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {turler.length > 0 && (
        <div className="-mx-[var(--kenar)] mt-6">
          <div className="yatay-kaydir gap-2 py-1">
            {["", ...turler].map((t) => (
              <button key={t || "hepsi"} onClick={() => setTur(t)}
                className={`relative h-10 shrink-0 rounded-full px-5 text-[14px] font-semibold transition active:scale-95 ${tur === t ? "text-ters-metin" : "bg-yuzey-2 hover:bg-yuzey-3"}`}>
                {tur === t && <motion.span layoutId="ara-tur" className="absolute inset-0 rounded-full bg-ters" transition={{ type: "spring", stiffness: 450, damping: 34 }} />}
                <span className="relative">{t || "Tümü"}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <h2 className="baslik-orta mt-10 text-[22px]">{k ? `“${q.trim()}” için ${y.length} yapım` : tur ? `${tur} yapımları` : "Tüm yapımlar"}</h2>
      {y.length ? (
        <motion.div layout className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          <AnimatePresence mode="popLayout" initial={false}>
            {y.map((x) => (
              <motion.div key={x.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.2 } }}>
                <AfisKarti y={x} genis />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <BosDurum emoji="🔎" baslik="Eşleşen yapım yok" yazi="Yazımı kontrol et ya da başka bir tür dene." />
      )}

      {b.length > 0 && (
        <>
          <h2 className="baslik-orta mt-14 text-[22px]">Bölümler</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 lg:grid-cols-6">
            {b.map((x) => <BolumKarti key={x.id} b={x} genis ustYazi={`${x.yapimAd} · ${x.no}. Bölüm`} />)}
          </div>
        </>
      )}
    </div>
  );
}
