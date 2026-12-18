"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { izlemeOturumu } from "@/lib/izci";
import type { OynatmaBolumu, OynatmaReklami, ReklamAyari } from "@/lib/veri";
import { ilerlemeKaydet, ilerlemeleriOku } from "@/lib/yerel";
import { Ikon } from "../Ikon";
import { ListeDugmesi } from "../ListeDugmesi";
import { videoBagla } from "./videoBagla";
import { ReklamKatmani } from "./ReklamKatmani";
import { gorsel } from "@/lib/gorsel";
import { mesajlar, paylas as paylasimYap } from "@/lib/paylasim";
import { PaylasimKarti } from "../paylasim/PaylasimKarti";

type Props = {
  yapim: { slug: string; ad: string; yon: "dikey" | "yatay"; afisUrl: string | null };
  bolumler: OynatmaBolumu[];
  baslangic: number;
  reklam: { ayar: ReklamAyari; liste: OynatmaReklami[] };
};

const zaman = (s: number) => {
  if (!isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const sn = Math.floor(s % 60);
  return `${m}:${sn.toString().padStart(2, "0")}`;
};

/** Reklam gösterilecek mi? Her N bölüm başlangıcında bir. */
function reklamSec(ayar: ReklamAyari, liste: OynatmaReklami[]): OynatmaReklami | null {
  if (!ayar.aktif || !liste.length) return null;
  const sayac = Number(localStorage.getItem("pd_reklam_sayac") ?? "0") + 1;
  localStorage.setItem("pd_reklam_sayac", String(sayac));
  if (sayac % Math.max(1, ayar.siklik) !== 0) return null;
  const toplam = liste.reduce((a, r) => a + Math.max(1, r.agirlik), 0);
  let x = Math.random() * toplam;
  for (const r of liste) {
    x -= Math.max(1, r.agirlik);
    if (x <= 0) return r;
  }
  return liste[0];
}

export function Oynatici({ yapim, bolumler, baslangic, reklam }: Props) {
  const dikey = yapim.yon === "dikey";
  const [idx, setIdx] = useState(baslangic);
  const [gecis, setGecis] = useState<"asagi" | "yukari" | null>(null);
  const [aktifReklam, setAktifReklam] = useState<OynatmaReklami | null | undefined>(undefined);
  const [oynuyor, setOynuyor] = useState(false);
  const [t, setT] = useState(0);
  const [d, setD] = useState(0);
  const [sessiz, setSessiz] = useState(false);
  const [sesUyarisi, setSesUyarisi] = useState(false);
  const [kontroller, setKontroller] = useState(true);
  const [cekmece, setCekmece] = useState(false);
  const [bitti, setBitti] = useState(false);
  const [geriSayim, setGeriSayim] = useState<number | null>(null);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [dalga, setDalga] = useState<{ yon: -1 | 1; n: number } | null>(null);
  const [ipucu, setIpucu] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const kokRef = useRef<HTMLDivElement>(null);
  const gizleZamanlayici = useRef<ReturnType<typeof setTimeout>>(undefined);
  const sonKayit = useRef(0);
  const sayildi = useRef(false);
  const izleme = useRef<ReturnType<typeof izlemeOturumu> | null>(null);
  // Paylaşılan linkteki ?t= (bu saniyeden aç); yalnızca ilk açılan bölüm için
  const baslangicT = useRef<{ id: number; t: number } | null | undefined>(undefined);

  const b = bolumler[idx];
  const sonraki = bolumler[idx + 1];
  const onceki = bolumler[idx - 1];

  // Bölüm değişince: adres çubuğu, reklam kararı, durum sıfırlama
  useEffect(() => {
    if (baslangicT.current === undefined) {
      const t = Number(new URLSearchParams(location.search).get("t"));
      baslangicT.current = t > 0 && isFinite(t) ? { id: b.id, t } : null;
    }
    // İlk açılışta adres aynıysa dokunma: ?p= paylaşım etiketi istatistiğe ulaşsın
    const adres = `/izle/${yapim.slug}/${b.id}`;
    if (location.pathname !== adres) window.history.replaceState(null, "", adres);
    document.title = `${b.no}. Bölüm · ${yapim.ad}`;
    setBitti(false);
    setGeriSayim(null);
    setT(0);
    setD(b.sureSn || 0);
    setYukleniyor(true);
    sayildi.current = false;
    setAktifReklam(reklamSec(reklam.ayar, reklam.liste));
  }, [idx, b.id, b.no, b.sureSn, yapim.slug, yapim.ad, reklam]);

  // İstatistik: her bölüm için ayrı izleme oturumu; bölüm değişince ya da çıkınca kapatılır
  useEffect(() => {
    const o = izlemeOturumu(b.id);
    izleme.current = o;
    return () => {
      o.bitir();
      if (izleme.current === o) izleme.current = null;
    };
  }, [b.id]);

  const kaydet = useCallback(
    (sn: number, toplam: number, zorla = false) => {
      const simdi = Date.now();
      if (!zorla && simdi - sonKayit.current < 4000) return;
      sonKayit.current = simdi;
      if (toplam > 0) ilerlemeKaydet({ yapim: yapim.slug, bolumId: b.id, t: sn, d: toplam, ts: simdi });
    },
    [yapim.slug, b.id],
  );

  const ilerlemeGeldi = useCallback(
    (sn: number, toplam: number) => {
      setT(sn);
      if (toplam) setD(toplam);
      kaydet(sn, toplam);
      izleme.current?.ilerle(sn, toplam);
      if (!sayildi.current && sn > 10) {
        sayildi.current = true;
        fetch("/api/izlenme", { method: "POST", body: JSON.stringify({ id: b.id }), keepalive: true }).catch(() => {});
      }
    },
    [kaydet, b.id],
  );

  const bolumeGit = useCallback(
    (yeni: number) => {
      if (yeni < 0 || yeni >= bolumler.length || yeni === idx) return;
      const v = videoRef.current;
      if (v && v.currentTime) kaydet(v.currentTime, v.duration, true);
      setGecis(yeni > idx ? "asagi" : "yukari");
      setIdx(yeni);
      setCekmece(false);
    },
    [bolumler.length, idx, kaydet],
  );

  // <video> kaynağı (reklam bittikten sonra)
  useEffect(() => {
    const v = videoRef.current;
    if (aktifReklam !== null || b.kaynak.tip !== "video" || !v) return;
    let temizle: (() => void) | undefined;
    let iptal = false;
    videoBagla(v, b.kaynak.url, b.kaynak.hls).then((f) => {
      if (iptal) return f();
      temizle = f;
      const kayit = ilerlemeleriOku()[b.id];
      const devam = () => {
        const bt = baslangicT.current;
        if (bt && bt.id === b.id) {
          baslangicT.current = null;
          if (!v.duration || bt.t < v.duration - 1) { v.currentTime = bt.t; return; }
        }
        if (kayit && kayit.d && kayit.t / kayit.d < 0.95 && kayit.t > 3) v.currentTime = kayit.t;
      };
      v.addEventListener("loadedmetadata", devam, { once: true });
      v.play().catch(() => {
        v.muted = true;
        setSessiz(true);
        setSesUyarisi(true);
        v.play().catch(() => {});
      });
    });
    return () => {
      iptal = true;
      temizle?.();
    };
  }, [aktifReklam, b.id, b.kaynak]);

  // YouTube / Vimeo iframe olayları (bitiş ve ilerleme)
  useEffect(() => {
    if (aktifReklam !== null || (b.kaynak.tip !== "youtube" && b.kaynak.tip !== "vimeo")) return;
    const tip = b.kaynak.tip;
    const mesaj = (e: MessageEvent) => {
      if (e.source !== iframeRef.current?.contentWindow) return;
      let veri: Record<string, unknown>;
      try {
        veri = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
      } catch {
        return;
      }
      if (tip === "youtube" && veri.event === "infoDelivery") {
        const info = veri.info as { playerState?: number; currentTime?: number; duration?: number };
        if (info.currentTime !== undefined) ilerlemeGeldi(info.currentTime, info.duration ?? d);
        if (info.playerState === 1) setOynuyor(true);
        if (info.playerState === 2) setOynuyor(false);
        if (info.playerState === 0) setBitti(true);
      }
      if (tip === "vimeo") {
        if (veri.event === "ended") setBitti(true);
        if (veri.event === "playProgress" || veri.event === "timeupdate") {
          const dd = veri.data as { seconds: number; duration: number };
          ilerlemeGeldi(dd.seconds, dd.duration);
        }
      }
    };
    window.addEventListener("message", mesaj);
    return () => window.removeEventListener("message", mesaj);
  }, [aktifReklam, b.kaynak, ilerlemeGeldi, d]);

  const iframeYuklendi = () => {
    const w = iframeRef.current?.contentWindow;
    if (!w) return;
    setYukleniyor(false);
    if (b.kaynak.tip === "youtube") w.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*");
    if (b.kaynak.tip === "vimeo") {
      w.postMessage({ method: "addEventListener", value: "ended" }, "*");
      w.postMessage({ method: "addEventListener", value: "playProgress" }, "*");
    }
  };

  // Bitince sonraki bölüme geri sayım
  useEffect(() => {
    if (!bitti) return;
    kaydet(d, d, true);
    if (sonraki) setGeriSayim(8);
  }, [bitti, sonraki, d, kaydet]);
  useEffect(() => {
    if (geriSayim === null) return;
    if (geriSayim <= 0) {
      bolumeGit(idx + 1);
      return;
    }
    const z = setTimeout(() => setGeriSayim((g) => (g === null ? null : g - 1)), 1000);
    return () => clearTimeout(z);
  }, [geriSayim, bolumeGit, idx]);

  // Kontrolleri göster / bir süre sonra gizle
  const kontrolGoster = useCallback(() => {
    setKontroller(true);
    clearTimeout(gizleZamanlayici.current);
    gizleZamanlayici.current = setTimeout(() => {
      if (!videoRef.current?.paused) setKontroller(false);
    }, 3000);
  }, []);
  useEffect(() => {
    kontrolGoster();
    return () => clearTimeout(gizleZamanlayici.current);
  }, [kontrolGoster, idx]);

  const oynatDuraklat = useCallback(() => {
    const v = videoRef.current;
    if (!v || b.kaynak.tip !== "video") return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
    kontrolGoster();
  }, [b.kaynak.tip, kontrolGoster]);

  const sesDegistir = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setSessiz(v.muted);
    setSesUyarisi(false);
  }, []);

  const ileriGeri = useCallback((sn: number) => {
    const v = videoRef.current;
    if (v) v.currentTime = Math.max(0, Math.min(v.duration || 0, v.currentTime + sn));
  }, []);

  // Tek dokunuş: oynat/duraklat. Çift dokunuş: sol yarı 10 sn geri, sağ yarı 10 sn ileri.
  const sonDokunus = useRef<{ zaman: number; z?: ReturnType<typeof setTimeout> }>({ zaman: 0 });
  const videoDokun = (e: React.MouseEvent<HTMLVideoElement>) => {
    const simdi = Date.now();
    const r = e.currentTarget.getBoundingClientRect();
    const yon: -1 | 1 = e.clientX - r.left < r.width / 2 ? -1 : 1;
    if (simdi - sonDokunus.current.zaman < 280) {
      clearTimeout(sonDokunus.current.z);
      sonDokunus.current.zaman = 0;
      ileriGeri(yon * 10);
      setDalga({ yon, n: simdi });
      return;
    }
    sonDokunus.current.zaman = simdi;
    sonDokunus.current.z = setTimeout(oynatDuraklat, 280);
  };
  useEffect(() => {
    if (!dalga) return;
    const z = setTimeout(() => setDalga(null), 650);
    return () => clearTimeout(z);
  }, [dalga]);

  // İlk kez izleyene "yukarı kaydır" ipucu
  useEffect(() => {
    if (!dikey || bolumler.length < 2 || localStorage.getItem("pd_kaydir_ipucu")) return;
    if (!window.matchMedia("(pointer: coarse)").matches) return;
    const a = setTimeout(() => setIpucu(true), 1500);
    const k = setTimeout(() => setIpucu(false), 6500);
    return () => { clearTimeout(a); clearTimeout(k); };
  }, [dikey, bolumler.length]);
  useEffect(() => {
    if (idx !== baslangic) { setIpucu(false); localStorage.setItem("pd_kaydir_ipucu", "1"); }
  }, [idx, baslangic]);

  const tamEkran = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else kokRef.current?.requestFullscreen?.().catch(() => {});
  };

  const film = bolumler.length === 1;
  // Oynatıcıdaki paylaş düğmesi: bölümün ortasındaysan o sahneden açılan link
  const paylas = () => {
    const sahne = t > 8 && d > 0 && t < d - 8;
    paylasimYap({
      yol: `/izle/${yapim.slug}/${b.id}`,
      mesaj: sahne ? mesajlar.sahne(yapim.ad, b.no, zaman(t)) : film ? mesajlar.film(yapim.ad) : mesajlar.bolum(yapim.ad, b.no),
      yer: "oyn", yapim: yapim.slug, bolumId: b.id, t: sahne ? t - 2 : undefined,
    }, "ps");
  };
  // Bölüm sonu kartı: arkadaş baştan başlasın diye ilk bölümün linki
  const sonPaylasim = () => ({
    yol: `/izle/${yapim.slug}/${bolumler[0].id}`,
    mesaj: film ? mesajlar.film(yapim.ad) : sonraki ? mesajlar.bolumSonu(yapim.ad, b.no) : mesajlar.diziBitti(yapim.ad),
    yer: "son" as const, yapim: yapim.slug, bolumId: b.id,
  });

  // Klavye
  useEffect(() => {
    const tus = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === "INPUT" && e.key !== " ") return;
      if (e.key === " " || e.key === "k") { e.preventDefault(); oynatDuraklat(); }
      else if (e.key === "ArrowDown" || e.key === "n") { e.preventDefault(); bolumeGit(idx + 1); }
      else if (e.key === "ArrowUp" || e.key === "p") { e.preventDefault(); bolumeGit(idx - 1); }
      else if (e.key === "ArrowRight") ileriGeri(5);
      else if (e.key === "ArrowLeft") ileriGeri(-5);
      else if (e.key === "m") sesDegistir();
      else if (e.key === "f") tamEkran();
      else if (e.key === "Escape") setCekmece(false);
      kontrolGoster();
    };
    window.addEventListener("keydown", tus);
    return () => window.removeEventListener("keydown", tus);
  }, [oynatDuraklat, bolumeGit, idx, ileriGeri, sesDegistir, kontrolGoster]);

  // Dikey: kaydırma ve tekerlek ile bölüm geçişi
  const dokunma = useRef<{ y: number; x: number; zaman: number } | null>(null);
  const tekerlekKilit = useRef(0);
  const dokunmaBasla = (e: React.TouchEvent) => {
    const tt = e.touches[0];
    dokunma.current = { y: tt.clientY, x: tt.clientX, zaman: Date.now() };
  };
  const dokunmaBit = (e: React.TouchEvent) => {
    const bas = dokunma.current;
    dokunma.current = null;
    if (!bas || !dikey || cekmece) return;
    const tt = e.changedTouches[0];
    const dy = tt.clientY - bas.y;
    const dx = tt.clientX - bas.x;
    if (Math.abs(dy) > 70 && Math.abs(dy) > Math.abs(dx) * 1.5 && Date.now() - bas.zaman < 800) {
      bolumeGit(idx + (dy < 0 ? 1 : -1));
    }
  };
  const tekerlek = (e: React.WheelEvent) => {
    if (!dikey || cekmece || Math.abs(e.deltaY) < 30) return;
    const simdi = Date.now();
    if (simdi - tekerlekKilit.current < 900) return;
    tekerlekKilit.current = simdi;
    bolumeGit(idx + (e.deltaY > 0 ? 1 : -1));
  };

  const dolu = d ? (t / d) * 100 : 0;
  // Bölüm sonu ekranında alttaki/yandaki kontroller gizlenir, kart tek başına kalsın
  const gorunur = !bitti && (kontroller || !oynuyor || cekmece);

  const medya =
    aktifReklam ? (
      <ReklamKatmani reklam={aktifReklam} dikey={dikey} onBitti={() => setAktifReklam(null)} />
    ) : aktifReklam === undefined ? null : b.kaynak.tip === "video" ? (
      <video
        ref={videoRef}
        key={b.id}
        className="absolute inset-0 size-full object-contain bg-black"
        playsInline
        preload="auto"
        poster={b.kapakUrl ?? undefined}
        onClick={videoDokun}
        onPlay={() => { setOynuyor(true); kontrolGoster(); }}
        onPause={(e) => { setOynuyor(false); setKontroller(true); kaydet(e.currentTarget.currentTime, e.currentTarget.duration, true); }}
        onTimeUpdate={(e) => ilerlemeGeldi(e.currentTarget.currentTime, e.currentTarget.duration)}
        onLoadedMetadata={(e) => setD(e.currentTarget.duration)}
        onWaiting={() => setYukleniyor(true)}
        onPlaying={() => setYukleniyor(false)}
        onCanPlay={() => setYukleniyor(false)}
        onEnded={() => setBitti(true)}
      />
    ) : b.kaynak.tip === "youtube" ? (
      <iframe
        ref={iframeRef}
        key={b.id}
        onLoad={iframeYuklendi}
        className="absolute inset-0 size-full"
        src={`https://www.youtube-nocookie.com/embed/${b.kaynak.id}?autoplay=1&playsinline=1&enablejsapi=1&rel=0&modestbranding=1&origin=${typeof window !== "undefined" ? encodeURIComponent(window.location.origin) : ""}`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        title={b.ad}
      />
    ) : b.kaynak.tip === "vimeo" ? (
      <iframe
        ref={iframeRef}
        key={b.id}
        onLoad={iframeYuklendi}
        className="absolute inset-0 size-full"
        src={`https://player.vimeo.com/video/${b.kaynak.id}?autoplay=1&playsinline=1&title=0&byline=0&portrait=0`}
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
        title={b.ad}
      />
    ) : (
      <div className="absolute inset-0 grid place-items-center p-8 text-center text-soluk">Bu bölümün videosu henüz hazır değil.</div>
    );

  const yerelVideo = b.kaynak.tip === "video" && !aktifReklam;

  const ilerlemeCubugu = yerelVideo && (
    <div className="flex items-center gap-3 text-[12px] font-medium tabular-nums text-white/80">
      <span>{zaman(t)}</span>
      <input
        type="range"
        className="cubuk"
        min={0}
        max={d || 0}
        step={0.1}
        value={t}
        style={{ ["--dolu" as string]: `${dolu}%` }}
        onChange={(e) => {
          const v = videoRef.current;
          if (v) v.currentTime = Number(e.target.value);
          setT(Number(e.target.value));
          kontrolGoster();
        }}
        aria-label="İlerleme"
      />
      <span>{zaman(d)}</span>
    </div>
  );

  const ustCubuk = (
    <div className={`absolute inset-x-0 top-0 z-20 flex items-center gap-3 bg-gradient-to-b from-black/70 to-transparent px-4 pb-10 pt-[max(1rem,env(safe-area-inset-top))] transition-opacity duration-300 ${gorunur ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
      <Link href={`/dizi/${yapim.slug}`} aria-label="Kapat" className="grid size-10 place-items-center rounded-full cam-acik text-[20px] hover:bg-white/25">
        <Ikon ad="geri" />
      </Link>
      <div className="min-w-0">
        <p className="truncate text-[15px] font-semibold">{yapim.ad}</p>
        <p className="truncate text-[13px] text-white/70">{b.no}. Bölüm · {b.ad}</p>
      </div>
    </div>
  );

  const bitisKatmani = bitti && (
    <div className="absolute inset-0 z-30 grid place-items-center overflow-y-auto bg-black/85 p-6 anim-belir">
      {sonraki ? (
        <div className="w-full max-w-[320px] text-center">
          <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-soluk">Sıradaki bölüm</p>
          {sonraki.kapakUrl && (
            <img src={gorsel(sonraki.kapakUrl, 384)} alt="" className={`mx-auto mt-4 rounded-2xl object-cover golge ${dikey ? "h-44 aspect-[9/16]" : "w-full aspect-video"}`} />
          )}
          <p className="mt-4 text-[20px] font-bold">{sonraki.no}. Bölüm · {sonraki.ad}</p>
          <div className="mt-5 flex justify-center gap-3">
            <button onClick={() => bolumeGit(idx + 1)} className="dugme-ana pl-2">
              <span className="relative grid size-9 place-items-center">
                {geriSayim !== null && (
                  <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
                    <circle cx="18" cy="18" r="16" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="3" />
                    <circle cx="18" cy="18" r="16" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round"
                      strokeDasharray="100.5" style={{ strokeDashoffset: 100.5 * (geriSayim / 8), transition: "stroke-dashoffset 1s linear" }} />
                  </svg>
                )}
                <Ikon ad="oynat" className="text-[14px] translate-x-[1px]" />
              </span>
              {geriSayim !== null ? `${geriSayim} sn içinde` : "İzle"}
            </button>
            {geriSayim !== null && <button onClick={() => setGeriSayim(null)} className="dugme-cam">İptal</button>}
          </div>
          <PaylasimKarti baslik="Bu bölümü kime izletmek istersin? 👀" paylasim={sonPaylasim} tiklandi={() => setGeriSayim(null)} />
        </div>
      ) : (
        <div className="text-center">
          <p className="text-[48px]">🎉</p>
          <p className="baslik-orta mt-2 text-[30px]">{film ? "Film bitti" : "Dizinin sonuna geldin"}</p>
          <p className="mt-2 text-soluk">{film ? "Beğendiysen arkadaşlarına da izlet." : "Yeni bölümler için listene ekle."}</p>
          <div className="mt-6 flex justify-center gap-3">
            <button onClick={() => bolumeGit(0)} className="dugme-beyaz">Baştan izle</button>
            <Link href="/" className="dugme-cam">Ana sayfa</Link>
          </div>
          <PaylasimKarti baslik={film ? "Bu filmi kime izletmek istersin? 🍿" : "Bu diziyi kime izletmek istersin? 🍿"} paylasim={sonPaylasim} />
        </div>
      )}
    </div>
  );

  const yukleniyorGostergesi = yukleniyor && !aktifReklam && b.kaynak.tip === "video" && !bitti && (
    <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
      <div className="size-10 animate-spin rounded-full border-[3px] border-white/20 border-t-white" />
    </div>
  );

  const sesUyari = sesUyarisi && !bitti && (
    <button onClick={sesDegistir} className="absolute left-1/2 top-20 z-30 -translate-x-1/2 dugme-beyaz h-10 text-[14px] anim-belir">
      <Ikon ad="sessiz" /> Sesi aç
    </button>
  );

  const dokunusKatmani = (
    <>
      {dalga && (
        <div key={dalga.n} className={`pointer-events-none absolute inset-y-0 z-10 flex w-1/2 items-center justify-center overflow-hidden ${dalga.yon < 0 ? "left-0 rounded-r-[50%]" : "right-0 rounded-l-[50%]"}`}>
          <span className="absolute size-40 rounded-full bg-white/25 [animation:dalga_0.65s_ease-out_forwards]" />
          <span className="relative flex flex-col items-center gap-1 text-[13px] font-bold anim-belir">
            <Ikon ad={dalga.yon < 0 ? "geri10" : "ileri10"} className="text-[30px]" />10 sn
          </span>
        </div>
      )}
      {ipucu && (
        <button onClick={() => { setIpucu(false); localStorage.setItem("pd_kaydir_ipucu", "1"); }}
          className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-6 bg-black/55 anim-belir">
          <span className="relative h-36 w-16">
            <span className="absolute left-1/2 top-1/2 -ml-7 grid size-14 place-items-center rounded-full bg-white/30 ring-2 ring-white backdrop-blur-sm [animation:parmak-kaydir_1.8s_ease-in-out_infinite]">
              <span className="size-5 rounded-full bg-white" />
            </span>
          </span>
          <span className="text-center">
            <span className="block text-[20px] font-bold">Yukarı kaydır</span>
            <span className="mt-1 block text-[14px] text-white/70">Sıradaki bölüm hemen başlar</span>
          </span>
        </button>
      )}
    </>
  );

  const bolumCekmecesi = (
    <>
      <div onClick={() => setCekmece(false)}
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 ${cekmece ? "opacity-100" : "opacity-0 pointer-events-none"}`} />
      <aside
        className={`fixed z-50 cam border-cizgi transition-transform duration-500 ease-[var(--ease-apple)]
          inset-x-0 bottom-0 max-h-[75dvh] rounded-t-[28px] border-t
          md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[400px] md:rounded-none md:border-l md:border-t-0
          ${cekmece ? "translate-y-0 md:translate-x-0" : "translate-y-full md:translate-y-0 md:translate-x-full"}`}
        aria-hidden={!cekmece}
      >
        <div className="flex items-center justify-between px-5 pb-3 pt-4">
          <div>
            <p className="text-[19px] font-bold tracking-[-0.02em]">Bölümler</p>
            <p className="text-[13px] text-soluk">{yapim.ad} · {bolumler.length} bölüm</p>
          </div>
          <button onClick={() => setCekmece(false)} aria-label="Kapat" className="grid size-9 place-items-center rounded-full bg-white/10 text-[18px]"><Ikon ad="kapat" /></button>
        </div>
        <ul className="max-h-[calc(75dvh-80px)] overflow-y-auto px-3 pb-[max(1rem,env(safe-area-inset-bottom))] md:max-h-[calc(100dvh-80px)]">
          {bolumler.map((x, i) => (
            <li key={x.id}>
              <button onClick={() => bolumeGit(i)}
                className={`flex w-full items-center gap-3 rounded-2xl p-2 text-left transition ${i === idx ? "bg-white/15" : "hover:bg-white/10"}`}>
                <div className={`relative shrink-0 overflow-hidden rounded-xl bg-yuzey-2 ${dikey ? "h-20 aspect-[9/16]" : "h-16 aspect-video"}`}>
                  {x.kapakUrl && <img src={gorsel(x.kapakUrl, 256)} alt="" className="size-full object-cover" loading="lazy" />}
                  {i === idx && <div className="absolute inset-0 grid place-items-center bg-black/40"><Ikon ad="oynat" className="text-[16px]" /></div>}
                </div>
                <div className="min-w-0">
                  <p className="text-[12px] font-medium uppercase tracking-wide text-soluk-2">{x.no}. Bölüm{x.sureSn ? ` · ${zaman(x.sureSn)}` : ""}</p>
                  <p className="truncate text-[15px] font-semibold">{x.ad}</p>
                  <p className="line-clamp-2 text-[13px] text-soluk">{x.ozet}</p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </>
  );

  const yanDugme = (ikon: string, etiket: string, f: () => void, gizle?: boolean) =>
    gizle ? null : (
      <button onClick={f} className="flex flex-col items-center gap-1 text-[11px] font-semibold text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.8)]">
        <span className="grid size-12 place-items-center rounded-full bg-black/35 backdrop-blur-xl ring-1 ring-white/15 text-[20px] transition hover:bg-black/50 active:scale-95"><Ikon ad={ikon} /></span>
        {etiket}
      </button>
    );

  if (dikey) {
    return (
      <div ref={kokRef} data-tema="koyu" className="fixed inset-0 overflow-hidden bg-black select-none" onMouseMove={kontrolGoster}
        onTouchStart={dokunmaBasla} onTouchEnd={dokunmaBit} onWheel={tekerlek}>
        {/* Masaüstünde arka plan: bulanık kapak */}
        {b.kapakUrl && (
          <img src={gorsel(b.kapakUrl, 828)} alt="" className="absolute inset-0 size-full scale-110 object-cover opacity-40 blur-3xl" />
        )}
        <div className="absolute inset-0 bg-black/40" />

        <div className="relative mx-auto flex h-full items-center justify-center md:gap-6">
          <div key={b.id}
            className={`relative h-full w-full overflow-hidden bg-black md:h-[calc(100dvh-2rem)] md:w-auto md:aspect-[9/16] md:rounded-[28px] md:golge ${gecis === "asagi" ? "anim-asagidan" : gecis === "yukari" ? "anim-yukaridan" : ""}`}>
            {medya}
            {yukleniyorGostergesi}
            {ustCubuk}
            {sesUyari}
            {dokunusKatmani}

            {yerelVideo && !oynuyor && !bitti && !yukleniyor && (
              <button onClick={oynatDuraklat} aria-label="Oynat" className="absolute left-1/2 top-1/2 z-10 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full cam-acik text-[30px] anim-belir">
                <Ikon ad="oynat" className="translate-x-[2px]" />
              </button>
            )}

            {/* Telefonda sağ eylem sütunu */}
            <div className={`absolute bottom-28 right-3 z-20 flex flex-col items-center gap-4 transition-opacity duration-300 md:hidden ${gorunur && !aktifReklam ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
              <div className="flex flex-col items-center gap-1 text-[11px] font-semibold [text-shadow:0_1px_3px_rgba(0,0,0,0.8)]">
                <ListeDugmesi slug={yapim.slug} yuvarlak koyu />
                Listem
              </div>
              {yanDugme("liste", "Bölümler", () => setCekmece(true))}
              {yanDugme("paylas", "Paylaş", paylas)}
              {yanDugme(sessiz ? "sessiz" : "ses", "Ses", sesDegistir, !yerelVideo)}
            </div>

            <div className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-4 pt-16 pb-[max(1rem,env(safe-area-inset-bottom))] transition-opacity duration-300 ${gorunur && !aktifReklam ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
              <p className="pr-16 text-[13px] font-semibold uppercase tracking-wide text-vurgu-acik md:pr-0">{b.no}. Bölüm</p>
              <p className="pr-16 text-[18px] font-bold leading-tight md:pr-0">{b.ad}</p>
              <p className="mt-1 line-clamp-2 pr-16 text-[13px] text-white/75 md:pr-0">{b.ozet}</p>
              <div className="mt-2">{ilerlemeCubugu}</div>
            </div>
            {bitisKatmani}
          </div>

          {/* Masaüstünde sağ panel */}
          <div className="hidden md:flex flex-col items-center gap-4">
            <button onClick={() => bolumeGit(idx - 1)} disabled={!onceki} aria-label="Önceki bölüm"
              className="grid size-12 place-items-center rounded-full cam-acik text-[20px] transition hover:bg-white/25 disabled:opacity-30"><Ikon ad="yukari" /></button>
            <button onClick={() => bolumeGit(idx + 1)} disabled={!sonraki} aria-label="Sonraki bölüm"
              className="grid size-12 place-items-center rounded-full cam-acik text-[20px] transition hover:bg-white/25 disabled:opacity-30"><Ikon ad="asagi" /></button>
            <div className="my-2 h-px w-8 bg-white/20" />
            <div className="flex flex-col items-center gap-1 text-[11px] font-medium">
              <ListeDugmesi slug={yapim.slug} yuvarlak />
              Listem
            </div>
            {yanDugme("liste", "Bölümler", () => setCekmece(true))}
            {yanDugme("paylas", "Paylaş", paylas)}
            {yanDugme(sessiz ? "sessiz" : "ses", "Ses", sesDegistir, !yerelVideo)}
            {yanDugme("tamekran", "Tam ekran", tamEkran)}
          </div>
        </div>
        {bolumCekmecesi}
      </div>
    );
  }

  // Yatay oynatıcı
  return (
    <div ref={kokRef} data-tema="koyu" className={`fixed inset-0 bg-black ${gorunur ? "" : "cursor-none"}`} onMouseMove={kontrolGoster}>
      <div key={b.id} className="absolute inset-0 anim-belir">{medya}</div>
      {yukleniyorGostergesi}
      {ustCubuk}
      {sesUyari}
      {dokunusKatmani}
      {yerelVideo && (
        <div className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/85 to-transparent px-[var(--kenar)] pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-20 transition-opacity duration-300 ${gorunur ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
          {ilerlemeCubugu}
          <div className="mt-2 flex items-center gap-2 text-[22px]">
            <button onClick={oynatDuraklat} aria-label={oynuyor ? "Duraklat" : "Oynat"} className="grid size-11 place-items-center rounded-full hover:bg-white/10"><Ikon ad={oynuyor ? "duraklat" : "oynat"} /></button>
            <button onClick={() => ileriGeri(-10)} aria-label="10 sn geri" className="grid size-11 place-items-center rounded-full hover:bg-white/10"><Ikon ad="geri10" /></button>
            <button onClick={() => ileriGeri(10)} aria-label="10 sn ileri" className="grid size-11 place-items-center rounded-full hover:bg-white/10"><Ikon ad="ileri10" /></button>
            <button onClick={sesDegistir} aria-label="Ses" className="grid size-11 place-items-center rounded-full hover:bg-white/10"><Ikon ad={sessiz ? "sessiz" : "ses"} /></button>
            <div className="ml-auto flex items-center gap-2">
              {sonraki && (
                <button onClick={() => bolumeGit(idx + 1)} className="dugme-cam h-10 px-4 text-[14px]"><Ikon ad="sonraki" /> Sonraki bölüm</button>
              )}
              {bolumler.length > 1 && (
                <button onClick={() => setCekmece(true)} aria-label="Bölümler" className="grid size-11 place-items-center rounded-full hover:bg-white/10"><Ikon ad="liste" /></button>
              )}
              <button onClick={tamEkran} aria-label="Tam ekran" className="grid size-11 place-items-center rounded-full hover:bg-white/10"><Ikon ad="tamekran" /></button>
            </div>
          </div>
        </div>
      )}
      {bitisKatmani}
      {bolumCekmecesi}
    </div>
  );
}
