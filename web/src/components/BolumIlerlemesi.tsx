"use client";
import { useEffect, useState } from "react";
import { ilerlemeleriOku, yerelDinle } from "@/lib/yerel";

/** Bu bölüm daha önce izlendiyse kartın altında ince turuncu çizgi. */
export function BolumIlerlemesi({ bolumId }: { bolumId: number }) {
  const [oran, setOran] = useState<number | null>(null);
  useEffect(() => {
    const f = () => {
      const i = ilerlemeleriOku()[bolumId];
      setOran(i && i.d ? i.t / i.d : null);
    };
    f();
    return yerelDinle(f);
  }, [bolumId]);
  if (oran === null) return null;
  const bitti = oran > 0.95;
  return (
    <>
      {bitti && <span className="absolute right-3 bottom-6 rounded-full bg-white/90 px-2 py-0.5 text-[10.5px] font-bold text-black">İZLENDİ</span>}
      <div className="absolute inset-x-3 bottom-3 h-[4px] overflow-hidden rounded-full bg-white/25">
        <div className="h-full rounded-full bg-vurgu" style={{ width: `${Math.max(3, Math.min(100, oran * 100))}%` }} />
      </div>
    </>
  );
}
