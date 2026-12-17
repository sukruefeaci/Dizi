"use client";
import { useRef } from "react";

/** İmleci takip ederek hafifçe eğilen, üstünde ışık parlaması gezen kart kabı. */
export function EgikKart({ children, className = "", derece = 10 }: { children: React.ReactNode; className?: string; derece?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const kare = useRef(0);
  const hareket = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    cancelAnimationFrame(kare.current);
    kare.current = requestAnimationFrame(() => {
      el.style.setProperty("--ry", `${(x - 0.5) * derece}deg`);
      el.style.setProperty("--rx", `${(0.5 - y) * derece}deg`);
      el.style.setProperty("--gx", `${x * 100}%`);
      el.style.setProperty("--gy", `${y * 100}%`);
      el.dataset.ustte = "1";
    });
  };
  const ayril = () => {
    cancelAnimationFrame(kare.current);
    const el = ref.current!;
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--rx", "0deg");
    delete el.dataset.ustte;
  };
  return (
    <div ref={ref} onPointerMove={hareket} onPointerLeave={ayril} className={`egik-kart ${className}`}>
      {children}
      <span aria-hidden className="egik-parilti" />
    </div>
  );
}
