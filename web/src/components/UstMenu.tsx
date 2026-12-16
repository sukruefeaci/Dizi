"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { Ikon } from "./Ikon";

const BAGLANTILAR = [
  { href: "/", ad: "Ana Sayfa" },
  { href: "/diziler", ad: "Diziler" },
  { href: "/filmler", ad: "Filmler" },
  { href: "/listem", ad: "Listem" },
];

export function UstMenu() {
  const yol = usePathname();
  const [kaydi, setKaydi] = useState(false);
  useEffect(() => {
    const f = () => setKaydi(window.scrollY > 8);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 pt-[env(safe-area-inset-top)] ${
        kaydi ? "cam border-b border-cizgi" : "bg-gradient-to-b from-black/70 to-transparent"
      }`}
    >
      <div className="flex h-14 items-center gap-6 px-[var(--kenar)]">
        <Logo kucuk />
        <nav className="hidden md:flex items-center gap-1 text-[14px]">
          {BAGLANTILAR.map((b) => {
            const aktif = b.href === "/" ? yol === "/" : yol.startsWith(b.href);
            return (
              <Link key={b.href} href={b.href}
                className={`rounded-full px-3.5 py-1.5 transition ${aktif ? "bg-white/15 text-white" : "text-soluk hover:text-white"}`}>
                {b.ad}
              </Link>
            );
          })}
        </nav>
        <Link href="/ara" aria-label="Ara" className="ml-auto grid size-9 place-items-center rounded-full text-[19px] text-soluk hover:text-white hover:bg-white/10 transition">
          <Ikon ad="ara" />
        </Link>
      </div>
    </header>
  );
}

/** Telefonda alt sekme çubuğu (uygulama hissi). */
export function AltSekmeler() {
  const yol = usePathname();
  const sekmeler = [
    { href: "/", ad: "Ana Sayfa", ikon: "ev" },
    { href: "/diziler", ad: "Diziler", ikon: "oynat" },
    { href: "/ara", ad: "Ara", ikon: "ara" },
    { href: "/listem", ad: "Listem", ikon: "liste" },
  ];
  return (
    <nav className="md:hidden fixed inset-x-0 bottom-0 z-40 cam border-t border-cizgi pb-[env(safe-area-inset-bottom)]">
      <div className="grid grid-cols-4">
        {sekmeler.map((s) => {
          const aktif = s.href === "/" ? yol === "/" : yol.startsWith(s.href);
          return (
            <Link key={s.href} href={s.href} className={`flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium ${aktif ? "text-white" : "text-soluk-2"}`}>
              <Ikon ad={s.ikon} className="text-[22px]" dolu={s.ikon === "oynat" ? aktif : false} />
              {s.ad}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
