"use client";
import { useEffect, useRef, useState } from "react";
import type { OynatmaReklami } from "@/lib/veri";
import { videoBagla } from "./videoBagla";
import { bildir as uyar } from "@/components/ui/Bildirim";
import { Ikon } from "@/components/Ikon";

function bildir(id: number, olay: "gosterim" | "tiklama") {
  fetch("/api/reklam", { method: "POST", body: JSON.stringify({ id, olay }), keepalive: true }).catch(() => {});
}

/** Hedef adresi "#paylas" ile biten reklam, sitenin kendi "bizi paylaş" videosudur: "Reklam" yerine site adı, "Ziyaret et" yerine Paylaş. */
const paylasimMi = (u: string | null) => Boolean(u && /#paylas$/i.test(u.trim()));

async function sayfayiPaylas() {
  const url = window.location.href;
  const metin = "Parmak Dizi'de bunu izliyorum, sen de bak 👀";
  if (navigator.share) {
    try { await navigator.share({ title: "Parmak Dizi", text: metin, url }); } catch {}
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    uyar("Bağlantı kopyalandı, arkadaşına gönderebilirsin", "paylas");
  } catch {
    window.open(`https://wa.me/?text=${encodeURIComponent(`${metin} ${url}`)}`, "_blank", "noopener");
  }
}

/** Bölümden önce oynayan reklam: atlama geri sayımı ve hedef bağlantı. */
export function ReklamKatmani({ reklam, onBitti, dikey }: { reklam: OynatmaReklami; onBitti: () => void; dikey: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [t, setT] = useState(0);
  const [d, setD] = useState(0);
  const [sessiz, setSessiz] = useState(false);
  const [dokun, setDokun] = useState(false);
  const bitir = useRef(onBitti);
  bitir.current = onBitti;

  useEffect(() => {
    const v = ref.current;
    if (!v || reklam.kaynak.tip !== "video") {
      bitir.current();
      return;
    }
    let temizle: (() => void) | undefined;
    let iptal = false;
    // Telefonlar (özellikle iPhone, düşük güç modu, uygulama içi tarayıcılar) kendiliğinden sesli oynatmayı engelleyebilir:
    // önce sesli dene, olmazsa sessiz başlat ve "Sesi aç" göster; o da olmazsa "Dokun, oynat" göster. Video sessizce atlanmaz.
    videoBagla(v, reklam.kaynak.url, reklam.kaynak.hls).then((f) => {
      temizle = f;
      if (iptal) return;
      v.play().catch(() => {
        if (iptal) return;
        v.muted = true;
        setSessiz(true);
        v.play().catch(() => { if (!iptal) setDokun(true); });
      });
    });
    bildir(reklam.id, "gosterim");
    return () => { iptal = true; temizle?.(); };
  }, [reklam]);

  const paylasim = paylasimMi(reklam.hedefUrl);
  // Kullanıcı dokunuşuyla oynat (tarayıcılar buna izin verir); sesi de açmayı dener.
  const elleOynat = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = false;
    v.play().then(() => { setSessiz(false); setDokun(false); }).catch(() => {
      v.muted = true;
      v.play().then(() => { setSessiz(true); setDokun(false); }).catch(() => {});
    });
  };
  const sesiAc = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = false;
    setSessiz(false);
    if (v.paused) v.play().catch(() => {});
  };
  // Video hiç başlayamadıysa geçmek için beklenmez.
  const kalan = reklam.atlaSn === null ? null : dokun ? 0 : Math.max(0, Math.ceil(reklam.atlaSn - t));
  return (
    <div className="absolute inset-0 z-30 bg-black">
      <video ref={ref} className="size-full object-contain" playsInline
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setD(e.currentTarget.duration)}
        onEnded={() => bitir.current()}
        onError={() => bitir.current()} />
      {dokun && (
        <button onClick={elleOynat} className="absolute inset-0 grid place-items-center bg-black/40" aria-label="Videoyu oynat">
          <span className="dugme-ana h-14 px-7 text-[17px]">▶ Dokun, oynat</span>
        </button>
      )}
      {sessiz && !dokun && (
        <button onClick={sesiAc} className={`dugme-beyaz absolute right-4 ${dikey ? "top-20" : "top-6"} h-10 gap-2 text-[14px]`}>
          <Ikon ad="sessiz" /> Sesi aç
        </button>
      )}
      <div className={`absolute left-4 ${dikey ? "top-20" : "top-6"} rounded-full bg-black/60 px-3 py-1.5 text-[12px] font-semibold`}>
        {paylasim ? "Parmak Dizi" : "Reklam"} · {Math.max(0, Math.ceil(d - t))} sn
      </div>
      <div className="absolute bottom-24 right-4 flex flex-col items-end gap-2">
        {paylasim ? (
          <button onClick={() => { bildir(reklam.id, "tiklama"); sayfayiPaylas(); }} className="dugme-ana h-11 px-5 text-[15px]">
            Paylaş
          </button>
        ) : reklam.hedefUrl && (
          <a href={reklam.hedefUrl} target="_blank" rel="noopener sponsored" onClick={() => bildir(reklam.id, "tiklama")}
            className="dugme-beyaz h-10 text-[14px]">Ziyaret et</a>
        )}
        {kalan !== null && (
          <button disabled={kalan > 0} onClick={() => bitir.current()}
            className="dugme-cam h-10 text-[14px] disabled:opacity-80">
            {kalan > 0 ? `${kalan} sn sonra geç` : paylasim ? "Geç ›" : "Reklamı geç ›"}
          </button>
        )}
      </div>
    </div>
  );
}
