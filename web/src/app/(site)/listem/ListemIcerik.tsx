"use client";
import { useEffect, useState } from "react";
import type { KartYapim } from "@/lib/veri";
import { listeyiOku, yerelDinle } from "@/lib/yerel";
import { Izgara } from "@/components/Izgara";

export function ListemIcerik({ yapimlar }: { yapimlar: KartYapim[] }) {
  const [liste, setListe] = useState<string[] | null>(null);
  useEffect(() => {
    const f = () => setListe(listeyiOku());
    f();
    return yerelDinle(f);
  }, []);
  const secili = (liste ?? []).map((s) => yapimlar.find((y) => y.slug === s)).filter(Boolean) as KartYapim[];
  return (
    <Izgara baslik="Listem" alt="Sonra izlemek için kaydettiklerin" yapimlar={liste ? secili : []}
      bos={liste ? "Listen boş. Bir dizinin sayfasında “Listem” düğmesine dokun." : " "} />
  );
}
