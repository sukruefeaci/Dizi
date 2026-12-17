"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { turEmoji, turHref } from "@/lib/turler";


/** Türlere hızlı geçiş için kayan renkli çipler. */
export function TurCipleri({ turler, secili }: { turler: string[]; secili?: string }) {
  if (!turler.length) return null;
  return (
    <motion.div className="yatay-kaydir gap-2 sm:gap-2.5 py-1"
      initial="g" whileInView="v" viewport={{ once: true }}
      variants={{ v: { transition: { staggerChildren: 0.04 } } }}>
      {secili !== undefined && (
        <motion.span variants={{ g: { opacity: 0, scale: 0.8 }, v: { opacity: 1, scale: 1 } }} className="shrink-0">
          <Link href="/diziler" className={`flex h-11 items-center rounded-full px-5 text-[14.5px] font-semibold transition active:scale-95 ${!secili ? "bg-ters text-ters-metin" : "bg-yuzey-2 hover:bg-yuzey-3"}`}>
            Tümü
          </Link>
        </motion.span>
      )}
      {turler.map((t) => (
        <motion.span key={t} variants={{ g: { opacity: 0, scale: 0.8 }, v: { opacity: 1, scale: 1 } }} className="shrink-0">
          <Link href={turHref(t)}
            className={`flex h-11 items-center gap-2 rounded-full px-5 text-[14.5px] font-semibold transition duration-300 hover:-translate-y-0.5 active:scale-95 ${secili === t ? "bg-ters text-ters-metin" : "bg-yuzey-2 hover:bg-yuzey-3"}`}>
            <span>{turEmoji(t)}</span>{t}
          </Link>
        </motion.span>
      ))}
    </motion.div>
  );
}
