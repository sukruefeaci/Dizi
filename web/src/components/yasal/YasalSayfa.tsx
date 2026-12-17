import Link from "next/link";
import { SayfaBasligi } from "@/components/Izgara";

/** Gizlilik ve çerez politikası gibi uzun metin sayfaları için ortak yerleşim. */
export function YasalSayfa({ ust, baslik, guncelleme, children }: { ust: string; baslik: string; guncelleme: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[820px] px-[var(--kenar)] pt-28 pb-10 sm:pt-32">
      <SayfaBasligi ust={ust} baslik={baslik} alt={`Son güncelleme: ${guncelleme}`} />
      <nav className="mt-8 flex flex-wrap gap-2 text-[14px]">
        {[["/gizlilik", "Gizlilik"], ["/cerezler", "Çerezler"], ["/iletisim", "İletişim"]].map(([h, a]) => (
          <Link key={h} href={h} className="rounded-full bg-yuzey-2 px-4 py-2 font-semibold transition hover:bg-yuzey-3">{a}</Link>
        ))}
      </nav>
      <article className="yasal-metin mt-10">{children}</article>
    </div>
  );
}
