import { YapisalVeri } from "./YapisalVeri";

export type Soru = [soru: string, cevap: string];

/** Sık sorulan sorular: görünür, açılır kapanır liste + FAQPage yapısal verisi. */
export function SSS({ baslik = "Sık sorulan sorular", sorular, className = "" }: { baslik?: string; sorular: Soru[]; className?: string }) {
  if (!sorular.length) return null;
  return (
    <section className={`mx-auto max-w-[1500px] px-[var(--kenar)] ${className}`}>
      <YapisalVeri veri={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: sorular.map(([s, c]) => ({ "@type": "Question", name: s, acceptedAnswer: { "@type": "Answer", text: c } })),
      }} />
      <h2 className="baslik-orta text-[23px] sm:text-[28px]">{baslik}</h2>
      <div className="mt-4 max-w-3xl divide-y divide-cizgi rounded-[24px] bg-yuzey-2 px-5">
        {sorular.map(([s, c]) => (
          <details key={s} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15.5px] font-semibold">
              <h3>{s}</h3><span aria-hidden className="text-soluk transition group-open:rotate-45">＋</span>
            </summary>
            <p className="mt-2 text-[14.5px] leading-relaxed text-soluk">{c}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
