"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Ikon } from "../Ikon";

type B = { id: number; yazi: string; ikon?: string };
const OLAY = "pd-bildirim";
let sayac = 0;

/** Ekranın altında kısa süreli bilgi baloncuğu gösterir. */
export function bildir(yazi: string, ikon = "tik") {
  window.dispatchEvent(new CustomEvent<B>(OLAY, { detail: { id: ++sayac, yazi, ikon } }));
}

export function BildirimAlani() {
  const [liste, setListe] = useState<B[]>([]);
  useEffect(() => {
    const f = (e: Event) => {
      const b = (e as CustomEvent<B>).detail;
      setListe((l) => [...l.slice(-2), b]);
      setTimeout(() => setListe((l) => l.filter((x) => x.id !== b.id)), 2600);
    };
    window.addEventListener(OLAY, f);
    return () => window.removeEventListener(OLAY, f);
  }, []);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(96px+env(safe-area-inset-bottom))] md:bottom-8 z-[100] flex flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {liste.map((b) => (
          <motion.div key={b.id} layout
            initial={{ opacity: 0, y: 24, scale: 0.9, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 8, scale: 0.95, filter: "blur(4px)" }}
            className="flex items-center gap-2.5 rounded-full bg-ters text-ters-metin pl-2 pr-5 h-11 text-[14px] font-semibold golge">
            <span className="grid size-7 place-items-center rounded-full bg-vurgu text-white text-[15px]">
              <Ikon ad={b.ikon ?? "tik"} />
            </span>
            {b.yazi}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
