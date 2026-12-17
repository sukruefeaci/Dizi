"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { listeDegistir, listedeMi, yerelDinle } from "@/lib/yerel";
import { Ikon } from "./Ikon";
import { bildir } from "./ui/Bildirim";

export function ListeDugmesi({ slug, yuvarlak, koyu }: { slug: string; yuvarlak?: boolean; koyu?: boolean }) {
  const [var_, setVar] = useState(false);
  const [patla, setPatla] = useState(0);
  useEffect(() => {
    const f = () => setVar(listedeMi(slug));
    f();
    return yerelDinle(f);
  }, [slug]);

  const tikla = () => {
    const eklendi = listeDegistir(slug);
    if (eklendi) setPatla((p) => p + 1);
    bildir(eklendi ? "Listene eklendi" : "Listenden çıkarıldı", eklendi ? "kalp" : "tik");
  };

  const ikon = (
    <span className="relative grid place-items-center">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={String(var_)} initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, rotate: 90 }}
          transition={{ type: "spring", stiffness: 500, damping: 22 }} className="grid">
          <Ikon ad={var_ ? "tik" : "arti"} className="text-[19px]" strokeWidth={2.4} />
        </motion.span>
      </AnimatePresence>
      {/* küçük kutlama parçacıkları */}
      <AnimatePresence>
        {patla > 0 && var_ && (
          <motion.span key={patla} className="pointer-events-none absolute inset-0" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.8 }}>
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <motion.span key={a} className="absolute left-1/2 top-1/2 size-1.5 rounded-full bg-vurgu"
                initial={{ x: -3, y: -3, scale: 1 }}
                animate={{ x: Math.cos((a * Math.PI) / 180) * 20 - 3, y: Math.sin((a * Math.PI) / 180) * 20 - 3, scale: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }} />
            ))}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );

  if (yuvarlak)
    return (
      <button onClick={tikla} aria-label={var_ ? "Listemden çıkar" : "Listeme ekle"} title={var_ ? "Listende" : "Listeme ekle"}
        className={koyu
          ? "grid size-12 place-items-center rounded-full bg-black/35 text-white backdrop-blur-xl ring-1 ring-white/15 transition active:scale-90"
          : `dugme-yuvarlak ${var_ ? "!bg-vurgu !text-white" : ""}`}>
        {ikon}
      </button>
    );
  return (
    <button onClick={tikla} className={`dugme-cam ${var_ ? "!bg-vurgu/15 !text-vurgu" : ""}`}>
      {ikon}
      {var_ ? "Listende" : "Listem"}
    </button>
  );
}
