"use client";
import { useEffect, useRef, useState } from "react";
import { yilbasiAcikMi } from "@/lib/yilbasi";

const ANAHTAR = "pd_kar";
export const KAR_OLAYI = "pd-kar";

export function karAcikMi() {
  try {
    const v = localStorage.getItem(ANAHTAR);
    if (v) return v === "1";
  } catch {}
  return !matchMedia("(prefers-reduced-motion: reduce)").matches;
}
export function karAyarla(acik: boolean) {
  try { localStorage.setItem(ANAHTAR, acik ? "1" : "0"); } catch {}
  window.dispatchEvent(new Event(KAR_OLAYI));
}

/** Hafif kar yağışı: tek bir tuval, sekme gizliyken durur, tıklamaları engellemez. */
export function Kar() {
  const tuval = useRef<HTMLCanvasElement>(null);
  const [acik, setAcik] = useState(false);

  useEffect(() => {
    const f = () => setAcik(yilbasiAcikMi() && karAcikMi());
    f();
    window.addEventListener(KAR_OLAYI, f);
    return () => window.removeEventListener(KAR_OLAYI, f);
  }, []);

  useEffect(() => {
    if (!acik) return;
    const c = tuval.current!;
    const ctx = c.getContext("2d")!;
    const oran = Math.min(window.devicePixelRatio || 1, 2);
    let G = 0, Y = 0, kare = 0, son = performance.now();
    const boyutla = () => {
      G = window.innerWidth; Y = window.innerHeight;
      c.width = G * oran; c.height = Y * oran;
      ctx.setTransform(oran, 0, 0, oran, 0, 0);
    };
    boyutla();
    window.addEventListener("resize", boyutla);
    const adet = G < 640 ? 38 : 70;
    const tane = Array.from({ length: adet }, () => ({
      x: Math.random() * G, y: Math.random() * Y,
      r: 0.8 + Math.random() * 2.4, h: 18 + Math.random() * 38, s: Math.random() * Math.PI * 2, o: 0.35 + Math.random() * 0.5,
    }));
    const ciz = (t: number) => {
      const dt = Math.min((t - son) / 1000, 0.05); son = t;
      ctx.clearRect(0, 0, G, Y);
      const acikTema = document.documentElement.dataset.tema === "acik";
      for (const p of tane) {
        p.y += p.h * dt * (0.6 + p.r / 3);
        p.s += dt * 0.8;
        p.x += Math.sin(p.s) * 0.35;
        if (p.y > Y + 5) { p.y = -5; p.x = Math.random() * G; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = acikTema ? `rgba(140,160,195,${p.o * 0.8})` : `rgba(255,255,255,${p.o})`;
        ctx.fill();
      }
      kare = requestAnimationFrame(ciz);
    };
    const gorunurluk = () => {
      cancelAnimationFrame(kare);
      if (!document.hidden) { son = performance.now(); kare = requestAnimationFrame(ciz); }
    };
    document.addEventListener("visibilitychange", gorunurluk);
    kare = requestAnimationFrame(ciz);
    return () => {
      cancelAnimationFrame(kare);
      window.removeEventListener("resize", boyutla);
      document.removeEventListener("visibilitychange", gorunurluk);
    };
  }, [acik]);

  if (!acik) return null;
  return <canvas ref={tuval} aria-hidden className="pointer-events-none fixed inset-0 z-[45] size-full" />;
}
