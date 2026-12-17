import "server-only";
import crypto from "node:crypto";

/** Tarayıcı kimliğinden (user agent) cihaz, tarayıcı ve işletim sistemi çıkarır. */
export function cihazCoz(ua: string) {
  const u = ua || "";
  const tablet = /iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(u);
  const mobil = !tablet && /Mobi|iPhone|iPod|Android.*Mobile|Windows Phone/i.test(u);
  const cihaz = tablet ? "Tablet" : mobil ? "Telefon" : "Bilgisayar";

  let tarayici = "Diğer";
  if (/Instagram/i.test(u)) tarayici = "Instagram (uygulama içi)";
  else if (/FBAN|FBAV|FB_IAB/i.test(u)) tarayici = "Facebook (uygulama içi)";
  else if (/musical_ly|BytedanceWebview|TikTok/i.test(u)) tarayici = "TikTok (uygulama içi)";
  else if (/Snapchat/i.test(u)) tarayici = "Snapchat (uygulama içi)";
  else if (/Twitter/i.test(u)) tarayici = "X (uygulama içi)";
  else if (/Telegram/i.test(u)) tarayici = "Telegram (uygulama içi)";
  else if (/WhatsApp/i.test(u)) tarayici = "WhatsApp";
  else if (/SamsungBrowser/i.test(u)) tarayici = "Samsung Internet";
  else if (/YaBrowser/i.test(u)) tarayici = "Yandex";
  else if (/OPR\/|Opera/i.test(u)) tarayici = "Opera";
  else if (/Edg\//i.test(u)) tarayici = "Edge";
  else if (/Firefox|FxiOS/i.test(u)) tarayici = "Firefox";
  else if (/CriOS|Chrome\//i.test(u)) tarayici = "Chrome";
  else if (/Safari/i.test(u)) tarayici = "Safari";

  let isletim = "Diğer";
  if (/iPhone|iPad|iPod/i.test(u)) isletim = "iOS";
  else if (/Android/i.test(u)) isletim = "Android";
  else if (/Windows/i.test(u)) isletim = "Windows";
  else if (/Mac OS X|Macintosh/i.test(u)) isletim = "macOS";
  else if (/CrOS/i.test(u)) isletim = "ChromeOS";
  else if (/Linux/i.test(u)) isletim = "Linux";

  return { cihaz, tarayici, isletim };
}

export const botMu = (ua: string) =>
  !ua || /bot|crawl|spider|slurp|preview|facebookexternalhit|embedly|headless|lighthouse|pingdom|monitor|curl|wget|python|axios|node-fetch|vercel/i.test(ua);

const KAYNAKLAR: [RegExp, string][] = [
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)tiktok\.com$/, "TikTok"],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, "Facebook"],
  [/(^|\.)(t\.co|twitter\.com|x\.com)$/, "X (Twitter)"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"],
  [/(^|\.)(t\.me|telegram\.org|telegram\.me)$/, "Telegram"],
  [/(^|\.)(whatsapp\.com|wa\.me)$/, "WhatsApp"],
  [/(^|\.)reddit\.com$/, "Reddit"],
  [/(^|\.)eksisozluk\.com$/, "Ekşi Sözlük"],
  [/(^|\.)pinterest\./, "Pinterest"],
  [/(^|\.)google\./, "Google"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)yandex\./, "Yandex"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"],
];

/** Gelinen adresi ve uygulama içi tarayıcıyı okunur bir kaynağa çevirir. */
export function kaynakCoz(ref: string | null, utm: string | null, tarayici: string, kendiHost: string) {
  if (utm) {
    const k = utm.trim().toLowerCase();
    const eslesme = KAYNAKLAR.find(([, ad]) => ad.toLowerCase().startsWith(k) || k.startsWith(ad.toLowerCase().split(" ")[0]));
    return { kaynak: eslesme?.[1] ?? utm.slice(0, 40), adres: ref ? hostAl(ref) : null };
  }
  const host = ref ? hostAl(ref) : null;
  if (host && host !== kendiHost && !host.endsWith(".vercel.app")) {
    const e = KAYNAKLAR.find(([r]) => r.test(host));
    return { kaynak: e?.[1] ?? host.replace(/^www\./, ""), adres: host };
  }
  // Uygulama içi tarayıcılar çoğu zaman adres göndermez; tarayıcıdan tahmin et
  const uyg = tarayici.match(/^(Instagram|Facebook|TikTok|Snapchat|X|Telegram) \(uygulama/);
  if (uyg) return { kaynak: uyg[1] === "X" ? "X (Twitter)" : uyg[1], adres: null };
  return { kaynak: "Doğrudan", adres: null };
}

function hostAl(u: string) {
  try {
    return new URL(u).hostname.toLowerCase();
  } catch {
    return null;
  }
}

/** Çerezsiz ziyaretçi kimliği: IP + tarayıcıdan, her gün değişen tek yönlü özet. IP saklanmaz. */
export function ziyaretciKimligi(ip: string, ua: string) {
  const gun = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());
  const tuz = process.env.OTURUM_GIZLI ?? "pd-istatistik";
  return crypto.createHash("sha256").update(`${tuz}|${gun}|${ip}|${ua}`).digest("base64url").slice(0, 16);
}
