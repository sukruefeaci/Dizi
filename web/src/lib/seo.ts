import { SITE } from "./site";

/** Arama sonuçları için açıklamayı ~160 karaktere, kelime sınırında kısaltır. */
export function kisalt(yazi: string, sinir = 158) {
  const t = yazi.replace(/\s+/g, " ").trim();
  if (t.length <= sinir) return t;
  return t.slice(0, t.lastIndexOf(" ", sinir - 1) > 80 ? t.lastIndexOf(" ", sinir - 1) : sinir - 1).replace(/[\s,.;:–-]+$/, "") + "…";
}

/** Göreli adresi tam adrese çevirir (yapılandırılmış veri ve site haritası tam adres ister). */
export function tamUrl(yol: string | null | undefined) {
  if (!yol) return undefined;
  if (/^https?:\/\//.test(yol)) return yol;
  return `${SITE.url}${yol.startsWith("/") ? "" : "/"}${yol}`;
}

/** Saniyeyi ISO 8601 süreye çevirir: 95 → PT1M35S */
export function isoSure(sn: number) {
  if (!sn) return undefined;
  const s = Math.floor(sn / 3600), d = Math.floor((sn % 3600) / 60), k = sn % 60;
  return `PT${s ? s + "H" : ""}${d ? d + "M" : ""}${k || (!s && !d) ? k + "S" : ""}`;
}
