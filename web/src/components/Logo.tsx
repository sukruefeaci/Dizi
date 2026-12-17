import Link from "next/link";
import { SITE } from "@/lib/site";
import { gorsel } from "@/lib/gorsel";

export function Logo({ kucuk }: { kucuk?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5 shrink-0" aria-label={`${SITE.ad} ana sayfa`}>
      <span className="relative">
        <img src={gorsel("/ikon-512.png", 96)} alt="" className={`${kucuk ? "size-8" : "size-9"} rounded-[10px] transition duration-500 ease-[var(--ease-yay)] group-hover:rotate-[-8deg] group-hover:scale-110`} />
        <span className="absolute inset-0 rounded-[10px] ring-1 ring-inset ring-white/15" />
        {/* Yılbaşı şapkası */}
        <svg aria-hidden viewBox="0 0 40 36" className="yilbasi-ogesi yilbasi-sapka absolute -right-2.5 -top-3.5 h-[22px] w-[24px]">
          <path d="M4 28 C8 14 18 4 30 6 C26 12 27 20 30 27 Z" fill="#e4252b" />
          <path d="M30 6 C33 7 35 10 35 13" fill="none" stroke="#e4252b" strokeWidth="4" strokeLinecap="round" />
          <circle cx="35" cy="15" r="4" fill="#fff" />
          <rect x="1" y="25" width="32" height="8" rx="4" fill="#fff" />
        </svg>
      </span>
      <span className={`${kucuk ? "text-[18px]" : "text-[21px]"} font-baslik font-bold tracking-[-0.03em]`}>{SITE.ad}</span>
    </Link>
  );
}
