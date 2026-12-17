"use client";
import { Children, useEffect, useRef, useState } from "react";
import { Ikon } from "./Ikon";

/** Yatay kayan içerik satırı: kartlar sunucudan hazır gelir (JS beklemeden görünür), masaüstünde ok düğmeleri. */
export function Satir({ baslik, children, alt, ikon }: { baslik: string; alt?: string; ikon?: React.ReactNode; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [kenar, setKenar] = useState({ bas: true, son: false });
  const kaydir = (yon: number) => ref.current?.scrollBy({ left: yon * ref.current.clientWidth * 0.8, behavior: "smooth" });

  useEffect(() => {
    const el = ref.current!;
    const f = () => setKenar({ bas: el.scrollLeft < 8, son: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
    f();
    el.addEventListener("scroll", f, { passive: true });
    window.addEventListener("resize", f);
    return () => { el.removeEventListener("scroll", f); window.removeEventListener("resize", f); };
  }, []);

  return (
    <section
      className="group/satir relative mt-12 first:mt-0 sm:mt-16">
      <div
        className="mb-4 flex items-end gap-3 px-[var(--kenar)]">
        <div className="min-w-0 flex-1">
          <h2 className="baslik-orta flex items-center gap-2 text-[23px] sm:text-[28px]">{ikon}{baslik}</h2>
          {alt && <p className="mt-1 text-[14px] text-soluk sm:text-[15px]">{alt}</p>}
        </div>
        <div className="hidden md:flex gap-2">
          {[-1, 1].map((y) => (
            <button key={y} onClick={() => kaydir(y)} aria-label={y < 0 ? "Geri kaydır" : "İleri kaydır"}
              disabled={y < 0 ? kenar.bas : kenar.son}
              className="grid size-10 place-items-center rounded-full bg-yuzey-2 text-[18px] transition hover:bg-yuzey-3 active:scale-90 disabled:opacity-30 disabled:pointer-events-none">
              <Ikon ad={y < 0 ? "geri" : "ileri"} />
            </button>
          ))}
        </div>
      </div>
      <div ref={ref} className="yatay-kaydir pb-6 pt-2 -mb-4">
        {Children.map(children, (c, i) => (
          <div className="snap-start shrink-0">{c}</div>
        ))}
      </div>
    </section>
  );
}
