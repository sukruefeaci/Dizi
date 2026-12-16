"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ilerlemeleriOku, yerelDinle } from "@/lib/yerel";
import { Ikon } from "./Ikon";

/** Yapım sayfasındaki ana düğme: hiç izlenmediyse "İzle", izlendiyse kalınan bölüme "Devam et". */
export function DevamDugmesi({ slug, bolumler }: { slug: string; bolumler: { id: number; no: number }[] }) {
  const [hedef, setHedef] = useState<{ id: number; yazi: string } | null>(null);
  useEffect(() => {
    const f = () => {
      const kayitlar = Object.values(ilerlemeleriOku()).filter((i) => i.yapim === slug).sort((a, b) => b.ts - a.ts);
      const son = kayitlar[0];
      if (!son) return setHedef(null);
      const idx = bolumler.findIndex((b) => b.id === son.bolumId);
      if (idx < 0) return setHedef(null);
      const bitti = son.d > 0 && son.t / son.d > 0.95;
      const b = bitti ? bolumler[idx + 1] : bolumler[idx];
      if (!b) return setHedef({ id: bolumler[0].id, yazi: "Baştan izle" });
      setHedef({ id: b.id, yazi: bitti ? `${b.no}. Bölümü izle` : `Devam et · ${b.no}. Bölüm` });
    };
    f();
    return yerelDinle(f);
  }, [slug, bolumler]);

  if (!bolumler.length) return <span className="dugme-cam cursor-default">Çok yakında</span>;
  return (
    <Link href={`/izle/${slug}/${hedef?.id ?? bolumler[0].id}`} className="dugme-beyaz px-7">
      <Ikon ad="oynat" className="text-[16px]" />
      {hedef?.yazi ?? (bolumler.length > 1 ? "1. Bölümü izle" : "İzle")}
    </Link>
  );
}
