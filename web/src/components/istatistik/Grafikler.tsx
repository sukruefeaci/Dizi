"use client";
import { useMemo, useRef, useState } from "react";
import type { BolumIstatistigi } from "@/lib/istatistikVeri";

const sayi = (v: number) => v.toLocaleString("tr-TR", { maximumFractionDigits: 0 });
const yuzde = (v: number) => `%${(v * 100).toLocaleString("tr-TR", { maximumFractionDigits: 0 })}`;

/** 0'dan başlayan, 1-2-5 adımlı okunaklı eksen tepe değeri ve ara çizgiler */
function eksen(maks: number, adet = 3) {
  if (maks <= 0) return { tepe: 1, cizgiler: [0, 1] };
  const kaba = maks / adet;
  const us = 10 ** Math.floor(Math.log10(kaba));
  const adim = [1, 2, 5, 10].map((k) => k * us).find((a) => a >= kaba) ?? 10 * us;
  const tepe = Math.ceil(maks / adim) * adim;
  return { tepe, cizgiler: Array.from({ length: Math.round(tepe / adim) + 1 }, (_, i) => i * adim) };
}

export type Cubuk = { etiket: string; deger: number; ipucu?: string };

/** Tek seri dikey çubuk grafik: ince çubuklar, üstte 4px yuvarlak uç, üzerine gelince ipucu. */
export function CubukGrafik({ veri, birim, yukseklik = 200, etiketAraligi }: { veri: Cubuk[]; birim: string; yukseklik?: number; etiketAraligi?: number }) {
  const [secili, setSecili] = useState<number | null>(null);
  const { tepe, cizgiler } = useMemo(() => eksen(Math.max(...veri.map((v) => v.deger), 0)), [veri]);
  const aralik = etiketAraligi ?? Math.max(1, Math.ceil(veri.length / 6));
  const s = secili !== null ? veri[secili] : null;

  return (
    <div className="relative select-none" onMouseLeave={() => setSecili(null)}>
      <div className="relative ml-10" style={{ height: yukseklik }}>
        {/* Kılavuz çizgileri */}
        {cizgiler.map((c) => (
          <div key={c} className="pointer-events-none absolute inset-x-0 border-t border-cizgi" style={{ bottom: `${(c / tepe) * 100}%` }}>
            <span className="absolute -left-10 w-8 -translate-y-1/2 text-right text-[11px] tabular-nums text-soluk-2">{sayi(c)}</span>
          </div>
        ))}
        <div className="absolute inset-0 flex items-end gap-[2px]">
          {veri.map((v, i) => (
            <div key={i} className="group relative flex h-full flex-1 cursor-default items-end justify-center"
              onMouseEnter={() => setSecili(i)} onTouchStart={() => setSecili(i)}>
              <div className={`w-full max-w-[24px] rounded-t-[4px] transition-opacity ${secili !== null && secili !== i ? "opacity-40" : ""}`}
                style={{ height: `${(v.deger / tepe) * 100}%`, minHeight: v.deger > 0 ? 2 : 0, background: "var(--t-grafik)" }} />
            </div>
          ))}
        </div>
        {s && secili !== null && (
          <div className={`pointer-events-none absolute -top-2 z-10 -translate-y-full whitespace-nowrap rounded-xl bg-ters px-3 py-2 text-[12.5px] text-ters-metin shadow-lg ${
            secili / veri.length > 0.75 ? "-translate-x-full" : secili / veri.length < 0.2 ? "" : "-translate-x-1/2"}`}
            style={{ left: `${((secili + 0.5) / veri.length) * 100}%` }}>
            <p className="font-semibold">{s.etiket}</p>
            <p className="tabular-nums">{sayi(s.deger)} {birim}</p>
            {s.ipucu && <p className="tabular-nums opacity-70">{s.ipucu}</p>}
          </div>
        )}
      </div>
      <div className="ml-10 mt-2 flex gap-[2px]">
        {veri.map((v, i) => (
          <span key={i} className="flex-1 overflow-visible whitespace-nowrap text-center text-[11px] text-soluk-2">
            {i % aralik === 0 ? v.etiket : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Bölüm seçilerek izleyicinin videonun hangi noktasında ayrıldığını gösteren kalma eğrisi. */
export function KalmaGrafigi({ bolumler }: { bolumler: BolumIstatistigi[] }) {
  const izlenen = bolumler.filter((b) => b.baslatma > 0);
  const [id, setId] = useState(izlenen[0]?.id ?? bolumler[0]?.id);
  const [nokta, setNokta] = useState<number | null>(null);
  const kutu = useRef<HTMLDivElement>(null);
  const b = bolumler.find((x) => x.id === id);
  if (!b) return <p className="py-10 text-center text-[14px] text-soluk">Henüz bölüm yok.</p>;

  const G = 600, Y = 220;
  const xy = (i: number) => [(i / 20) * G, Y - b.egri[i] * Y] as const;
  const yol = b.egri.map((_, i) => `${i ? "L" : "M"}${xy(i)[0].toFixed(1)},${xy(i)[1].toFixed(1)}`).join(" ");
  const alan = `${yol} L${G},${Y} L0,${Y} Z`;
  const sureYaz = (sn: number) => `${Math.floor(sn / 60)}:${String(Math.round(sn % 60)).padStart(2, "0")}`;
  const hareket = (e: React.PointerEvent) => {
    const r = kutu.current?.getBoundingClientRect();
    if (!r) return;
    setNokta(Math.max(0, Math.min(20, Math.round(((e.clientX - r.left) / r.width) * 20))));
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <select value={id} onChange={(e) => setId(Number(e.target.value))} className="a-girdi !h-10 max-w-full !w-auto">
          {bolumler.map((x) => (
            <option key={x.id} value={x.id}>{x.yapim} · {x.no}. Bölüm: {x.ad} ({sayi(x.baslatma)} izleme)</option>
          ))}
        </select>
        {b.baslatma > 0 && (
          <p className="text-[13.5px] text-soluk">
            Ortalama izleyici videonun <strong className="text-metin">%{sayi(b.ortYuzde)}</strong>’ine kadar izliyor; sonuna gelen <strong className="text-metin">{yuzde(b.tamamlama)}</strong>.
          </p>
        )}
      </div>
      {b.baslatma === 0 ? (
        <p className="py-14 text-center text-[14px] text-soluk">Bu bölüm seçilen aralıkta henüz izlenmedi.</p>
      ) : (
        <div className="mt-5 flex gap-2">
          <div className="relative flex w-9 shrink-0 flex-col justify-between pb-6 text-right text-[11px] tabular-nums text-soluk-2" style={{ height: 220 + 24 }}>
            <span>%100</span><span>%50</span><span>%0</span>
          </div>
          <div className="min-w-0 flex-1">
            <div ref={kutu} className="relative h-[220px] touch-none" onPointerMove={hareket} onPointerDown={hareket} onPointerLeave={() => setNokta(null)}>
              <svg viewBox={`0 0 ${G} ${Y}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
                {[0, 0.5, 1].map((c) => (
                  <line key={c} x1={0} x2={G} y1={Y - c * Y} y2={Y - c * Y} stroke="var(--t-cizgi)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
                ))}
                <path d={alan} fill="var(--t-grafik)" opacity={0.12} />
                <path d={yol} fill="none" stroke="var(--t-grafik)" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                {nokta !== null && (
                  <line x1={xy(nokta)[0]} x2={xy(nokta)[0]} y1={0} y2={Y} stroke="var(--t-soluk)" strokeWidth={1} strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
                )}
              </svg>
              {nokta !== null && (
                <>
                  <span className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-[var(--t-yuzey)]"
                    style={{ left: `${(nokta / 20) * 100}%`, top: `${(1 - b.egri[nokta]) * 100}%`, background: "var(--t-grafik)" }} />
                  <div className={`pointer-events-none absolute top-2 z-10 whitespace-nowrap rounded-xl bg-ters px-3 py-2 text-[12.5px] text-ters-metin shadow-lg ${nokta > 12 ? "-translate-x-[calc(100%+12px)]" : "translate-x-3"}`}
                    style={{ left: `${(nokta / 20) * 100}%` }}>
                    <p className="font-semibold">Videonun %{nokta * 5}’i{b.sureSn ? ` (${sureYaz((b.sureSn * nokta) / 20)})` : ""}</p>
                    <p className="tabular-nums">İzleyicilerin {yuzde(b.egri[nokta])}’i hâlâ izliyor</p>
                  </div>
                </>
              )}
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-soluk-2">
              <span>Başlangıç</span><span>Ortası</span><span>Son</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
