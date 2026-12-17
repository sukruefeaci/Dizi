import Link from "next/link";
import { SITE } from "@/lib/site";
import { gorsel } from "@/lib/gorsel";

export function Logo({ kucuk }: { kucuk?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5 shrink-0" aria-label={`${SITE.ad} ana sayfa`}>
      <span className="relative">
        <img src={gorsel("/ikon-512.png", 96)} alt="" className={`${kucuk ? "size-8" : "size-9"} rounded-[10px] transition duration-500 ease-[var(--ease-yay)] group-hover:rotate-[-8deg] group-hover:scale-110`} />
        <span className="absolute inset-0 rounded-[10px] ring-1 ring-inset ring-white/15" />
      </span>
      <span className={`${kucuk ? "text-[18px]" : "text-[21px]"} font-baslik font-bold tracking-[-0.03em]`}>{SITE.ad}</span>
    </Link>
  );
}
