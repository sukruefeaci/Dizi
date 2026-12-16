"use client";
import { useState } from "react";

/** Görsel yükleme alanı: önizleme, değiştirme, kaldırma. */
export function GorselAlani({ ad, etiket, mevcut, oran, aciklama }: { ad: string; etiket: string; mevcut?: string | null; oran: "dikey" | "yatay"; aciklama?: string }) {
  const [onizleme, setOnizleme] = useState<string | null>(mevcut ?? null);
  const [sil, setSil] = useState(false);
  return (
    <div>
      <span className="a-etiket">{etiket}</span>
      <label className={`relative flex cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-black/10 bg-black/[0.02] transition hover:border-[#0071e3]/50 ${oran === "dikey" ? "aspect-[9/16] w-40" : "aspect-video w-full max-w-sm"}`}>
        {onizleme ? (
          <img src={onizleme} alt="" className="absolute inset-0 size-full object-cover" />
        ) : (
          <span className="px-3 text-center text-[13px] text-[#6e6e73]">Görsel seç<br />JPG, PNG, WEBP</span>
        )}
        <input type="file" name={ad} accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only"
          onChange={(e) => {
            const d = e.target.files?.[0];
            if (d) { setOnizleme(URL.createObjectURL(d)); setSil(false); }
          }} />
      </label>
      {aciklama && <p className="mt-1.5 text-[12px] text-[#6e6e73]">{aciklama}</p>}
      {onizleme && (
        <button type="button" className="mt-1.5 text-[13px] text-[#d70015]" onClick={() => { setOnizleme(null); setSil(true); }}>Kaldır</button>
      )}
      <input type="hidden" name={`${ad}_sil`} value={sil ? "1" : ""} />
    </div>
  );
}
