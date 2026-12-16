import Link from "next/link";
import { SITE } from "@/lib/site";

export function Logo({ kucuk }: { kucuk?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2 shrink-0" aria-label={`${SITE.ad} ana sayfa`}>
      <img src="/ikon-512.png" alt="" className={`${kucuk ? "size-7" : "size-8"} rounded-[9px]`} />
      <span className={`${kucuk ? "text-[17px]" : "text-[19px]"} font-semibold tracking-[-0.02em]`}>{SITE.ad}</span>
    </Link>
  );
}
