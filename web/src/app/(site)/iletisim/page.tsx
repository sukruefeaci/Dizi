import type { Metadata } from "next";
import { SayfaBasligi } from "@/components/Izgara";
import { SITE } from "@/lib/site";
import { IletisimFormu } from "./IletisimFormu";

export const metadata: Metadata = {
  title: "İletişim",
  description: `${SITE.ad} ekibine yaz: öneri, hata bildirimi, iş birliği ve reklam teklifleri için iletişim formu.`,
  alternates: { canonical: "/iletisim" },
};

const SSS: [string, string][] = [
  ["Diziler ücretsiz mi?", "Evet. Tüm bölümler ücretsiz; giderlerimizi reklamlarla karşılıyoruz."],
  ["Yeni bölümler ne zaman geliyor?", "Her dizinin sayfasında yeni bölümler duyurulur. Diziyi Listem’e ekleyip ana sayfadaki “Yeni bölümler” satırını takip edebilirsin."],
  ["Kendi dizimi yayınlayabilir miyim?", "Dikey animasyon üretiyorsan “İş birliği” konusuyla bize yaz, konuşalım."],
  ["Bir içerik hakkım ihlal ediyor", "“Telif hakkı” konusunu seçip ilgili sayfanın adresini ve hak sahipliğini gösteren bilgiyi gönder; hızla inceleriz."],
];

export default async function Iletisim({ searchParams }: { searchParams: Promise<{ konu?: string }> }) {
  const { konu } = await searchParams;
  const eposta = process.env.ILETISIM_EPOSTA;
  return (
    <div className="mx-auto max-w-[1100px] px-[var(--kenar)] pt-28 pb-10 sm:pt-32">
      <SayfaBasligi ust="İletişim" baslik="Bize yaz 👋" alt="Öneri, hata, iş birliği ya da sadece merhaba; her mesajı okuyoruz." />
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_340px]">
        <IletisimFormu ilkKonu={konu} />
        <aside className="space-y-4">
          {eposta && (
            <a href={`mailto:${eposta}`} className="block rounded-[24px] bg-yuzey-2 p-5 transition hover:bg-yuzey-3">
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-soluk-2">E-posta</p>
              <p className="mt-1 text-[17px] font-semibold text-vurgu">{eposta}</p>
            </a>
          )}
          <div className="rounded-[24px] bg-yuzey-2 p-5">
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-soluk-2">Sık sorulanlar</p>
            <div className="mt-2 divide-y divide-cizgi">
              {SSS.map(([s, c]) => (
                <details key={s} className="group py-3">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-semibold">
                    {s}<span className="text-soluk transition group-open:rotate-45">＋</span>
                  </summary>
                  <p className="mt-2 text-[14px] leading-relaxed text-soluk">{c}</p>
                </details>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
