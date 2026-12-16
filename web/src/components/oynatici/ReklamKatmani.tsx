"use client";
import { useEffect, useRef, useState } from "react";
import type { OynatmaReklami } from "@/lib/veri";
import { videoBagla } from "./videoBagla";

function bildir(id: number, olay: "gosterim" | "tiklama") {
  fetch("/api/reklam", { method: "POST", body: JSON.stringify({ id, olay }), keepalive: true }).catch(() => {});
}

/** Bölümden önce oynayan reklam: atlama geri sayımı ve hedef bağlantı. */
export function ReklamKatmani({ reklam, onBitti, dikey }: { reklam: OynatmaReklami; onBitti: () => void; dikey: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [t, setT] = useState(0);
  const [d, setD] = useState(0);
  const bitir = useRef(onBitti);
  bitir.current = onBitti;

  useEffect(() => {
    const v = ref.current;
    if (!v || reklam.kaynak.tip !== "video") {
      bitir.current();
      return;
    }
    let temizle: (() => void) | undefined;
    videoBagla(v, reklam.kaynak.url, reklam.kaynak.hls).then((f) => {
      temizle = f;
      v.play().catch(() => {
        v.muted = true;
        v.play().catch(() => bitir.current());
      });
    });
    bildir(reklam.id, "gosterim");
    return () => temizle?.();
  }, [reklam]);

  const kalan = reklam.atlaSn === null ? null : Math.max(0, Math.ceil(reklam.atlaSn - t));
  return (
    <div className="absolute inset-0 z-30 bg-black">
      <video ref={ref} className="size-full object-contain" playsInline
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setD(e.currentTarget.duration)}
        onEnded={() => bitir.current()}
        onError={() => bitir.current()} />
      <div className={`absolute left-4 ${dikey ? "top-20" : "top-6"} rounded-full bg-black/60 px-3 py-1.5 text-[12px] font-semibold`}>
        Reklam · {Math.max(0, Math.ceil(d - t))} sn
      </div>
      <div className="absolute bottom-24 right-4 flex flex-col items-end gap-2">
        {reklam.hedefUrl && (
          <a href={reklam.hedefUrl} target="_blank" rel="noopener sponsored" onClick={() => bildir(reklam.id, "tiklama")}
            className="dugme-beyaz h-10 text-[14px]">Ziyaret et</a>
        )}
        {kalan !== null && (
          <button disabled={kalan > 0} onClick={() => bitir.current()}
            className="dugme-cam h-10 text-[14px] disabled:opacity-80">
            {kalan > 0 ? `${kalan} sn sonra geç` : "Reklamı geç ›"}
          </button>
        )}
      </div>
    </div>
  );
}
