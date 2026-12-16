"use client";
import { useRef } from "react";
import { Ikon } from "./Ikon";

/** Yatay kayan içerik satırı; masaüstünde ok düğmeleri. */
export function Satir({ baslik, children, alt }: { baslik: string; alt?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const kaydir = (yon: number) => ref.current?.scrollBy({ left: yon * ref.current.clientWidth * 0.85, behavior: "smooth" });
  return (
    <section className="group/satir relative mt-10 first:mt-0 anim-belir">
      <div className="mb-3 px-[var(--kenar)]">
        <h2 className="text-[21px] sm:text-[24px] font-bold tracking-[-0.02em]">{baslik}</h2>
        {alt && <p className="text-[14px] text-soluk mt-0.5">{alt}</p>}
      </div>
      <div ref={ref} className="yatay-kaydir pb-4 pt-1">
        {children}
      </div>
      {[-1, 1].map((y) => (
        <button key={y} onClick={() => kaydir(y)} aria-label={y < 0 ? "Geri kaydır" : "İleri kaydır"}
          className={`hidden md:grid absolute top-1/2 ${y < 0 ? "left-2" : "right-2"} size-11 place-items-center rounded-full cam-acik text-xl opacity-0 group-hover/satir:opacity-100 transition`}>
          <Ikon ad={y < 0 ? "geri" : "ileri"} />
        </button>
      ))}
    </section>
  );
}
