"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { bildir } from "@/components/ui/Bildirim";

type Izin = "hepsi" | "gerekli";
const ANAHTAR = "pd_cerez";
const OLAY = "pd-cerez";

/** Ziyaretçinin çerez tercihi; henüz seçmediyse null. Reklam betikleri yüklenmeden önce buna bakılır. */
export function cerezIzni(): Izin | null {
  try {
    const v = localStorage.getItem(ANAHTAR);
    return v === "hepsi" || v === "gerekli" ? v : null;
  } catch {
    return null;
  }
}

/** Çerez tercihini izler; ilk çizimde (sunucuda) undefined döner. */
export function useCerezIzni() {
  const [izin, setIzin] = useState<Izin | null | undefined>(undefined);
  useEffect(() => {
    setIzin(cerezIzni());
    const f = () => setIzin(cerezIzni());
    window.addEventListener(OLAY, f);
    return () => window.removeEventListener(OLAY, f);
  }, []);
  return izin;
}

function kaydet(v: Izin | null) {
  try {
    if (v) localStorage.setItem(ANAHTAR, v);
    else localStorage.removeItem(ANAHTAR);
  } catch {}
  window.dispatchEvent(new CustomEvent(OLAY, { detail: v }));
}

/** Sitenin altında, tercih yapılana kadar görünen çerez bildirimi. */
export function CerezBildirimi() {
  const [goster, setGoster] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setGoster(cerezIzni() === null), 1200);
    const f = () => setGoster(cerezIzni() === null);
    window.addEventListener(OLAY, f);
    return () => { clearTimeout(t); window.removeEventListener(OLAY, f); };
  }, []);

  return (
    <AnimatePresence>
      {goster && (
        <motion.div role="dialog" aria-label="Çerez tercihi"
          initial={{ y: 40, opacity: 0, scale: 0.96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 40, opacity: 0, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
          className="fixed inset-x-3 bottom-[96px] z-[60] mx-auto max-w-[560px] rounded-[26px] bg-yuzey/95 p-5 golge ring-1 ring-cizgi backdrop-blur-xl md:bottom-6 md:left-6 md:right-auto md:mx-0">
          <div className="flex gap-4">
            <motion.span className="text-[34px] leading-none" animate={{ rotate: [0, -12, 10, 0] }} transition={{ duration: 1.4, delay: 0.4 }}>🍪</motion.span>
            <div className="min-w-0">
              <p className="font-baslik text-[17px] font-bold tracking-[-0.01em]">Çerez molası</p>
              <p className="mt-1 text-[14px] leading-relaxed text-soluk">
                Listen ve kaldığın yer yalnızca kendi cihazında saklanır. Reklam ortaklarımız, izin verirsen sana uygun
                reklamlar için çerez kullanır.{" "}
                <Link href="/cerezler" className="font-semibold text-metin underline decoration-cizgi underline-offset-4">Ayrıntılar</Link>
              </p>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={() => kaydet("gerekli")} className="dugme h-11 flex-1 px-4 text-[14.5px] bg-yuzey-2 text-metin hover:bg-yuzey-3">Yalnızca gerekli</button>
            <button onClick={() => kaydet("hepsi")} className="dugme-ana h-11 flex-1 px-4 text-[14.5px]">Kabul et</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Çerez politikası sayfasında tercihi gösterip değiştirmek için. */
export function CerezTercihDugmesi() {
  const [izin, setIzin] = useState<Izin | null | undefined>(undefined);
  useEffect(() => {
    setIzin(cerezIzni());
    const f = () => setIzin(cerezIzni());
    window.addEventListener(OLAY, f);
    return () => window.removeEventListener(OLAY, f);
  }, []);
  const sec = (v: Izin) => { kaydet(v); bildir(v === "hepsi" ? "Tüm çerezlere izin verildi" : "Yalnızca gerekli çerezler"); };
  return (
    <div className="not-prose mb-6 flex flex-wrap items-center gap-3 rounded-2xl bg-yuzey-2 p-4 text-[15px]">
      <span className="mr-auto text-metin">
        Şu anki tercih: <strong>{izin === undefined ? "…" : izin === "hepsi" ? "Tüm çerezler" : izin === "gerekli" ? "Yalnızca gerekli" : "Henüz seçilmedi"}</strong>
      </span>
      <button onClick={() => sec("gerekli")} className={`rounded-full px-4 py-2 font-semibold transition ${izin === "gerekli" ? "bg-ters text-ters-metin" : "bg-yuzey-3 text-metin hover:opacity-80"}`}>Yalnızca gerekli</button>
      <button onClick={() => sec("hepsi")} className={`rounded-full px-4 py-2 font-semibold transition ${izin === "hepsi" ? "bg-vurgu text-white" : "bg-yuzey-3 text-metin hover:opacity-80"}`}>Tümüne izin ver</button>
    </div>
  );
}
