"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Logo } from "./Logo";
import { Ikon } from "./Ikon";
import { TemaDugmesi } from "./ui/TemaDugmesi";
import { KomutPaleti } from "./ui/KomutPaleti";

const BAGLANTILAR = [
  { href: "/", ad: "Keşfet" },
  { href: "/diziler", ad: "Diziler" },
  { href: "/filmler", ad: "Filmler" },
  { href: "/listem", ad: "Listem" },
];

const aktifMi = (yol: string, href: string) => (href === "/" ? yol === "/" : yol.startsWith(href));

export function UstMenu() {
  const yol = usePathname();
  const [kaydi, setKaydi] = useState(false);
  const [gizli, setGizli] = useState(false);
  const [palet, setPalet] = useState(false);
  const [ustte, setUstte] = useState<string | null>(null);

  useEffect(() => {
    let son = window.scrollY;
    const f = () => {
      const y = window.scrollY;
      setKaydi(y > 12);
      // Aşağı kaydırırken telefonda menüyü sakla, yukarı kaydırınca geri getir
      setGizli(y > 320 && y > son + 4 ? true : y < son - 4 ? false : (g) => g);
      son = y;
    };
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalet((p) => !p);
      } else if (e.key === "/" && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setPalet(true);
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const secili = BAGLANTILAR.find((b) => aktifMi(yol, b.href))?.href;
  // Koyu vitrinli sayfalarda en üstteyken menü de koyu temada dursun ki yazılar okunsun
  const koyuVitrin = !kaydi && (yol === "/" || yol.startsWith("/dizi/"));

  return (
    <>
      <motion.header
        data-tema={koyuVitrin ? "koyu" : undefined}
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: gizli ? -90 : 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 32 }}
        className="fixed inset-x-0 top-0 z-40 px-3 sm:px-[calc(var(--kenar)-12px)] pt-[calc(env(safe-area-inset-top)+10px)]"
      >
        <div
          className={`mx-auto flex h-14 max-w-[1500px] items-center gap-2 rounded-full pl-3 pr-2 transition-all duration-500 ease-[var(--ease-apple)] ${
            kaydi ? "cam golge ring-1 ring-cizgi" : "ring-1 ring-transparent"
          }`}
        >
          <Logo kucuk />
          <nav className="mx-auto hidden md:flex items-center gap-1 text-[14px] font-medium" onMouseLeave={() => setUstte(null)}>
            {BAGLANTILAR.map((b) => {
              const aktif = secili === b.href;
              return (
                <Link key={b.href} href={b.href} onMouseEnter={() => setUstte(b.href)}
                  className={`relative rounded-full px-4 py-2 transition-colors duration-300 ${aktif ? "text-ters-metin" : "text-soluk hover:text-metin"}`}>
                  {ustte === b.href && !aktif && (
                    <motion.span layoutId="menu-ustte" className="absolute inset-0 rounded-full bg-[color-mix(in_srgb,var(--t-metin)_8%,transparent)]"
                      transition={{ type: "spring", stiffness: 500, damping: 38 }} />
                  )}
                  {aktif && (
                    <motion.span layoutId="menu-aktif" className="absolute inset-0 rounded-full bg-ters"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                  )}
                  <span className="relative">{b.ad}</span>
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto md:ml-0 flex items-center gap-1">
            <button onClick={() => setPalet(true)} aria-label="Ara"
              className="group hidden sm:flex h-10 items-center gap-2 rounded-full pl-3.5 pr-2 text-[14px] text-soluk transition hover:text-metin bg-[color-mix(in_srgb,var(--t-metin)_6%,transparent)] hover:bg-[color-mix(in_srgb,var(--t-metin)_10%,transparent)]">
              <Ikon ad="ara" className="text-[17px]" />
              <span className="pr-6">Ara</span>
              <kbd className="rounded-md border border-cizgi px-1.5 py-0.5 text-[11px] font-sans text-soluk-2">⌘K</kbd>
            </button>
            <button onClick={() => setPalet(true)} aria-label="Ara"
              className="sm:hidden grid size-10 place-items-center rounded-full text-[19px] transition hover:bg-[color-mix(in_srgb,var(--t-metin)_10%,transparent)] active:scale-90">
              <Ikon ad="ara" />
            </button>
            <TemaDugmesi />
          </div>
        </div>
      </motion.header>
      <AnimatePresence>{palet && <KomutPaleti kapat={() => setPalet(false)} />}</AnimatePresence>
    </>
  );
}

/** Telefonda alt kısımda yüzen kapsül sekme çubuğu. */
export function AltSekmeler() {
  const yol = usePathname();
  const sekmeler = [
    { href: "/", ad: "Keşfet", ikon: "ev" },
    { href: "/diziler", ad: "Diziler", ikon: "izgara" },
    { href: "/ara", ad: "Ara", ikon: "ara" },
    { href: "/listem", ad: "Listem", ikon: "kalp" },
  ];
  const secili = sekmeler.find((s) => aktifMi(yol, s.href))?.href;
  return (
    <motion.nav
      initial={{ y: 100 }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 28, delay: 0.2 }}
      className="md:hidden fixed inset-x-0 bottom-0 z-40 px-4 pb-[calc(env(safe-area-inset-bottom)+10px)]">
      <div className="mx-auto grid max-w-md grid-cols-4 rounded-[28px] cam golge ring-1 ring-cizgi p-1.5">
        {sekmeler.map((s) => {
          const aktif = secili === s.href;
          return (
            <Link key={s.href} href={s.href} className={`relative flex flex-col items-center gap-0.5 rounded-[22px] py-2 text-[10.5px] font-semibold transition-colors ${aktif ? "text-vurgu" : "text-soluk"}`}>
              {aktif && (
                <motion.span layoutId="alt-sekme" className="absolute inset-0 rounded-[22px] bg-vurgu/12"
                  transition={{ type: "spring", stiffness: 480, damping: 36 }} />
              )}
              <motion.span className="relative" animate={aktif ? { scale: [1, 1.25, 1], y: [0, -3, 0] } : { scale: 1 }} transition={{ duration: 0.45 }}>
                <Ikon ad={s.ikon} className="text-[22px]" dolu={aktif && (s.ikon === "kalp" || s.ikon === "ev")} />
              </motion.span>
              <span className="relative">{s.ad}</span>
            </Link>
          );
        })}
      </div>
    </motion.nav>
  );
}
