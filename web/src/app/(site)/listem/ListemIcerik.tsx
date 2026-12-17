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
    <Izgara ust="Senin köşen" baslik="Listem" alt={secili.length ? `${secili.length} yapım seni bekliyor` : "Sonra izlemek için kaydettiklerin"}
      yapimlar={secili}
      bos={liste ? { emoji: "💛", baslik: "Listen şimdilik boş", yazi: "Beğendiğin dizilerde + düğmesine dokun, hepsi burada toplansın.", dugme: { yazi: "Keşfetmeye başla", href: "/" } } : null} />
  );
}
