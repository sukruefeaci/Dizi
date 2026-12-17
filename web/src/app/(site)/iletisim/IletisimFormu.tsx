"use client";
import { useActionState, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { mesajGonder, type IletisimDurumu } from "./islem";

const KONULAR: [string, string][] = [
  ["parmak", "👆 Parmak'a yaz"], ["genel", "💬 Genel"], ["oneri", "💡 Öneri"], ["hata", "🐞 Hata bildirimi"], ["isbirligi", "🤝 İş birliği"],
  ["reklam", "📣 Reklam / sponsorluk"], ["telif", "©️ Telif hakkı"], ["kvkk", "🔒 Kişisel veriler (KVKK)"],
];

const girdi = "w-full rounded-2xl border border-cizgi bg-yuzey-2 px-4 text-[16px] text-metin outline-none transition placeholder:text-soluk-2 focus:border-vurgu focus:ring-4 focus:ring-vurgu/15";

export function IletisimFormu({ ilkKonu = "genel" }: { ilkKonu?: string }) {
  const [durum, gonder, bekliyor] = useActionState<IletisimDurumu, FormData>(mesajGonder, null);
  const [acilis] = useState(() => Date.now());
  const [konu, setKonu] = useState(durum?.alanlar?.konu ?? (KONULAR.some(([k]) => k === ilkKonu) ? ilkKonu : "genel"));
  const a = durum?.alanlar;

  return (
    <AnimatePresence mode="wait">
      {durum?.tamam ? (
        <motion.div key="tamam" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="rounded-[28px] bg-yuzey p-8 text-center golge sm:p-12">
          <motion.div className="text-[64px]" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 12, delay: 0.1 }}>💌</motion.div>
          <h2 className="baslik-orta mt-4 text-[28px]">Mesajın bize ulaştı!</h2>
          <p className="mx-auto mt-2 max-w-sm text-[15px] leading-relaxed text-soluk">Teşekkürler. Genellikle birkaç gün içinde yazdığın e-posta adresine cevap veriyoruz.</p>
          <Link href="/" className="dugme-ana mt-7">Dizilere dön</Link>
        </motion.div>
      ) : (
        <motion.form key="form" action={gonder} exit={{ opacity: 0, y: -10 }} className="space-y-5 rounded-[28px] bg-yuzey p-6 golge sm:p-8">
          <input type="hidden" name="acilis" value={acilis} />
          <input type="hidden" name="konu" value={konu} />
          {/* Robot tuzağı: insanlar görmez */}
          <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
            <label>Web sitesi<input name="web" tabIndex={-1} autoComplete="off" /></label>
          </div>

          <div>
            <p className="mb-2.5 text-[14px] font-semibold">Konu</p>
            <div className="flex flex-wrap gap-2">
              {KONULAR.map(([k, ad]) => (
                <button type="button" key={k} onClick={() => setKonu(k)}
                  className={`relative rounded-full px-4 py-2 text-[14px] font-semibold transition active:scale-95 ${konu === k ? "text-ters-metin" : "bg-yuzey-2 hover:bg-yuzey-3"}`}>
                  {konu === k && <motion.span layoutId="konu-secim" className="absolute inset-0 rounded-full bg-ters" transition={{ type: "spring", stiffness: 450, damping: 34 }} />}
                  <span className="relative">{ad}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-[14px] font-semibold">Adın</span>
              <input name="ad" required minLength={2} maxLength={80} defaultValue={a?.ad} autoComplete="name" placeholder="Adın soyadın" className={`${girdi} h-13`} />
            </label>
            <label className="block">
              <span className="mb-2 block text-[14px] font-semibold">E-posta</span>
              <input name="eposta" type="email" required maxLength={160} defaultValue={a?.eposta} autoComplete="email" inputMode="email" placeholder="ornek@eposta.com" className={`${girdi} h-13`} />
            </label>
          </div>
          <label className="block">
            <span className="mb-2 block text-[14px] font-semibold">Mesajın</span>
            <textarea name="mesaj" required minLength={10} maxLength={4000} rows={6} defaultValue={a?.mesaj} placeholder={konu === "parmak" ? "Hangi sahne seni yakaladı? Kime kızdın? Sıradaki bölümde ne olsun?" : "Aklından geçenleri yaz…"} className={`${girdi} resize-y py-3.5 leading-relaxed`} />
          </label>
          {konu === "parmak" && (
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-yuzey-2 px-4 py-3.5 text-[14.5px] leading-relaxed">
              <input type="checkbox" name="paylasimIzni" defaultChecked className="mt-1 size-[18px] shrink-0 accent-[var(--color-vurgu)]" />
              <span>Mesajım sitede <b>“İzleyicilerden”</b> köşesinde paylaşılabilir. <span className="text-soluk">(Yalnızca adın görünür; soyadın ve e-postan asla.)</span></span>
            </label>
          )}

          <AnimatePresence>
            {durum?.hata && (
              <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                className="rounded-2xl bg-kirmizi/12 px-4 py-3 text-[14.5px] font-medium text-kirmizi">{durum.hata}</motion.p>
            )}
          </AnimatePresence>

          <div className="flex flex-col-reverse items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[13px] leading-relaxed text-soluk-2">
              Göndererek bilgilerinin yalnızca cevap vermek için kullanılmasını kabul edersin. <Link href="/gizlilik" className="underline underline-offset-4">Gizlilik</Link>
            </p>
            <button disabled={bekliyor} className="dugme-ana shrink-0 disabled:opacity-60">
              {bekliyor ? "Gönderiliyor…" : "Gönder"}
              <motion.span animate={bekliyor ? { x: [0, 6, 0] } : {}} transition={{ repeat: Infinity, duration: 0.8 }}>→</motion.span>
            </button>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
