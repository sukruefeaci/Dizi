"use client";
import { paylas, type Paylasim } from "@/lib/paylasim";
import { Ikon } from "../Ikon";
import { WhatsAppIkonu } from "./WhatsAppIkonu";

/** Bölüm sonunda çıkan "arkadaşına izlet" kartı. */
export function PaylasimKarti({ baslik, paylasim, tiklandi }: { baslik: string; paylasim: () => Paylasim; tiklandi?: () => void }) {
  const git = (k: "wa" | "ps") => { tiklandi?.(); paylas(paylasim(), k); };
  return (
    <div className="mx-auto mt-6 w-full max-w-[340px] rounded-[26px] bg-white/10 p-4 text-center ring-1 ring-white/15">
      <p className="text-[15.5px] font-semibold">{baslik}</p>
      <div className="mt-3 flex gap-2">
        <button onClick={() => git("wa")} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] text-[15px] font-bold text-white transition active:scale-95">
          <WhatsAppIkonu /> WhatsApp
        </button>
        <button onClick={() => git("ps")} aria-label="Başka uygulamayla paylaş" className="flex h-12 items-center gap-1.5 rounded-full bg-white/15 px-4 text-[14px] font-semibold text-white transition hover:bg-white/25 active:scale-95">
          <Ikon ad="paylas" /> Diğer
        </button>
      </div>
    </div>
  );
}
