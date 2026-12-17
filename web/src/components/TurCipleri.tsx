"use client";
import Link from "next/link";
import { turEmoji, turHref } from "@/lib/turler";


/** Türlere hızlı geçiş için kayan renkli çipler. */
export function TurCipleri({ turler, secili }: { turler: string[]; secili?: string }) {
  if (!turler.length) return null;
  return (
    <div className="yatay-kaydir gap-2 sm:gap-2.5 py-1">
      {secili !== undefined && (
        <span className="shrink-0">
          <Link href="/diziler" className={`flex h-11 items-center rounded-full px-5 text-[14.5px] font-semibold transition active:scale-95 ${!secili ? "bg-ters text-ters-metin" : "bg-yuzey-2 hover:bg-yuzey-3"}`}>
            Tümü
          </Link>
        </span>
      )}
      {turler.map((t) => (
        <span key={t} className="shrink-0">
          <Link href={turHref(t)}
            className={`flex h-11 items-center gap-2 rounded-full px-5 text-[14.5px] font-semibold transition duration-300 hover:-translate-y-0.5 active:scale-95 ${secili === t ? "bg-ters text-ters-metin" : "bg-yuzey-2 hover:bg-yuzey-3"}`}>
            <span>{turEmoji(t)}</span>{t}
          </Link>
        </span>
      ))}
    </div>
  );
}
