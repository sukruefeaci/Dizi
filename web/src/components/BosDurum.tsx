"use client";
import Link from "next/link";
import { motion } from "motion/react";

/** Boş liste, sonuç yok, henüz bölüm yok gibi durumlar için sevimli bir ekran. */
export function BosDurum({ emoji, baslik, yazi, dugme }: { emoji: string; baslik: string; yazi?: string; dugme?: { yazi: string; href: string } }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mx-auto flex max-w-md flex-col items-center px-6 py-16 text-center">
      <motion.div className="relative grid size-28 place-items-center rounded-[34px] bg-yuzey-2 text-[54px] golge"
        animate={{ rotate: [0, -6, 6, -3, 0], y: [0, -6, 0] }} transition={{ duration: 3.2, repeat: Infinity, repeatDelay: 1.5 }}>
        {emoji}
        <span className="absolute -right-2 -top-2 size-6 rounded-full bg-vurgu/80 blur-[2px]" />
        <span className="absolute -bottom-1 -left-3 size-4 rounded-full bg-mor/70 blur-[1px]" />
      </motion.div>
      <h2 className="baslik-orta mt-7 text-[26px]">{baslik}</h2>
      {yazi && <p className="mt-2 text-[15px] leading-relaxed text-soluk">{yazi}</p>}
      {dugme && <Link href={dugme.href} className="dugme-ana mt-7">{dugme.yazi}</Link>}
    </motion.div>
  );
}
