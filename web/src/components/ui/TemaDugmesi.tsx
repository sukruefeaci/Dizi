"use client";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

type Tema = "acik" | "koyu";

export function temaUygula(t: Tema) {
  const kok = document.documentElement;
  kok.classList.add("tema-gecis");
  kok.dataset.tema = t;
  localStorage.setItem("pd_tema", t);
  window.dispatchEvent(new Event("pd-tema"));
  setTimeout(() => kok.classList.remove("tema-gecis"), 500);
}

export function useTema() {
  const [tema, setTema] = useState<Tema>("koyu");
  useEffect(() => {
    const f = () => setTema((document.documentElement.dataset.tema as Tema) ?? "koyu");
    f();
    window.addEventListener("pd-tema", f);
    return () => window.removeEventListener("pd-tema", f);
  }, []);
  return tema;
}

/** Güneş ↔ ay: ışınlar toplanır, gövdeyi bir gölge yiyerek hilale çevirir. */
export function TemaDugmesi({ className = "" }: { className?: string }) {
  const tema = useTema();
  const koyu = tema === "koyu";
  return (
    <button
      onClick={() => temaUygula(koyu ? "acik" : "koyu")}
      aria-label={koyu ? "Açık temaya geç" : "Koyu temaya geç"}
      title={koyu ? "Açık tema" : "Koyu tema"}
      className={`grid size-10 place-items-center rounded-full text-metin transition hover:bg-[color-mix(in_srgb,var(--t-metin)_10%,transparent)] active:scale-90 ${className}`}
    >
      <motion.svg viewBox="0 0 24 24" className="size-[20px]" animate={{ rotate: koyu ? 40 : 90 }} transition={{ type: "spring", stiffness: 200, damping: 18 }}>
        <mask id="pd-ay-maske">
          <rect width="24" height="24" fill="white" />
          <motion.circle r="7" fill="black" animate={koyu ? { cx: 17, cy: 7 } : { cx: 30, cy: -6 }} transition={{ type: "spring", stiffness: 200, damping: 22 }} />
        </mask>
        <motion.circle cx="12" cy="12" fill="currentColor" mask="url(#pd-ay-maske)" animate={{ r: koyu ? 8.5 : 5 }} transition={{ type: "spring", stiffness: 260, damping: 20 }} />
        <motion.g stroke="currentColor" strokeWidth="2" strokeLinecap="round"
          animate={{ opacity: koyu ? 0 : 1, scale: koyu ? 0.4 : 1 }} style={{ originX: "12px", originY: "12px" }}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="12" y1="2" x2="12" y2="3.5" transform={`rotate(${a} 12 12)`} />
          ))}
        </motion.g>
      </motion.svg>
    </button>
  );
}
