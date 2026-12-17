"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ilerlemeleriOku, yerelDinle } from "@/lib/yerel";
import { Ikon } from "./Ikon";

/** Yapım sayfasındaki ana düğme: hiç izlenmediyse "İzle", izlendiyse kalınan bölüme "Devam et". */
export function DevamDugmesi({ slug, bolumler }: { slug: string; bolumler: { id: number; no: number }[] }) {
  const [hedef, setHedef] = useState<{ id: number; yazi: string; oran: number } | null>(null);
  useEffect(() => {
    const f = () => {
      const kayitlar = Object.values(ilerlemeleriOku()).filter((i) => i.yapim === slug).sort((a, b) => b.ts - a.ts);
      const son = kayitlar[0];
      if (!son) return setHedef(null);
      const idx = bolumler.findIndex((b) => b.id === son.bolumId);
      if (idx < 0) return setHedef(null);
      const bitti = son.d > 0 && son.t / son.d > 0.95;
      const b = bitti ? bolumler[idx + 1] : bolumler[idx];
      if (!b) return setHedef({ id: bolumler[0].id, yazi: "Baştan izle", oran: 0 });
      setHedef({ id: b.id, yazi: bitti ? `${b.no}. Bölümü izle` : `Devam et · ${b.no}. Bölüm`, oran: bitti ? 0 : son.d ? son.t / son.d : 0 });
    };
    f();
    return yerelDinle(f);
  }, [slug, bolumler]);

  if (!bolumler.length) return <span className="dugme-cam cursor-default"><Ikon ad="saat" />Bölümler yolda</span>;
  return (
    <Link href={`/izle/${slug}/${hedef?.id ?? bolumler[0].id}`} className="dugme-ana h-14 px-8 text-[16px]">
      <Ikon ad="oynat" className="text-[17px]" />
      {hedef?.yazi ?? (bolumler.length > 1 ? "1. Bölümü izle" : "İzle")}
      {!!hedef?.oran && (
        <span className="absolute inset-x-6 bottom-2 h-[3px] overflow-hidden rounded-full bg-white/30">
          <span className="block h-full bg-white" style={{ width: `${hedef.oran * 100}%` }} />
        </span>
      )}
    </Link>
  );
}
