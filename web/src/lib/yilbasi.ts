/**
 * Yılbaşı teması: İstanbul saatiyle 10 Aralık – 6 Ocak arasında kendiliğinden açılır.
 * NEXT_PUBLIC_YILBASI=1 her zaman açar, =0 tamamen kapatır.
 * Sayfa boyanmadan önce <html data-yilbasi> işaretini koyan küçük betik de buradadır.
 */
const ZORLA = process.env.NEXT_PUBLIC_YILBASI ?? "";

export const YILBASI_BETIGI = `(function(){try{var z=${JSON.stringify(ZORLA)};var a=false;if(z==="1")a=true;else if(z!=="0"){var p=new Intl.DateTimeFormat("en-US",{timeZone:"Europe/Istanbul",month:"numeric",day:"numeric"}).formatToParts(new Date());var m=+p.find(function(x){return x.type==="month"}).value,d=+p.find(function(x){return x.type==="day"}).value;a=(m===12&&d>=10)||(m===1&&d<=6)}if(a)document.documentElement.dataset.yilbasi="1"}catch(e){}})()`;

export const yilbasiAcikMi = () => typeof document !== "undefined" && document.documentElement.dataset.yilbasi === "1";

/** Geri sayımın hedefi: gelecek 1 Ocak 00:00 (İstanbul, UTC+3) */
export function yeniYilHedefi(simdi = new Date()) {
  const yil = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Istanbul", year: "numeric" }).format(simdi);
  const ay = Number(new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Istanbul", month: "numeric" }).format(simdi));
  const hedefYil = ay === 1 ? Number(yil) : Number(yil) + 1;
  return { yil: hedefYil, zaman: Date.UTC(hedefYil, 0, 1, -3, 0, 0) };
}
