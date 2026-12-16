"use client";
import { useEffect, useState } from "react";
import { ilerlemeleriOku, yerelDinle } from "@/lib/yerel";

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
  return (
    <div className="absolute inset-x-3 bottom-2 h-[3px] overflow-hidden rounded-full bg-white/25">
      <div className="h-full bg-white" style={{ width: `${Math.min(100, oran * 100)}%` }} />
    </div>
  );
}
