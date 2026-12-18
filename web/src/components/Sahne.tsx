"use client";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { KartYapim } from "@/lib/veri";
import { ListeDugmesi } from "./ListeDugmesi";
import { Ikon } from "./Ikon";
import { bildir } from "./ui/Bildirim";
import { metaYazi } from "@/lib/meta";
import { gorsel } from "@/lib/gorsel";
import { IsikZinciri } from "./yilbasi/IsikZinciri";

export type SahneOgesi = { y: KartYapim; izleHref: string | null; kapaklar: string[] };

const SURE = 8000;
const kap = { hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } }, exit: { transition: { staggerChildren: 0.03, staggerDirection: -1 } } };
const parca = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 160, damping: 22 } },
  exit: { opacity: 0, y: -12, transition: { duration: 0.2 } },
};

/** Ana sayfanın büyük, kendiliğinden dönen vitrini. Seçili temaya uyar. */
export function Sahne({ ogeler }: { ogeler: SahneOgesi[] }) {
  const [i, setI] = useState(0);
  const [durdu, setDurdu] = useState(false);
  const [tur, setTur] = useState(0); // ilerleme çubuğunu sıfırlamak için
  const n = ogeler.length;
  const git = useCallback((h: number) => { setI(((h % n) + n) % n); setTur((t) => t + 1); }, [n]);

  useEffect(() => {
    if (n < 2 || durdu) return;
    const t = setTimeout(() => git(i + 1), SURE);
    return () => clearTimeout(t);
  }, [i, n, durdu, git, tur]);

  // Fare ile hafif derinlik (paralaks)
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const telX = useTransform(sx, (v) => v * 18);
  const telY = useTransform(sy, (v) => v * 14);
  const telRY = useTransform(sx, (v) => v * -8);
  const telRX = useTransform(sy, (v) => v * 6);
  const arkaX = useTransform(sx, (v) => v * -30);
  const arkaY = useTransform(sy, (v) => v * -20);

  const kutu = useRef<HTMLElement>(null);
  const hareket = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = kutu.current!.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  // Telefonda parmakla sağa/sola kaydırma
  const bas = useRef<number | null>(null);

  const o = ogeler[i];
  if (!o) return null;
  const { y } = o;
  const yakinda = y.durum === "yakinda";

  return (
    <section ref={kutu}
      onPointerMove={hareket} onPointerLeave={() => { mx.set(0); my.set(0); }}
      onMouseEnter={() => setDurdu(true)} onMouseLeave={() => setDurdu(false)}
      onTouchStart={(e) => (bas.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (bas.current === null) return;
        const d = e.changedTouches[0].clientX - bas.current;
        if (Math.abs(d) > 50) git(i + (d < 0 ? 1 : -1));
        bas.current = null;
      }}
      className="grenli relative mx-2 mt-2 overflow-hidden rounded-[30px] bg-vitrin ring-1 ring-cizgi sm:mx-3 sm:mt-3 sm:rounded-[40px] md:h-[min(88svh,860px)] md:min-h-[640px]"
      aria-roledescription="carousel"
    >
      {/* Arka plan (geniş ekran): bulanık kapak + renk lekeleri. Telefonda yatay görsel metnin üstünde. */}
      <AnimatePresence initial={false}>
        <motion.div key={y.slug} className="absolute inset-0 hidden md:block"
          initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 0.9 }, scale: { duration: 1.6, ease: [0.22, 1, 0.36, 1] } }}>
          <motion.img src={gorsel(y.kapakUrl ?? y.afisUrl, 256)} alt="" style={{ x: arkaX, y: arkaY }}
            className="absolute -inset-10 hidden size-[calc(100%+80px)] max-w-none object-cover opacity-45 blur-[50px] saturate-150 md:block" />
        </motion.div>
      </AnimatePresence>
      <div className="pointer-events-none absolute inset-0 hidden md:block">
        <div className="anim-damla absolute -left-[10%] top-[10%] size-[55%] rounded-full isik [--i:var(--color-vurgu)] opacity-[.25]" />
        <div className="anim-damla absolute right-[0%] -bottom-[20%] size-[60%] rounded-full isik [--i:var(--color-mor)] opacity-[.30] [animation-delay:-6s]" />
      </div>
      <div className="absolute inset-0 hidden md:block bg-gradient-to-t from-vitrin via-vitrin/20 to-transparent" />
      <div className="absolute inset-0 hidden md:block bg-gradient-to-r from-vitrin/90 via-vitrin/40 to-transparent" />

      <div className="relative z-[2] mx-auto grid h-full max-w-[1500px] grid-cols-1 items-end px-3 pb-12 pt-[calc(env(safe-area-inset-top)+66px)] sm:px-10 md:grid-cols-[1.1fr_1fr] md:items-center md:pb-0 md:pt-0 lg:px-16">
        {/* Metin */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={y.slug} variants={kap} initial="hidden" animate="show" exit="exit" className="max-w-xl md:pb-0 text-metin">
            {/* Telefon: yatay vitrin görseli (yoksa afişten yatay kompozisyon) */}
            <motion.div variants={parca} data-tema="koyu" className="relative mb-4 aspect-[16/9] overflow-hidden rounded-[22px] bg-[#1a1620] ring-1 ring-white/10 md:hidden">
              {y.kapakUrl ? (
                <img src={gorsel(y.kapakUrl, 828)} alt={y.ad} fetchPriority="high" className="size-full object-cover" />
              ) : y.afisUrl ? (
                <>
                  <img src={gorsel(y.afisUrl, 96)} alt="" aria-hidden className="absolute inset-0 size-full scale-125 object-cover opacity-60 blur-[8px]" />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0b0910]/90 via-[#0b0910]/50 to-transparent" />
                  <img src={gorsel(y.afisUrl, 384)} alt={y.ad} fetchPriority="high"
                    className="absolute right-3 top-1/2 h-[86%] -translate-y-1/2 rotate-[3deg] rounded-[14px] object-cover shadow-[0_16px_40px_-8px_rgba(0,0,0,0.8)] ring-1 ring-white/20 aspect-[9/16]" />
                  <p aria-hidden className="baslik-dev absolute bottom-4 left-4 max-w-[52%] text-[26px] leading-[1.02] text-balance">{y.ad}</p>
                </>
              ) : (
                <p aria-hidden className="baslik-dev absolute bottom-4 left-4 text-[28px]">{y.ad}</p>
              )}
            </motion.div>
            <motion.p variants={parca} className={`hidden md:flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-vurgu-acik acik:text-vurgu-koyu`}>
              <span className={`size-2 rounded-full ${yakinda ? "bg-mor-acik" : "bg-vurgu anim-nabiz"}`} />
              {yakinda ? "Çok yakında" : y.oneCikan ? "Öne çıkan" : "Şimdi izle"}
            </motion.p>
            <motion.h2 variants={parca} className="baslik-dev mt-3 text-balance sr-only md:not-sr-only md:block md:text-[64px] lg:text-[84px]">
              {y.ad}
            </motion.h2>
            <motion.div variants={parca} className="flex items-center gap-1.5 overflow-x-auto px-1 [scrollbar-width:none] md:mt-5 md:flex-wrap md:overflow-visible md:gap-2 md:px-0 [&_.cip]:h-7 [&_.cip]:shrink-0 [&_.cip]:text-[12px] md:[&_.cip]:h-8 md:[&_.cip]:text-[13px]">
              <span className="cip !bg-metin/10 font-bold">{y.yasSiniri}</span>
              {metaYazi(y).map((m, k) => <span key={k} className="cip">{m}</span>)}
            </motion.div>
            {y.slogan && <motion.p variants={parca} className="mt-3 line-clamp-2 px-1 font-baslik text-[16.5px] font-semibold leading-snug tracking-[-0.01em] md:mt-5 md:line-clamp-none md:px-0 md:text-[22px]">{y.slogan}</motion.p>}
            <motion.p variants={parca} className="mt-1.5 line-clamp-2 px-1 text-[13.5px] leading-relaxed text-soluk md:mt-2 md:line-clamp-3 md:px-0 md:text-[15.5px]">{y.ozet}</motion.p>
            <motion.div variants={parca} className="mt-4 flex items-center gap-2.5 px-1 md:mt-7 md:gap-3 md:px-0">
              {o.izleHref ? (
                <Link href={o.izleHref} className="dugme-ana h-12 flex-1 px-6 text-[15px] md:h-14 md:flex-none md:px-8 md:text-[16px]">
                  <Ikon ad="oynat" className="text-[17px]" />Hemen izle
                </Link>
              ) : (
                <button onClick={() => bildir("Yayınlanınca hatırlatacağız", "zil")} className="dugme-beyaz h-12 flex-1 px-6 text-[15px] md:h-14 md:flex-none md:px-7 md:text-[16px]">
                  <Ikon ad="zil" className="text-[18px]" />Hatırlat
                </button>
              )}
              <ListeDugmesi slug={y.slug} yuvarlak />
              <Link href={`/dizi/${y.slug}`} aria-label="Ayrıntılar" className="dugme-yuvarlak"><Ikon ad="bilgi" /></Link>
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* Geniş ekranda: elde tutulan telefon + yelpaze gibi açılan bölüm kartları */}
        <div className="relative hidden h-full items-center justify-center md:flex [perspective:1400px]">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={y.slug} className="relative" style={{ x: telX, y: telY, rotateY: telRY, rotateX: telRX }}
              initial={{ opacity: 0, y: 80, rotate: 6 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={{ opacity: 0, y: -40, rotate: -4, transition: { duration: 0.3 } }}
              transition={{ type: "spring", stiffness: 90, damping: 18 }}>
              {o.kapaklar.slice(0, 2).map((k, j) => (
                <motion.img key={k} src={gorsel(k, 384)} alt=""
                  initial={{ opacity: 0, x: 0, rotate: 0 }}
                  animate={{ opacity: 0.95, x: j === 0 ? -150 : 150, rotate: j === 0 ? -12 : 12, y: 30 }}
                  transition={{ type: "spring", stiffness: 80, damping: 16, delay: 0.35 + j * 0.08 }}
                  className="absolute left-1/2 top-1/2 -ml-[95px] -mt-[170px] h-[340px] w-[190px] rounded-[26px] object-cover shadow-2xl ring-1 ring-white/15" />
              ))}
              <div className="anim-yuzen relative h-[min(64vh,560px)] aspect-[9/19.5] rounded-[48px] bg-[#111] p-[10px] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.85)] ring-1 ring-white/20">
                <div className="relative size-full overflow-hidden rounded-[38px] bg-black">
                  <img src={gorsel(y.afisUrl ?? y.kapakUrl, 640)} alt="" className="size-full object-cover anim-yakinlas" />
                  <div className="absolute left-1/2 top-2.5 h-[26px] w-[34%] -translate-x-1/2 rounded-full bg-black" />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-16">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-white/60">{yakinda ? "Yakında" : "1. Bölüm"}</p>
                    <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-white/25">
                      <motion.div className="h-full bg-vurgu" initial={{ width: "0%" }} animate={{ width: "62%" }} transition={{ duration: 2.4, delay: 0.6, ease: "easeOut" }} />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Sayfa göstergeleri */}
      {n > 1 && (
        <div className="absolute bottom-4 left-1/2 z-[3] flex -translate-x-1/2 items-center gap-2 md:bottom-8 md:left-auto md:right-10 md:translate-x-0 lg:right-16">
          {ogeler.map((og, k) => (
            <button key={og.y.slug} onClick={() => git(k)} aria-label={`${og.y.ad} göster`}
              className={`relative h-2 overflow-hidden rounded-full bg-metin/20 transition-all duration-500 ease-[var(--ease-apple)] ${k === i ? "w-10" : "w-2 hover:bg-metin/40"}`}>
              {k === i && (
                <motion.span key={tur} className="absolute inset-y-0 left-0 rounded-full bg-metin"
                  initial={{ width: "0%" }} animate={{ width: durdu ? undefined : "100%" }}
                  transition={{ duration: SURE / 1000, ease: "linear" }} />
              )}
            </button>
          ))}
        </div>
      )}
      <IsikZinciri className="absolute inset-x-0 -top-1 z-[6] justify-center" />
    </section>
  );
}
