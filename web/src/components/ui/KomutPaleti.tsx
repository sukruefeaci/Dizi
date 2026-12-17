"use client";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Ikon } from "../Ikon";
import { temaUygula, useTema } from "./TemaDugmesi";
import { gorsel } from "@/lib/gorsel";

type Oge = { slug: string; ad: string; afisUrl: string | null; turler: string[]; tur: string; durum: string; bolumSayisi: number; yil: number | null };
type Satir = { anahtar: string; baslik: string; alt: string; gorsel?: string | null; ikon?: string; git: () => void };

let onbellek: Oge[] | null = null;
const kucult = (s: string) => s.toLocaleLowerCase("tr-TR");

/** ⌘K ile açılan hızlı arama: yapımlar, sayfalar ve tema. */
export function KomutPaleti({ kapat }: { kapat: () => void }) {
  const [q, setQ] = useState("");
  const [liste, setListe] = useState<Oge[] | null>(onbellek);
  const [sec, setSec] = useState(0);
  const router = useRouter();
  const tema = useTema();
  const kutu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!onbellek)
      fetch("/api/katalog").then((r) => r.json()).then((d: Oge[]) => setListe((onbellek = d))).catch(() => setListe([]));
    const eski = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = eski; };
  }, []);

  const satirlar = useMemo<Satir[]>(() => {
    const git = (h: string) => () => { kapat(); router.push(h); };
    const k = kucult(q.trim());
    const yapimlar = (liste ?? [])
      .filter((y) => !k || kucult([y.ad, ...y.turler].join(" ")).includes(k))
      .map<Satir>((y) => ({
        anahtar: "y" + y.slug, baslik: y.ad, gorsel: y.afisUrl,
        alt: y.durum === "yakinda" ? "Çok yakında" : [y.tur === "film" ? "Film" : `${y.bolumSayisi} bölüm`, y.turler.slice(0, 2).join(", "), y.yil].filter(Boolean).join(" · "),
        git: git(`/dizi/${y.slug}`),
      }));
    const sayfalar: Satir[] = [
      { anahtar: "s1", baslik: "Keşfet", alt: "Ana sayfa", ikon: "ev", git: git("/") },
      { anahtar: "s2", baslik: "Diziler", alt: "Tüm diziler", ikon: "izgara", git: git("/diziler") },
      { anahtar: "s3", baslik: "Filmler", alt: "Tüm filmler", ikon: "film", git: git("/filmler") },
      { anahtar: "s4", baslik: "Listem", alt: "Kaydettiklerin", ikon: "kalp", git: git("/listem") },
      { anahtar: "s5", baslik: tema === "koyu" ? "Açık temaya geç" : "Koyu temaya geç", alt: "Görünüm", ikon: "simsek", git: () => { temaUygula(tema === "koyu" ? "acik" : "koyu"); kapat(); } },
    ].filter((s) => !k || kucult(s.baslik + " " + s.alt).includes(k));
    const ek: Satir[] = k ? [{ anahtar: "ara", baslik: `“${q.trim()}” için tüm sonuçlar`, alt: "Bölümler dahil ara", ikon: "ara", git: git(`/ara?q=${encodeURIComponent(q.trim())}`) }] : [];
    return [...yapimlar, ...sayfalar, ...ek];
  }, [q, liste, tema, kapat, router]);

  useEffect(() => setSec(0), [q]);
  useEffect(() => {
    kutu.current?.querySelector(`[data-i="${sec}"]`)?.scrollIntoView({ block: "nearest" });
  }, [sec]);

  const tus = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") kapat();
    else if (e.key === "ArrowDown") { e.preventDefault(); setSec((s) => Math.min(satirlar.length - 1, s + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSec((s) => Math.max(0, s - 1)); }
    else if (e.key === "Enter") satirlar[sec]?.git();
  };

  const yapimSayisi = satirlar.filter((s) => s.anahtar.startsWith("y")).length;

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center p-3 pt-[max(12vh,calc(env(safe-area-inset-top)+16px))]" onKeyDown={tus}>
      <motion.div className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={kapat}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div role="dialog" aria-label="Ara"
        initial={{ opacity: 0, y: -16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: 0.97 }}
        transition={{ type: "spring", stiffness: 420, damping: 32 }}
        className="relative w-full max-w-[620px] overflow-hidden rounded-[26px] bg-yuzey ring-1 ring-cizgi shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)]">
        <div className="flex items-center gap-3 border-b border-cizgi px-5">
          <Ikon ad="ara" className="text-[20px] text-soluk" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Dizi, film ya da sayfa ara…"
            className="h-16 flex-1 bg-transparent text-[17px] outline-none placeholder:text-soluk-2" />
          <button onClick={kapat} className="rounded-lg border border-cizgi px-2 py-1 text-[11px] font-medium text-soluk-2 hover:text-metin">ESC</button>
        </div>
        <div ref={kutu} className="max-h-[min(60vh,480px)] overflow-y-auto overscroll-contain p-2">
          {liste === null && (
            <div className="space-y-2 p-2">{[0, 1, 2].map((i) => <div key={i} className="iskelet h-14 rounded-2xl" />)}</div>
          )}
          {liste !== null && !satirlar.length && (
            <div className="px-4 py-12 text-center text-soluk">
              <p className="text-3xl">🔍</p>
              <p className="mt-2">Bir şey bulamadık. Başka bir kelime dene.</p>
            </div>
          )}
          {satirlar.map((s, i) => (
            <div key={s.anahtar}>
              {(i === 0 && yapimSayisi > 0) && <p className="px-3 pb-1 pt-2 text-[12px] font-semibold uppercase tracking-wider text-soluk-2">Yapımlar</p>}
              {i === yapimSayisi && s.anahtar.startsWith("s") && <p className="px-3 pb-1 pt-3 text-[12px] font-semibold uppercase tracking-wider text-soluk-2">Gezin</p>}
              <button data-i={i} onClick={s.git} onMouseMove={() => setSec(i)}
                className="relative flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left">
                {sec === i && <motion.span layoutId="palet-sec" className="absolute inset-0 rounded-2xl bg-yuzey-2" transition={{ type: "spring", stiffness: 600, damping: 40 }} />}
                <span className="relative grid h-12 w-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-yuzey-3 text-[18px] text-soluk">
                  {s.gorsel ? <img src={gorsel(s.gorsel, 96)} alt="" className="size-full object-cover" /> : <Ikon ad={s.ikon ?? "ileri"} dolu={s.ikon === "simsek" ? true : undefined} />}
                </span>
                <span className="relative min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold">{s.baslik}</span>
                  <span className="block truncate text-[13px] text-soluk">{s.alt}</span>
                </span>
                {sec === i && <Ikon ad="enter" className="relative text-[16px] text-soluk-2" />}
              </button>
            </div>
          ))}
        </div>
        <div className="hidden sm:flex items-center gap-4 border-t border-cizgi px-5 py-2.5 text-[12px] text-soluk-2">
          <span><kbd className="font-sans">↑↓</kbd> gezin</span>
          <span><kbd className="font-sans">↵</kbd> aç</span>
          <span><kbd className="font-sans">esc</kbd> kapat</span>
        </div>
      </motion.div>
    </div>
  );
}
