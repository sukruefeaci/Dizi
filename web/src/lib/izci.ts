/** Anonim istatistik: tarayıcı tarafı. Çerez kullanmaz; oturum kimliği sekme kapanınca silinir. */

function gonder(veri: object, cevapBekle = false): Promise<Response | null> | void {
  const govde = JSON.stringify(veri);
  if (!cevapBekle && navigator.sendBeacon?.(`/api/olay`, new Blob([govde], { type: "text/plain" }))) return;
  return fetch("/api/olay", { method: "POST", body: govde, keepalive: true, headers: { "content-type": "text/plain" } }).catch(() => null);
}

function rastgele() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function oturumKimligi() {
  try {
    let o = sessionStorage.getItem("pd_oturum");
    if (!o) sessionStorage.setItem("pd_oturum", (o = rastgele()));
    return o;
  } catch {
    return rastgele();
  }
}

let ilkSayfa = true;

/** utm etiketleri; izleyicilerin paylaştığı linklerdeki ?p=wa-son gibi etiket de kaynak sayılır. */
function utmOku(p: URLSearchParams) {
  const pay = p.get("p");
  const payGecerli = pay && /^(wa|ps|kp)-(son|oyn|dz)$/.test(pay) ? pay : null;
  return {
    utmKaynak: p.get("utm_source") ?? (payGecerli ? (payGecerli.startsWith("wa") ? "whatsapp" : "Arkadaş paylaşımı") : undefined),
    utmKampanya: p.get("utm_campaign") ?? (payGecerli ? `paylasim-${payGecerli}` : undefined),
  };
}

/** Paylaşım düğmesi tıklamasını kaydeder. */
export function paylasimKaydet(v: { kanal: string; yer: string; yapim?: string; bolumId?: number }) {
  gonder({ t: "paylas", ...v });
}

/** Sayfa görüntülemesini kaydeder; dönen işlev sayfadan çıkarken kalma süresini gönderir. */
export function sayfaGoruntule(yol: string) {
  const baslangic = Date.now();
  const p = new URLSearchParams(location.search);
  const ref = ilkSayfa ? document.referrer : "";
  ilkSayfa = false;
  let id: number | null = null;
  let gonderildi = false;
  const r = gonder(
    { t: "sayfa", yol, ref, ...utmOku(p), oturum: oturumKimligi() },
    true,
  );
  r?.then((c) => c?.ok && c.status === 200 && c.json()).then((j) => { if (j && typeof j.id === "number") id = j.id; }).catch(() => {});

  const sureGonder = () => {
    if (id === null) return;
    const sn = Math.round((Date.now() - baslangic) / 1000);
    if (sn > 0) gonder({ t: "sure", id, sn });
  };
  const gizlenince = () => { if (document.visibilityState === "hidden") sureGonder(); };
  document.addEventListener("visibilitychange", gizlenince);
  return () => {
    document.removeEventListener("visibilitychange", gizlenince);
    if (!gonderildi) { gonderildi = true; sureGonder(); }
  };
}

/**
 * Bir bölümün izlenme oturumu. Oynatıcı her zaman güncellemesinde ilerle() çağırır;
 * gerçekten oynatılan saniyeler toplanır, videonun en ileri noktası yüzde olarak tutulur.
 */
export function izlemeOturumu(bolumId: number) {
  const id = rastgele();
  let izlenen = 0;
  let enIleri = 0;
  let onceki: number | null = null;
  let sonGonderim = 0;
  let degisti = false;

  const gonderAnlik = () => {
    if (!degisti || izlenen < 1) return;
    degisti = false;
    sonGonderim = Date.now();
    gonder({ t: "izleme", id, bolumId, sn: Math.round(izlenen), yuzde: Math.round(enIleri) });
  };
  const gizlenince = () => { if (document.visibilityState === "hidden") gonderAnlik(); };
  document.addEventListener("visibilitychange", gizlenince);

  return {
    ilerle(sn: number, toplam: number) {
      if (onceki !== null) {
        const fark = sn - onceki;
        if (fark > 0 && fark < 2.5) { izlenen += fark; degisti = true; }
      }
      onceki = sn;
      if (toplam > 0 && isFinite(toplam)) {
        const y = Math.min(100, (sn / toplam) * 100);
        if (y > enIleri) { enIleri = y; degisti = true; }
      }
      // İlk kayıt 3 sn izlenince, sonra en çok 15 sn'de bir
      if ((sonGonderim === 0 && izlenen >= 3) || (sonGonderim > 0 && Date.now() - sonGonderim > 15000)) gonderAnlik();
    },
    bitir() {
      gonderAnlik();
      document.removeEventListener("visibilitychange", gizlenince);
    },
  };
}
