"use client";
import { useEffect, useId, useRef, useState } from "react";
import { REKLAM_BIRIMLERI, SAYFA_REKLAMI_ACIK, type ReklamBirimi } from "@/lib/reklamAglari";
import { useCerezIzni } from "@/components/yasal/CerezBildirimi";
import { useTema } from "@/components/ui/TemaDugmesi";

/**
 * Reklam ağı kodunu yalıtılmış bir çerçevede (sandbox) çalıştırır:
 *  - reklam kodu sitenin sayfasına ve depolamasına dokunamaz, sekmeyi başka siteye yönlendiremez
 *  - ekrana yaklaşınca yüklenir; 10 saniyede dolmazsa alan kendiliğinden kapanır
 *  - yalnızca çerezlere "Kabul et" diyen ziyaretçilere gösterilir
 */
export function SayfaReklami({ birim, className = "" }: { birim: ReklamBirimi; className?: string }) {
  const izin = useCerezIzni();
  const tema = useTema();
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const kutu = useRef<HTMLDivElement>(null);
  const [gorundu, setGorundu] = useState(false);
  const [bos, setBos] = useState(false);
  const b = REKLAM_BIRIMLERI[birim];
  const [yukseklik, setYukseklik] = useState(b.yukseklik);
  const goster = SAYFA_REKLAMI_ACIK && izin === "hepsi" && !bos;

  useEffect(() => {
    const el = kutu.current;
    if (!el || gorundu || !goster) return;
    const g = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setGorundu(true); g.disconnect(); }
    }, { rootMargin: "400px" });
    g.observe(el);
    return () => g.disconnect();
  }, [gorundu, goster]);

  useEffect(() => {
    let dolu = false;
    const f = (e: MessageEvent) => {
      const d = e.data as { pdReklam?: string; h?: number; dolu?: boolean };
      if (!d || d.pdReklam !== id) return;
      if (typeof d.h === "number" && b.genislik === null && d.h > 20) setYukseklik(Math.min(d.h, 900));
      if (d.dolu === true) dolu = true;
      if (d.dolu === false && !dolu) setBos(true);
    };
    window.addEventListener("message", f);
    return () => window.removeEventListener("message", f);
  }, [id, b.genislik]);

  if (!goster) return null;

  const koyu = tema === "koyu";
  const belge = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;padding:0;background:transparent;overflow:hidden;color-scheme:${koyu ? "dark" : "light"};color:${koyu ? "#f6f3fa" : "#17131d"};font-family:system-ui,sans-serif}body{display:flex;justify-content:center}</style></head><body>${b.kod}
<script>(function(){var K=${JSON.stringify(id)};function y(){parent.postMessage({pdReklam:K,h:document.documentElement.scrollHeight},"*")}
try{new ResizeObserver(y).observe(document.body)}catch(e){}setInterval(y,2000);
function dolu(){var n=document.querySelectorAll("iframe,img,a,ins");for(var i=0;i<n.length;i++){var r=n[i].getBoundingClientRect();if(r.width>20&&r.height>20)return true}return false}
var t=0,z=setInterval(function(){t++;if(dolu()){parent.postMessage({pdReklam:K,dolu:true},"*");clearInterval(z)}else if(t>=10){parent.postMessage({pdReklam:K,dolu:false},"*");clearInterval(z)}},1000)})();</script></body></html>`;

  return (
    <div ref={kutu} className={`flex flex-col items-center ${className}`} aria-label="Reklam">
      <span className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-soluk-2">Reklam</span>
      <div className="w-full overflow-hidden rounded-xl" style={{ maxWidth: b.genislik ?? 1100, height: yukseklik }}>
        {gorundu && (
          <iframe
            key={tema}
            title="Reklam"
            srcDoc={belge}
            sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
            referrerPolicy="strict-origin-when-cross-origin"
            className="block size-full border-0"
          />
        )}
      </div>
    </div>
  );
}
