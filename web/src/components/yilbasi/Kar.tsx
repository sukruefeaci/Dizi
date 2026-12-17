"use client";
import { useEffect, useState } from "react";
import { yilbasiAcikMi } from "@/lib/yilbasi";

const ANAHTAR = "pd_kar";
export const KAR_OLAYI = "pd-kar";

export function karAcikMi() {
  try {
    const v = localStorage.getItem(ANAHTAR);
    if (v) return v === "1";
  } catch {}
  return !matchMedia("(prefers-reduced-motion: reduce)").matches;
}
export function karAyarla(acik: boolean) {
  try { localStorage.setItem(ANAHTAR, acik ? "1" : "0"); } catch {}
  window.dispatchEvent(new Event(KAR_OLAYI));
}

type Tane = { x: number; r: number; sure: number; gecikme: number; o: number; savrul: number };

/** Hafif kar yağışı: her tane yalnızca CSS transform ile düşer (ekran kartında çalışır,
 *  ana iş parçacığını ve kaydırmayı yormaz). Tıklamaları engellemez. */
export function Kar() {
  const [taneler, setTaneler] = useState<Tane[] | null>(null);

  useEffect(() => {
    const f = () => {
      if (!(yilbasiAcikMi() && karAcikMi())) return setTaneler(null);
      const adet = window.innerWidth < 640 ? 22 : 48;
      setTaneler(Array.from({ length: adet }, () => {
        const r = 1.6 + Math.random() * 3.4;
        return { x: Math.random() * 100, r, sure: 9 + Math.random() * 9 - r, gecikme: -Math.random() * 18, o: 0.35 + Math.random() * 0.5, savrul: (Math.random() - 0.5) * 60 };
      }));
    };
    f();
    window.addEventListener(KAR_OLAYI, f);
    return () => window.removeEventListener(KAR_OLAYI, f);
  }, []);

  if (!taneler) return null;
  return (
    <div aria-hidden className="kar pointer-events-none fixed inset-0 z-[45] overflow-hidden">
      {taneler.map((t, i) => (
        <span key={i} style={{ left: `${t.x}%`, width: t.r, height: t.r, opacity: t.o, animationDuration: `${t.sure}s`, animationDelay: `${t.gecikme}s`, ["--savrul" as string]: `${t.savrul}px` }} />
      ))}
    </div>
  );
}
