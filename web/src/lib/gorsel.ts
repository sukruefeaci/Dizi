/**
 * Görseli Next/Vercel görsel optimizasyonundan geçirir: istenen genişliğe küçültür ve
 * tarayıcı destekliyorsa AVIF/WebP'ye çevirir. Tanınmayan adresler olduğu gibi döner.
 * Genişlik next.config'deki deviceSizes/imageSizes listesinden biri olmalı.
 */
export type GorselGenislik = 96 | 256 | 384 | 640 | 828 | 1080 | 1200;

const IZINLI = [/\.public\.blob\.vercel-storage\.com$/, /\.b-cdn\.net$/, /^i\.ytimg\.com$/];

export function gorsel(src: string | null | undefined, w: GorselGenislik, q = 75): string {
  if (!src) return "";
  let uygun = src.startsWith("/") && !src.startsWith("//");
  if (!uygun) {
    try {
      const host = new URL(src).hostname;
      uygun = IZINLI.some((r) => r.test(host));
    } catch {
      uygun = false;
    }
  }
  return uygun ? `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=${q}` : src;
}
