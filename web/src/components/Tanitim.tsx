"use client";
import { useEffect, useState } from "react";
import { Ikon } from "./Ikon";
import { bildir } from "./ui/Bildirim";
import { gorsel } from "@/lib/gorsel";

const OZELLIKLER = [
  { ikon: "telefon", baslik: "Telefon için çekildi", yazi: "Dikey kadraj, tam ekran. Telefonu çevirmene gerek yok." },
  { ikon: "kaydir", baslik: "Kaydır, sıradaki başlasın", yazi: "Bölümler arasında parmağınla yukarı kaydır, hikâye hiç durmasın." },
  { ikon: "saat", baslik: "Bir kahve molası kadar", yazi: "Birkaç dakikalık bölümler. Otobüste, sırada, yatmadan önce." },
  { ikon: "kalp", baslik: "Kaldığın yeri hatırlar", yazi: "Listene ekle, istediğin an kaldığın saniyeden devam et." },
];

/** "Parmağının ucunda dizi" tanıtım bölümü: telefonda kaydırma canlandırması + özellikler. */
export function Tanitim({ kapaklar }: { kapaklar: string[] }) {
  const ekran = kapaklar.slice(0, 3);
  const [kurulabilir, setKurulabilir] = useState<null | { prompt: () => Promise<void> }>(null);
  useEffect(() => {
    const f = (e: Event) => { e.preventDefault(); setKurulabilir(e as unknown as { prompt: () => Promise<void> }); };
    window.addEventListener("beforeinstallprompt", f);
    return () => window.removeEventListener("beforeinstallprompt", f);
  }, []);

  const ekle = async () => {
    if (kurulabilir) { await kurulabilir.prompt(); setKurulabilir(null); return; }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    bildir(ios ? "Paylaş → “Ana Ekrana Ekle”ye dokun" : "Tarayıcı menüsünden “Ana ekrana ekle”yi seç", "telefon");
  };

  return (
    <section className="px-[var(--kenar)] mt-20 sm:mt-28">
      <div
        className="grenli relative mx-auto max-w-[1500px] overflow-hidden rounded-[32px] bg-vitrin ring-1 ring-cizgi px-6 py-12 sm:rounded-[40px] sm:px-12 sm:py-16 lg:px-20">
        <div className="pointer-events-none absolute inset-0">
          <div className="anim-damla absolute -right-[10%] -top-[30%] size-[60%] rounded-full isik [--i:var(--color-vurgu)] opacity-[.30]" />
          <div className="anim-damla absolute -left-[10%] -bottom-[30%] size-[55%] rounded-full isik [--i:var(--color-mor)] opacity-[.35] [animation-delay:-9s]" />
        </div>
        <div className="relative z-[2] grid items-center gap-12 lg:grid-cols-[1fr_auto]">
          <div className="text-metin">
            <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-vurgu-acik acik:text-vurgu-koyu">Neden dikey?</p>
            <h2 className="baslik-dev mt-3 text-[42px] sm:text-[64px] text-balance">
              Parmağının ucunda <span className="bg-gradient-to-r from-vurgu to-[#ffb36b] bg-clip-text text-transparent">dizi keyfi.</span>
            </h2>
            <div className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
              {OZELLIKLER.map((o) => (
                <div key={o.baslik} className="flex gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-metin/[.07] text-[22px] text-vurgu-acik acik:text-vurgu-koyu ring-1 ring-cizgi">
                    <Ikon ad={o.ikon} />
                  </span>
                  <div>
                    <p className="text-[17px] font-semibold">{o.baslik}</p>
                    <p className="mt-1 text-[14.5px] leading-relaxed text-soluk">{o.yazi}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <button onClick={ekle} className="dugme-beyaz"><Ikon ad="yukle" className="text-[18px]" />Ana ekrana ekle</button>
              <p className="text-[13px] text-soluk-2">Uygulama indirmeden, uygulama gibi.</p>
            </div>
          </div>

          {/* Kaydırma canlandırması */}
          {ekran.length > 0 && (
            <div className="relative mx-auto">
              <div className="relative h-[460px] w-[218px] rounded-[44px] bg-[#0d0d0d] p-[9px] shadow-[0_40px_90px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/15">
                <div className="relative size-full overflow-hidden rounded-[36px] bg-black">
                  <div className="absolute inset-x-0 top-0 h-[300%] [animation:ekran-kaydir_6s_var(--ease-apple)_infinite]">
                    {[...ekran, ...ekran].slice(0, 3).map((k, i) => (
                      <img key={i} src={gorsel(k, 384)} alt="" className="h-1/3 w-full object-cover" />
                    ))}
                  </div>
                  <div className="absolute left-1/2 top-2 h-[22px] w-[34%] -translate-x-1/2 rounded-full bg-black" />
                  <div className="absolute bottom-[18%] left-1/2 -ml-6 grid size-12 place-items-center rounded-full bg-white/30 ring-2 ring-white/70 backdrop-blur-sm [animation:parmak-kaydir_3s_ease-in-out_infinite]">
                    <span className="size-4 rounded-full bg-white" />
                  </div>
                </div>
              </div>
              <div className="absolute -left-16 top-16 hidden rounded-2xl bg-white px-4 py-3 text-[13px] font-semibold text-black shadow-xl sm:block [animation:yuzer_4s_ease-in-out_infinite]">
                ⚡ Sıradaki bölüm
              </div>
              <div className="absolute -right-12 bottom-24 hidden rounded-2xl bg-vurgu px-4 py-3 text-[13px] font-semibold text-white shadow-xl sm:block [animation:yuzer_5s_ease-in-out_-2s_infinite_reverse]">
                ❤️ Listene eklendi
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
