"use client";
import { useEffect, useState } from "react";
import { Ikon } from "../Ikon";
import { bildir } from "../ui/Bildirim";

type Durum = "yukleniyor" | "desteksiz" | "ios-ekle" | "reddedildi" | "kapali" | "abone" | "isleniyor";

const anahtarDizi = (b64: string) => {
  const p = "=".repeat((4 - (b64.length % 4)) % 4);
  const ham = atob((b64 + p).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(ham, (c) => c.charCodeAt(0));
};
const iosMu = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const uygulamaModu = () => matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;

async function kayit() {
  return (await navigator.serviceWorker.getRegistration("/")) ?? navigator.serviceWorker.register("/sw.js", { scope: "/" });
}

/** "Yeni bölüm gelince haber ver": tarayıcı bildirimine abone eder / aboneliği bırakır. */
export function useHaberVer() {
  const [durum, setDurum] = useState<Durum>("yukleniyor");

  useEffect(() => {
    (async () => {
      const destek = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
      if (!destek) return setDurum(iosMu() && !uygulamaModu() ? "ios-ekle" : "desteksiz");
      if (Notification.permission === "denied") return setDurum("reddedildi");
      const r = await navigator.serviceWorker.getRegistration("/");
      const a = await r?.pushManager.getSubscription();
      setDurum(a ? "abone" : "kapali");
    })().catch(() => setDurum("desteksiz"));
  }, []);

  const ac = async () => {
    if (durum === "ios-ekle") return bildir("iPhone'da önce Paylaş → “Ana Ekrana Ekle”, sonra oradan aç", "telefon");
    if (durum === "desteksiz") return bildir("Bu tarayıcı bildirimleri desteklemiyor", "bilgi");
    if (durum === "reddedildi") return bildir("Bildirim izni kapalı: adres çubuğundaki kilitten açabilirsin", "bilgi");
    setDurum("isleniyor");
    try {
      const izin = await Notification.requestPermission();
      if (izin !== "granted") { setDurum(izin === "denied" ? "reddedildi" : "kapali"); return; }
      const r = await kayit();
      await navigator.serviceWorker.ready;
      const { publicKey } = await (await fetch("/api/bildirim")).json();
      let a = await r.pushManager.getSubscription();
      if (!a) a = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: anahtarDizi(publicKey) });
      const y = await fetch("/api/bildirim", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(a.toJSON()) });
      if (!y.ok) throw new Error();
      setDurum("abone");
      bildir("Tamam! Yeni bölüm çıkınca haber vereceğim", "zil");
    } catch {
      setDurum("kapali");
      bildir("Bildirim açılamadı, birazdan tekrar dene", "bilgi");
    }
  };

  const kapat = async () => {
    setDurum("isleniyor");
    try {
      const r = await navigator.serviceWorker.getRegistration("/");
      const a = await r?.pushManager.getSubscription();
      if (a) {
        await fetch("/api/bildirim", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ endpoint: a.endpoint }) }).catch(() => {});
        await a.unsubscribe();
      }
      bildir("Bildirimler kapatıldı", "zil");
    } finally { setDurum("kapali"); }
  };

  return { durum, ac, kapat };
}

/** Dizi sayfası için yuvarlak zil düğmesi. */
export function HaberVerDugmesi() {
  const { durum, ac, kapat } = useHaberVer();
  if (durum === "yukleniyor" || durum === "desteksiz") return null;
  const abone = durum === "abone";
  const etiket = abone ? "Bildirimler açık (kapatmak için dokun)" : "Yeni bölüm gelince haber ver";
  return (
    <button onClick={abone ? kapat : ac} disabled={durum === "isleniyor"} aria-label={etiket} title={etiket}
      aria-pressed={abone} className={`dugme-yuvarlak ${abone ? "!bg-vurgu !text-white" : ""}`}>
      <Ikon ad="zil" dolu={abone} />
    </button>
  );
}
