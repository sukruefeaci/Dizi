import Link from "next/link";
import { SITE } from "@/lib/site";
import { Logo } from "./Logo";

const SUTUNLAR: [string, [string, string][]][] = [
  ["Keşfet", [["/diziler", "Diziler"], ["/filmler", "Filmler"], ["/ara", "Ara"]]],
  ["Sen", [["/listem", "Listem"], ["/iletisim", "İletişim"]]],
  ["Yasal", [["/gizlilik", "Gizlilik"], ["/cerezler", "Çerezler"]]],
];

export function Altbilgi() {
  return (
    <footer className="mt-24 px-[var(--kenar)] pb-36 md:pb-12">
      <div className="mx-auto max-w-[1500px] border-t border-cizgi pt-12">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-[14px] leading-relaxed text-soluk">{SITE.aciklama}</p>
          </div>
          <div className="grid grid-cols-2 gap-x-10 gap-y-8 text-[14px] sm:grid-cols-3 sm:gap-x-16">
            {SUTUNLAR.map(([baslik, linkler]) => (
              <div key={baslik} className="space-y-3">
                <p className="text-[12px] font-semibold uppercase tracking-wider text-soluk-2">{baslik}</p>
                {linkler.map(([h, a]) => (
                  <Link key={h} href={h} className="block text-soluk transition hover:text-metin">{a}</Link>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-2 text-[13px] text-soluk-2 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE.ad}. Tüm içerikler {SITE.ad} yapımıdır.</p>
          <p>Parmakla izlenmek için <span className="text-vurgu">♥</span> ile yapıldı.</p>
        </div>
      </div>
    </footer>
  );
}
