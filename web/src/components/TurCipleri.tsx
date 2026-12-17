"use client";
import Link from "next/link";
import { motion } from "motion/react";

const EMOJI: Record<string, string> = {
  Gizem: "🔍", Gerilim: "😱", Dram: "🎭", Komedi: "😂", Aksiyon: "💥", Romantik: "💘", Aile: "🏡", Fantastik: "🐉",
  Bilimkurgu: "🚀", "Bilim kurgu": "🚀", Korku: "👻", Macera: "🧭", Animasyon: "✏️", Gençlik: "🎒", Suç: "🕵️", Tarih: "🏛️",
};

/** Türlere hızlı geçiş için kayan renkli çipler. */
export function TurCipleri({ turler, secili }: { turler: string[]; secili?: string }) {
  if (!turler.length) return null;
  return (
    <motion.div className="yatay-kaydir gap-2 sm:gap-2.5 py-1"
      initial="g" whileInView="v" viewport={{ once: true }}
      variants={{ v: { transition: { staggerChildren: 0.04 } } }}>
      {secili !== undefined && (
        <motion.span variants={{ g: { opacity: 0, scale: 0.8 }, v: { opacity: 1, scale: 1 } }} className="shrink-0">
          <Link href="/ara" className={`flex h-11 items-center rounded-full px-5 text-[14.5px] font-semibold transition active:scale-95 ${!secili ? "bg-ters text-ters-metin" : "bg-yuzey-2 hover:bg-yuzey-3"}`}>
            Tümü
          </Link>
        </motion.span>
      )}
      {turler.map((t) => (
        <motion.span key={t} variants={{ g: { opacity: 0, scale: 0.8 }, v: { opacity: 1, scale: 1 } }} className="shrink-0">
          <Link href={`/ara?tur=${encodeURIComponent(t)}`}
            className={`flex h-11 items-center gap-2 rounded-full px-5 text-[14.5px] font-semibold transition duration-300 hover:-translate-y-0.5 active:scale-95 ${secili === t ? "bg-ters text-ters-metin" : "bg-yuzey-2 hover:bg-yuzey-3"}`}>
            <span>{EMOJI[t] ?? "🎬"}</span>{t}
          </Link>
        </motion.span>
      ))}
    </motion.div>
  );
}
