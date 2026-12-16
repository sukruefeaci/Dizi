"use client";
/** Tarayıcıda saklanan izleyici verisi: Listem ve kaldığın yer. (Üyelik gelince sunucuya taşınacak.) */

export type Ilerleme = { yapim: string; bolumId: number; t: number; d: number; ts: number };

const LISTE = "pd_liste";
const ILERLEME = "pd_ilerleme";
const OLAY = "pd-yerel";

function oku<T>(anahtar: string, varsayilan: T): T {
  if (typeof window === "undefined") return varsayilan;
  try {
    return JSON.parse(localStorage.getItem(anahtar) ?? "") as T;
  } catch {
    return varsayilan;
  }
}
function yaz(anahtar: string, deger: unknown) {
  localStorage.setItem(anahtar, JSON.stringify(deger));
  window.dispatchEvent(new Event(OLAY));
}

export const listeyiOku = () => oku<string[]>(LISTE, []);
export function listedeMi(slug: string) {
  return listeyiOku().includes(slug);
}
export function listeDegistir(slug: string): boolean {
  const l = listeyiOku();
  const var_ = l.includes(slug);
  yaz(LISTE, var_ ? l.filter((s) => s !== slug) : [slug, ...l]);
  return !var_;
}

/** Bölüm id'sine göre ilerleme. */
export const ilerlemeleriOku = () => oku<Record<string, Ilerleme>>(ILERLEME, {});
export function ilerlemeKaydet(i: Ilerleme) {
  const hepsi = ilerlemeleriOku();
  hepsi[i.bolumId] = i;
  yaz(ILERLEME, hepsi);
}

/** Her yapım için en son izlenen bölüm (izlemeye devam et satırı). */
export function sonIzlenenler(): Ilerleme[] {
  const enSon = new Map<string, Ilerleme>();
  for (const i of Object.values(ilerlemeleriOku())) {
    const o = enSon.get(i.yapim);
    if (!o || i.ts > o.ts) enSon.set(i.yapim, i);
  }
  return [...enSon.values()].sort((a, b) => b.ts - a.ts);
}

export function yerelDinle(fn: () => void) {
  window.addEventListener(OLAY, fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(OLAY, fn);
    window.removeEventListener("storage", fn);
  };
}
