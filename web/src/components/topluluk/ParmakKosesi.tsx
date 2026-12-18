import Link from "next/link";
import { aktifOylama, izleyiciMesajlari } from "@/lib/topluluk";
import { Ikon } from "../Ikon";
import { OylamaKarti } from "./OylamaKarti";
import { HaberVerKarti } from "./HaberVerKarti";

/** Ana sayfadaki "Parmak'ın köşesi": oylama + bildirim + Parmak'a yaz + izleyicilerden. */
export async function ParmakKosesi() {
  const [oylama, mesajlar] = await Promise.all([aktifOylama().catch(() => null), izleyiciMesajlari().catch(() => [])]);
  return (
    <section className="px-[var(--kenar)] mt-20 sm:mt-28" aria-labelledby="parmak-kosesi">
      <div className="grenli relative mx-auto max-w-[1500px] overflow-hidden rounded-[32px] bg-vitrin ring-1 ring-cizgi px-6 py-10 text-metin sm:rounded-[40px] sm:px-12 sm:py-14 lg:px-16">
        <div className="pointer-events-none absolute inset-0">
          <div className="anim-damla absolute -left-[12%] -top-[30%] size-[55%] rounded-full isik [--i:var(--color-vurgu)] opacity-[.25]" />
          <div className="anim-damla absolute -right-[10%] -bottom-[35%] size-[50%] rounded-full isik [--i:var(--color-mor)] opacity-[.30] [animation-delay:-7s]" />
        </div>
        <div className="relative z-[2]">
          <div className="flex items-end gap-4 sm:gap-6">
            <img src="/maskot.webp" alt="Parmak, Parmak Dizi'nin maskotu" width={448} height={720} className="h-[110px] w-auto shrink-0 drop-shadow-[0_12px_24px_rgba(0,0,0,0.5)] sm:h-[150px] [animation:parmak-sallan_4s_ease-in-out_infinite] origin-bottom" />
            <div className="pb-1">
              <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-vurgu-acik acik:text-vurgu-koyu">Parmak’ın köşesi</p>
              <h2 id="parmak-kosesi" className="baslik-dev mt-2 text-[34px] sm:text-[52px] text-balance">Burası senin de sahnen.</h2>
              <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-soluk">Selam, ben Parmak! Sıradaki hikâyeyi birlikte seçelim, yeni bölümü ilk sen duy, aklından geçeni bana yaz.</p>
            </div>
          </div>

          {oylama && <div className="mt-10"><OylamaKarti o={oylama} /></div>}

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <HaberVerKarti />
            <div className="flex h-full flex-col rounded-[26px] bg-metin/[.04] p-6 ring-1 ring-cizgi">
              <span className="grid size-12 place-items-center rounded-2xl bg-metin/[.07] text-[22px] text-vurgu-acik acik:text-vurgu-koyu"><Ikon ad="kalp" /></span>
              <p className="mt-4 text-[19px] font-semibold">Parmak’a yaz</p>
              <p className="mt-1.5 flex-1 text-[14.5px] leading-relaxed text-soluk">En sevdiğin sahne, kızdığın karakter, “şöyle olsa ya” dediğin an… Hepsini okuyorum. Beğendiklerimi izninle burada paylaşırım.</p>
              <div className="mt-5"><Link href="/iletisim?konu=parmak" className="dugme-beyaz">✍️ Yaz bakalım</Link></div>
            </div>
          </div>

          {mesajlar.length > 0 && (
            <div className="mt-10">
              <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-soluk-2">İzleyicilerden</p>
              <div className="mt-4 flex snap-x gap-4 overflow-x-auto pb-2 [scrollbar-width:none]">
                {mesajlar.map((m, i) => (
                  <figure key={i} className="w-[280px] shrink-0 snap-start rounded-[22px] bg-white p-5 text-black ring-1 ring-cizgi acik:bg-yuzey-2 sm:w-[320px]">
                    <blockquote className="text-[15px] leading-relaxed">“{m.mesaj}”</blockquote>
                    <figcaption className="mt-3 text-[13px] font-semibold text-black/50">— {m.ad}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
