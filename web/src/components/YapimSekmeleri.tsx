"use client";
import { turHref } from "@/lib/turler";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { KartYapim } from "@/lib/veri";
import { AfisKarti, OynatRozeti } from "./Kartlar";
import { EgikKart } from "./EgikKart";
import { BolumIlerlemesi } from "./BolumIlerlemesi";
import { BosDurum } from "./BosDurum";
import { gorsel } from "@/lib/gorsel";

type Bolum = { id: number; sezon: number; no: number; ad: string; ozet: string; sureSn: number; kapakUrl: string | null };
type Yapim = { slug: string; ad: string; yon: string; tur: string; durum: string; turler: string[]; yil: number | null; yasSiniri: string; ozet: string };

const dk = (sn: number) => (sn ? (sn < 60 ? `${sn} sn` : `${Math.round(sn / 60)} dk`) : "");

export function YapimSekmeleri({ yapim: y, bolumler, benzer }: { yapim: Yapim; bolumler: Bolum[]; benzer: KartYapim[] }) {
  const sekmeler = [
    ...(y.tur === "dizi" ? [{ k: "bolumler", ad: `Bölümler${bolumler.length ? ` · ${bolumler.length}` : ""}` }] : []),
    { k: "hakkinda", ad: "Hakkında" },
    ...(benzer.length ? [{ k: "benzer", ad: "Benzerleri" }] : []),
  ];
  const [sekme, setSekme] = useState(sekmeler[0].k);
  const sezonlar = [...new Set(bolumler.map((b) => b.sezon))];
  const [sezon, setSezon] = useState(sezonlar[0] ?? 1);
  const dikey = y.yon === "dikey";

  return (
    <section className="mx-auto max-w-[1500px] px-[var(--kenar)] pt-10">
      <div className="sticky top-[calc(env(safe-area-inset-top)+76px)] z-20 -mx-1 flex items-center gap-3">
        <div className="flex gap-1 rounded-full bg-yuzey-2/90 p-1 backdrop-blur-xl ring-1 ring-cizgi">
          {sekmeler.map((s) => (
            <button key={s.k} onClick={() => setSekme(s.k)}
              className={`relative rounded-full px-4 py-2 text-[14px] font-semibold transition-colors sm:px-5 ${sekme === s.k ? "text-ters-metin" : "text-soluk hover:text-metin"}`}>
              {sekme === s.k && <motion.span layoutId="yapim-sekme" className="absolute inset-0 rounded-full bg-ters" transition={{ type: "spring", stiffness: 450, damping: 36 }} />}
              <span className="relative">{s.ad}</span>
            </button>
          ))}
        </div>
        {sekme === "bolumler" && sezonlar.length > 1 && (
          <select value={sezon} onChange={(e) => setSezon(Number(e.target.value))}
            className="h-11 rounded-full bg-yuzey-2 px-4 text-[14px] font-semibold outline-none ring-1 ring-cizgi">
            {sezonlar.map((s) => <option key={s} value={s}>{s}. Sezon</option>)}
          </select>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={sekme + sezon} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }} className="pt-8">
          {sekme === "bolumler" && <h2 className="sr-only">{y.ad} bölümleri</h2>}
          {sekme === "bolumler" && (
            bolumler.length ? (
              <motion.div initial="g" animate="v" variants={{ v: { transition: { staggerChildren: 0.05 } } }}
                className={dikey
                  ? "grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
                  : "grid gap-6 sm:grid-cols-2 lg:grid-cols-3"}>
                {bolumler.filter((b) => b.sezon === sezon).map((b) => (
                  <motion.div key={b.id} variants={{ g: { opacity: 0, y: 30, scale: 0.95 }, v: { opacity: 1, y: 0, scale: 1 } }}>
                    <Link href={`/izle/${y.slug}/${b.id}`} className="group block">
                      <EgikKart className="rounded-[22px]" derece={8}>
                        <div className={`relative overflow-hidden rounded-[22px] bg-yuzey-2 golge ${dikey ? "aspect-[9/16]" : "aspect-video"}`}>
                          {b.kapakUrl && <img src={gorsel(b.kapakUrl, 384)} alt={`${y.ad} ${b.no}. Bölüm: ${b.ad}`} loading="lazy" className="size-full object-cover transition duration-700 ease-[var(--ease-apple)] group-hover:scale-[1.06]" />}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                          <div className="absolute inset-0 grid place-items-center"><OynatRozeti buyuk /></div>
                          <div className="absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/10" />
                          <span className="absolute left-3 top-3 grid size-9 place-items-center rounded-full bg-black/60 font-baslik text-[15px] font-bold text-white ring-1 ring-white/15">{b.no}</span>
                          {b.sureSn > 0 && <span className="absolute right-3 top-3 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white">{dk(b.sureSn)}</span>}
                          <BolumIlerlemesi bolumId={b.id} />
                        </div>
                      </EgikKart>
                      <h3 className="mt-3 px-1 text-[16px] font-semibold leading-snug tracking-[-0.01em] transition-colors group-hover:text-vurgu"><span className="sr-only">{b.no}. Bölüm: </span>{b.ad}</h3>
                      <p className="mt-1 line-clamp-2 px-1 text-[13.5px] leading-relaxed text-soluk">{b.ozet}</p>
                    </Link>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <BosDurum emoji="🎞️" baslik="Bölümler yolda" yazi="Bu dizinin bölümleri hazırlanıyor. Listene ekle, ilk bölüm çıkınca kaçırma." />
            )
          )}

          {sekme === "hakkinda" && (
            <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
              <div>
                <h2 className="baslik-orta text-[26px]">Hikâye</h2>
                <p className="mt-3 max-w-2xl text-[16px] leading-[1.75] text-soluk">{y.ozet}</p>
              </div>
              <dl className="grid grid-cols-2 gap-3">
                {[
                  ["Tür", y.turler.length ? y.turler.map((t, i) => <span key={t}>{i > 0 && ", "}<Link href={turHref(t)} className="underline decoration-cizgi underline-offset-4 transition hover:text-vurgu hover:decoration-vurgu">{t}</Link></span>) : "—"],
                  ["Yıl", y.yil ?? "—"],
                  ["Yaş sınırı", y.yasSiniri],
                  ["Format", dikey ? "Dikey · 9:16" : "Yatay · 16:9"],
                  ["Bölüm", bolumler.length || "—"],
                  ["Toplam süre", dk(bolumler.reduce((t, b) => t + b.sureSn, 0)) || "—"],
                ].map(([k, v]) => (
                  <div key={String(k)} className="rounded-2xl bg-yuzey-2 p-4">
                    <dt className="text-[12px] font-semibold uppercase tracking-wider text-soluk-2">{k}</dt>
                    <dd className="mt-1 text-[16px] font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {sekme === "benzer" && (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {benzer.map((x) => <AfisKarti key={x.id} y={x} genis />)}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
