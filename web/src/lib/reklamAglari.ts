/**
 * Sayfa reklamları (Adsterra). Kodlar zaten herkese açık olduğundan burada durabilir.
 * Varsayılan olarak kapalı. Açmak için Vercel'de NEXT_PUBLIC_SAYFA_REKLAMI=1 tanımlayıp yeniden yayınlayın.
 */
export const SAYFA_REKLAMI_ACIK = process.env.NEXT_PUBLIC_SAYFA_REKLAMI === "1";

const ALAN = "https://bancadeltempoidea.org";

export type ReklamBirimi = "yerel" | "serit" | "kutu";

export const REKLAM_BIRIMLERI: Record<ReklamBirimi, { genislik: number | null; yukseklik: number; kod: string }> = {
  // Native Banner: genişliğe uyar, yüksekliği içeriğe göre ayarlanır
  yerel: {
    genislik: null,
    yukseklik: 260,
    kod: `<script async data-cfasync="false" src="${ALAN}/21/1f41d18b0b360bb6f464415bb9895c85"></script><div id="container-1f41d18b0b360bb6f464415bb9895c85"></div>`,
  },
  // 320×50 şerit
  serit: {
    genislik: 320,
    yukseklik: 50,
    kod: `<script>atOptions={'key':'eabf2b608f35d381050371ef46544d8d','format':'iframe','height':50,'width':320,'params':{}};</script><script data-cfasync="false" src="${ALAN}/22/eabf2b608f35d381050371ef46544d8d"></script>`,
  },
  // 300×250 kutu
  kutu: {
    genislik: 300,
    yukseklik: 250,
    kod: `<script>atOptions={'key':'e583ef66be1bbab550a2caaa5ff8ca0f','format':'iframe','height':250,'width':300,'params':{}};</script><script data-cfasync="false" src="${ALAN}/22/e583ef66be1bbab550a2caaa5ff8ca0f"></script>`,
  },
};
