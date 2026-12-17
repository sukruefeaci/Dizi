"use client";
import { useEffect, useState } from "react";
import { sonIzlenenler, yerelDinle, type Ilerleme } from "@/lib/yerel";
import { Satir } from "./Satir";
import { BolumKarti, type KartBolum } from "./Kartlar";
import { Ikon } from "./Ikon";

/** Tarayıcıdaki izleme geçmişinden "İzlemeye devam et" satırı. Bitirilen bölümün yerine sıradakini gösterir. */
export function DevamSatiri({ bolumler }: { bolumler: KartBolum[] }) {
  const [liste, setListe] = useState<Ilerleme[]>([]);
  useEffect(() => {
    const f = () => setListe(sonIzlenenler());
    f();
    return yerelDinle(f);
  }, []);

  const kartlar = liste
    .map((i) => {
      const yapiminkiler = bolumler.filter((b) => b.yapimSlug === i.yapim);
      const idx = yapiminkiler.findIndex((b) => b.id === i.bolumId);
      if (idx < 0) return null;
      const bitti = i.d > 0 && i.t / i.d > 0.95;
      if (bitti) {
        const sonraki = yapiminkiler[idx + 1];
        return sonraki ? { b: sonraki, oran: 0, yazi: `Sıradaki · ${sonraki.yapimAd}` } : null;
      }
      const b = yapiminkiler[idx];
      const kalan = i.d ? Math.max(1, Math.round((i.d - i.t) / 60)) : 0;
      return { b, oran: i.d ? i.t / i.d : 0, yazi: `${b.yapimAd}${kalan ? ` · ${kalan} dk kaldı` : ""}` };
    })
    .filter(Boolean) as { b: KartBolum; oran: number; yazi: string }[];

  if (!kartlar.length) return null;
  return (
    <Satir baslik="İzlemeye devam et" alt="Kaldığın yerden, tek dokunuşla"
      ikon={<span className="grid size-8 place-items-center rounded-full bg-vurgu/15 text-[16px] text-vurgu"><Ikon ad="oynat" /></span>}>
      {kartlar.map((k) => (
        <BolumKarti key={k.b.id} b={k.b} ilerleme={k.oran} ustYazi={k.yazi} />
      ))}
    </Satir>
  );
}
