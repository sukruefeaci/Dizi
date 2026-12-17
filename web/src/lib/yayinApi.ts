import "server-only";
import crypto from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { KATALOG_ETIKETI } from "./veri";

/**
 * Üretim reposundaki yükleme betiği için kimlik doğrulama:
 * "Authorization: Bearer <anahtar>" — anahtar Vercel'deki YAYIN_ANAHTARI, tanımlı değilse ADMIN_SIFRE.
 */
export function yayinYetkili(istek: Request): boolean {
  const beklenen = process.env.YAYIN_ANAHTARI || process.env.ADMIN_SIFRE || (process.env.NODE_ENV !== "production" ? "admin" : "");
  if (!beklenen) return false;
  const gelen = (istek.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const a = crypto.createHash("sha256").update(gelen).digest();
  const b = crypto.createHash("sha256").update(beklenen).digest();
  return crypto.timingSafeEqual(a, b);
}

export const yetkisiz = () => Response.json({ hata: "Yetkisiz: yayın anahtarı eksik ya da hatalı." }, { status: 401 });
export const hata = (mesaj: string, kod = 400) => Response.json({ hata: mesaj }, { status: kod });

export function katalogYenile() {
  revalidateTag(KATALOG_ETIKETI, { expire: 0 });
  revalidatePath("/", "layout");
}
