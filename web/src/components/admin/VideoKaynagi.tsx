"use client";
import { useEffect, useRef, useState } from "react";
import * as tus from "tus-js-client";
import { bunnyDurumSorgula, bunnyYuklemeBaslat } from "@/app/admin/islemler";
import { youtubeId, vimeoId } from "@/lib/kaynak";

type Tur = "bunny" | "youtube" | "vimeo" | "link";
const SEKMELER: { tur: Tur; ad: string }[] = [
  { tur: "bunny", ad: "Yükle" },
  { tur: "youtube", ad: "YouTube" },
  { tur: "vimeo", ad: "Vimeo" },
  { tur: "link", ad: "Bağlantı" },
];

/**
 * Bölüm videosunun kaynağı. "Yükle" sekmesinde dosya tarayıcıdan doğrudan Bunny Stream'e gider
 * (sunucu yalnızca kısa ömürlü bir imza verir), yükleme kesilirse kaldığı yerden devam eder.
 */
export function VideoKaynagi({ tur: ilkTur, kaynak: ilkKaynak, bunnyHazir, baslik, sadeceBunnyVeLink, onSure }: {
  tur?: Tur; kaynak?: string; bunnyHazir: boolean; baslik: string; sadeceBunnyVeLink?: boolean; onSure?: (sn: number) => void;
}) {
  const [tur, setTur] = useState<Tur>(ilkTur ?? (bunnyHazir ? "bunny" : "youtube"));
  const [kaynaklar, setKaynaklar] = useState<Record<Tur, string>>({ bunny: "", youtube: "", vimeo: "", link: "", ...(ilkTur ? { [ilkTur]: ilkKaynak ?? "" } : {}) });
  const [yuzde, setYuzde] = useState<number | null>(null);
  const [durum, setDurum] = useState<string>("");
  const [hata, setHata] = useState("");
  const yukleme = useRef<tus.Upload | null>(null);
  const sekmeler = SEKMELER.filter((s) => !sadeceBunnyVeLink || s.tur === "bunny" || s.tur === "link");
  const kaynak = kaynaklar[tur];
  const ayarla = (v: string) => setKaynaklar((k) => ({ ...k, [tur]: v }));

  // Bunny: işleme durumunu yokla
  useEffect(() => {
    if (tur !== "bunny" || !kaynaklar.bunny || !bunnyHazir || yuzde !== null) return;
    let iptal = false;
    let z: ReturnType<typeof setTimeout>;
    const sor = async () => {
      try {
        const d = await bunnyDurumSorgula(kaynaklar.bunny);
        if (iptal) return;
        if (d.durum === 5) setDurum("Video işlenemedi. Dosyayı yeniden yükleyin.");
        else if (d.hazir) {
          setDurum("Video hazır ✓");
          if (d.sureSn) onSure?.(d.sureSn);
          return;
        } else setDurum(`Bunny videoyu işliyor… %${d.ilerleme}`);
        z = setTimeout(sor, 5000);
      } catch {
        if (!iptal) setDurum("Durum alınamadı.");
      }
    };
    sor();
    return () => { iptal = true; clearTimeout(z); };
  }, [tur, kaynaklar.bunny, bunnyHazir, yuzde, onSure]);

  const dosyaSecildi = async (dosya: File) => {
    setHata("");
    setDurum("");
    try {
      setYuzde(0);
      const imza = await bunnyYuklemeBaslat(baslik || dosya.name);
      ayarla(imza.videoId);
      await new Promise<void>((coz, reddet) => {
        const u = new tus.Upload(dosya, {
          endpoint: imza.uc,
          retryDelays: [0, 3000, 5000, 10000, 20000, 60000],
          chunkSize: 50 * 1024 * 1024,
          headers: {
            AuthorizationSignature: imza.imza,
            AuthorizationExpire: String(imza.bitis),
            VideoId: imza.videoId,
            LibraryId: String(imza.kutuphane),
          },
          metadata: { filetype: dosya.type, title: baslik || dosya.name },
          onError: reddet,
          onProgress: (y, t) => setYuzde(Math.round((y / t) * 100)),
          onSuccess: () => coz(),
        });
        yukleme.current = u;
        u.findPreviousUploads().then((onceki) => {
          if (onceki.length) u.resumeFromPreviousUpload(onceki[0]);
          u.start();
        });
      });
      setYuzde(null);
      setDurum("Yüklendi. Bunny videoyu işliyor…");
    } catch (e) {
      setYuzde(null);
      setHata(`Yükleme başarısız: ${(e as Error).message}`);
    }
  };

  // Bağlantı türünde süreyi tarayıcıda otomatik oku
  const sureOku = (url: string) => {
    if (!url || !/^(https?:)?\/\//.test(url) && !url.startsWith("/")) return;
    const v = document.createElement("video");
    v.preload = "metadata";
    v.src = url;
    v.onloadedmetadata = () => { if (isFinite(v.duration)) onSure?.(Math.round(v.duration)); };
  };

  const gecerli =
    tur === "youtube" ? !kaynak || Boolean(youtubeId(kaynak)) : tur === "vimeo" ? !kaynak || Boolean(vimeoId(kaynak)) : true;

  return (
    <div>
      <input type="hidden" name="kaynakTur" value={tur} />
      <input type="hidden" name="kaynak" value={kaynak} />
      <div className="flex gap-1 rounded-xl bg-black/5 p-1">
        {sekmeler.map((s) => (
          <button key={s.tur} type="button" data-aktif={tur === s.tur} className="a-sekme" onClick={() => setTur(s.tur)} disabled={yuzde !== null}>
            {s.ad}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {tur === "bunny" && (
          !bunnyHazir ? (
            <p className="rounded-xl bg-[#fff8e6] px-4 py-3 text-[14px] text-[#8a5a00]">
              Video yüklemek için Bunny Stream bağlanmalı (BUNNY_KUTUPHANE_ID, BUNNY_API_ANAHTARI, BUNNY_CDN_HOST). Şimdilik YouTube, Vimeo ya da bağlantı kullanabilirsiniz.
            </p>
          ) : (
            <div>
              <label className={`flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-black/10 bg-black/[0.02] px-6 py-8 text-center transition ${yuzde === null ? "cursor-pointer hover:border-[#0071e3]/50" : ""}`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); const d = e.dataTransfer.files[0]; if (d && yuzde === null) dosyaSecildi(d); }}>
                {yuzde === null ? (
                  <>
                    <span className="text-[15px] font-medium">{kaynak ? "Videoyu değiştir" : "Videoyu sürükleyip bırakın ya da seçin"}</span>
                    <span className="text-[13px] text-[#6e6e73]">MP4, MOV, WEBM · büyük dosyalar desteklenir</span>
                    <input type="file" accept="video/*" className="sr-only" onChange={(e) => { const d = e.target.files?.[0]; if (d) dosyaSecildi(d); }} />
                  </>
                ) : (
                  <div className="w-full max-w-sm">
                    <p className="text-[15px] font-medium">Yükleniyor… %{yuzde}</p>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/10">
                      <div className="h-full rounded-full bg-[#0071e3] transition-[width]" style={{ width: `${yuzde}%` }} />
                    </div>
                    <p className="mt-2 text-[12px] text-[#6e6e73]">Sayfayı kapatmayın. Bağlantı koparsa yükleme kaldığı yerden devam eder.</p>
                  </div>
                )}
              </label>
              {kaynak && <p className="mt-2 text-[13px] text-[#6e6e73]">Video kimliği: <code className="text-[12px]">{kaynak}</code></p>}
              {durum && <p className="mt-1 text-[14px] font-medium">{durum}</p>}
            </div>
          )
        )}
        {tur === "youtube" && (
          <input className="a-girdi" placeholder="https://www.youtube.com/watch?v=… ya da youtu.be/…" value={kaynak} onChange={(e) => ayarla(e.target.value)} />
        )}
        {tur === "vimeo" && (
          <input className="a-girdi" placeholder="https://vimeo.com/123456789" value={kaynak} onChange={(e) => ayarla(e.target.value)} />
        )}
        {tur === "link" && (
          <>
            <input className="a-girdi" placeholder="https://…/video.mp4 ya da …/playlist.m3u8" value={kaynak}
              onChange={(e) => ayarla(e.target.value)} onBlur={(e) => sureOku(e.target.value)} />
            <p className="mt-1.5 text-[12px] text-[#6e6e73]">Doğrudan MP4 ya da HLS (.m3u8) adresi. Başka bir video sağlayıcısının yayın adresi de olabilir.</p>
          </>
        )}
        {!gecerli && <p className="mt-2 text-[14px] text-[#d70015]">Bu bağlantı tanınmadı.</p>}
        {hata && <p className="mt-2 text-[14px] text-[#d70015]">{hata}</p>}
      </div>
    </div>
  );
}
