"use client";
import { useEffect, useState } from "react";
import { listeDegistir, listedeMi, yerelDinle } from "@/lib/yerel";
import { Ikon } from "./Ikon";

export function ListeDugmesi({ slug, yuvarlak, koyu }: { slug: string; yuvarlak?: boolean; koyu?: boolean }) {
  const [var_, setVar] = useState(false);
  useEffect(() => {
    const f = () => setVar(listedeMi(slug));
    f();
    return yerelDinle(f);
  }, [slug]);
  const ikon = <Ikon ad={var_ ? "tik" : "arti"} className="text-[18px]" />;
  if (yuvarlak)
    return (
      <button onClick={() => listeDegistir(slug)} aria-label={var_ ? "Listemden çıkar" : "Listeme ekle"}
        className={`grid place-items-center rounded-full transition ${koyu ? "size-12 bg-black/35 backdrop-blur-xl ring-1 ring-white/15 text-[20px]" : "size-11 cam-acik hover:bg-white/25"}`}>{ikon}</button>
    );
  return (
    <button onClick={() => listeDegistir(slug)} className="dugme-cam">
      {ikon}
      {var_ ? "Listemde" : "Listem"}
    </button>
  );
}
