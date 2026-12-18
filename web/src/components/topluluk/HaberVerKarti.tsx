"use client";
import { Ikon } from "../Ikon";
import { useHaberVer } from "./HaberVerDugmesi";

/** Köşedeki "Yeni bölüm gelince haber ver" kartı. */
export function HaberVerKarti() {
  const { durum, ac, kapat } = useHaberVer();
  const abone = durum === "abone";
  const not =
    durum === "ios-ekle" ? "iPhone’da: Paylaş → “Ana Ekrana Ekle”, sonra ana ekrandaki Parmak Dizi’den aç ve buraya dokun." :
    durum === "reddedildi" ? "Bildirim izni kapalı. Adres çubuğundaki kilit simgesinden izin verebilirsin." :
    durum === "desteksiz" ? "Bu tarayıcı bildirimleri desteklemiyor; Chrome ya da Safari’de dene." :
    abone ? "Yeni bölüm yayınlanınca telefonuna minik bir not düşeceğim. Spam yok, söz." :
    "Yeni bölüm çıkınca sana haber vereyim. E-posta yok, üyelik yok; tek dokunuş.";
  return (
    <div className="flex h-full flex-col rounded-[26px] bg-metin/[.04] p-6 ring-1 ring-cizgi">
      <span className={`grid size-12 place-items-center rounded-2xl text-[22px] ${abone ? "bg-vurgu text-white" : "bg-metin/[.07] text-vurgu-acik acik:text-vurgu-koyu"}`}>
        <Ikon ad="zil" dolu={abone} />
      </span>
      <p className="mt-4 text-[19px] font-semibold">{abone ? "Haber vereceğim! 🔔" : "Yeni bölümü kaçırma"}</p>
      <p className="mt-1.5 flex-1 text-[14.5px] leading-relaxed text-soluk">{not}</p>
      <div className="mt-5">
        {abone ? (
          <button onClick={kapat} className="text-[13.5px] font-semibold text-soluk underline underline-offset-4 hover:text-metin">Bildirimleri kapat</button>
        ) : (
          <button onClick={ac} disabled={durum === "isleniyor" || durum === "yukleniyor"} className="dugme-beyaz disabled:opacity-60">
            <Ikon ad="zil" className="text-[18px]" />{durum === "isleniyor" ? "Açılıyor…" : "Haber ver"}
          </button>
        )}
      </div>
    </div>
  );
}
