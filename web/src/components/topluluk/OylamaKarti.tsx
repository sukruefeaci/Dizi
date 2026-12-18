"use client";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { gorsel } from "@/lib/gorsel";
import { bildir } from "../ui/Bildirim";
import type { SunulanOylama } from "@/lib/topluluk";

type Sonuc = { oylar: Record<number, number>; toplam: number; secim: number | null };

/** "Sıradaki diziyi sen seç": oy ver, sonra yüzdeleri gör. */
export function OylamaKarti({ o }: { o: SunulanOylama }) {
  const [sonuc, setSonuc] = useState<Sonuc | null>(null);
  const [gonderiliyor, setGonderiliyor] = useState<number | null>(null);
  const yerel = `pd_oy_${o.id}`;

  useEffect(() => {
    fetch(`/api/oy?id=${o.id}`).then((r) => (r.ok ? r.json() : null)).then((s: Sonuc | null) => {
      if (!s) return;
      const onceki = Number(localStorage.getItem(yerel)) || null;
      setSonuc({ ...s, secim: s.secim ?? onceki });
    }).catch(() => {});
  }, [o.id, yerel]);

  const oyVer = async (id: number) => {
    if (sonuc?.secim || gonderiliyor) return;
    setGonderiliyor(id);
    try {
      const r = await fetch("/api/oy", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ oylamaId: o.id, secenekId: id }) });
      const s = await r.json();
      if (!r.ok) { bildir(s.hata ?? "Oy verilemedi", "bilgi"); return; }
      localStorage.setItem(yerel, String(s.secim ?? id));
      setSonuc(s);
      bildir(s.zaten ? "Bu cihazdan zaten oy verilmiş" : "Oyun sayıldı, teşekkürler! 🎬", "tik");
    } catch { bildir("Oy verilemedi, tekrar dene", "bilgi"); }
    finally { setGonderiliyor(null); }
  };

  const oyVerildi = !!sonuc?.secim;
  const toplam = sonuc?.toplam ?? 0;
  const tek = o.secenekler.length;

  return (
    <div>
      <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-vurgu-acik acik:text-vurgu-koyu">Oylama · karar senin</p>
      <h3 className="mt-2 text-[26px] font-semibold leading-tight tracking-[-0.02em] sm:text-[32px] text-balance">{o.baslik}</h3>
      {o.aciklama && <p className="mt-2 text-[15px] leading-relaxed text-soluk">{o.aciklama}</p>}
      <div className={`mt-6 grid gap-3 ${tek === 3 ? "sm:grid-cols-3" : tek === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2"}`}>
        {o.secenekler.map((s) => {
          const oy = sonuc?.oylar[s.id] ?? 0;
          const yuzde = toplam ? Math.round((oy / toplam) * 100) : 0;
          const benim = sonuc?.secim === s.id;
          return (
            <motion.button key={s.id} type="button" onClick={() => oyVer(s.id)} disabled={oyVerildi || gonderiliyor !== null}
              whileHover={oyVerildi ? undefined : { y: -4 }} whileTap={oyVerildi ? undefined : { scale: 0.97 }}
              aria-label={`${s.ad} için oy ver`}
              className={`group relative flex flex-col overflow-hidden rounded-[22px] text-left ring-1 transition disabled:cursor-default ${benim ? "ring-2 ring-vurgu" : "ring-cizgi hover:ring-metin/25"} bg-metin/[.04]`}>
              {s.gorselUrl && (
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img src={gorsel(s.gorselUrl, 384)} alt="" className="size-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-vitrin to-transparent" />
                </div>
              )}
              <div className="relative flex flex-1 flex-col p-4">
                <p className="flex items-center gap-2 text-[17px] font-semibold">{s.ad}{benim && <span className="rounded-full bg-vurgu px-2 py-0.5 text-[11px] font-bold text-white">Oyun</span>}</p>
                <p className="mt-1 flex-1 text-[13.5px] leading-snug text-soluk">{s.aciklama}</p>
                {oyVerildi ? (
                  <div className="mt-3 w-full">
                    <div className="flex justify-between text-[13px] font-semibold tabular-nums"><span className="text-soluk">{oy} oy</span><span>%{yuzde}</span></div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-metin/[.07]">
                      <motion.div className={`h-full rounded-full ${benim ? "bg-vurgu" : "bg-metin/40"}`} initial={{ width: 0 }} animate={{ width: `${yuzde}%` }} transition={{ type: "spring", stiffness: 60, damping: 16 }} />
                    </div>
                  </div>
                ) : (
                  <span className="mt-3 inline-flex self-start rounded-full bg-ters px-3.5 py-1.5 text-[13px] font-semibold text-ters-metin">
                    {gonderiliyor === s.id ? "Gönderiliyor…" : "Buna oy ver"}
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
      {oyVerildi && <p className="mt-3 text-[13px] text-soluk-2">Toplam {toplam.toLocaleString("tr-TR")} oy. Kazanan hikâye Parmak Dizi’de çekilecek!</p>}
    </div>
  );
}
