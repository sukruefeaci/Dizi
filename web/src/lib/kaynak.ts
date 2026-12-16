import type { KaynakTur } from "@/db/sema";

/** Oynatıcıya gidecek, tarayıcıda çözülmüş video kaynağı. */
export type OynatmaKaynagi =
  | { tip: "video"; url: string; hls: boolean }
  | { tip: "youtube"; id: string }
  | { tip: "vimeo"; id: string }
  | { tip: "yok" };

export function youtubeId(s: string): string | null {
  const m = s.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) ?? s.match(/^([\w-]{11})$/);
  return m ? m[1] : null;
}

export function vimeoId(s: string): string | null {
  const m = s.match(/vimeo\.com\/(?:video\/)?(\d+)/) ?? s.match(/^(\d+)$/);
  return m ? m[1] : null;
}

export function kaynakCoz(tur: KaynakTur, kaynak: string): OynatmaKaynagi {
  if (!kaynak) return { tip: "yok" };
  switch (tur) {
    case "bunny": {
      const host = process.env.BUNNY_CDN_HOST;
      if (!host) return { tip: "yok" };
      return { tip: "video", url: `https://${host}/${kaynak}/playlist.m3u8`, hls: true };
    }
    case "youtube": {
      const id = youtubeId(kaynak);
      return id ? { tip: "youtube", id } : { tip: "yok" };
    }
    case "vimeo": {
      const id = vimeoId(kaynak);
      return id ? { tip: "vimeo", id } : { tip: "yok" };
    }
    default:
      return { tip: "video", url: kaynak, hls: /\.m3u8(\?|$)/.test(kaynak) };
  }
}

/** Bölüm için otomatik küçük resim (kapak yüklenmemişse). */
export function otomatikKapak(tur: KaynakTur, kaynak: string): string | null {
  if (tur === "bunny" && process.env.BUNNY_CDN_HOST && kaynak)
    return `https://${process.env.BUNNY_CDN_HOST}/${kaynak}/thumbnail.jpg`;
  if (tur === "youtube") {
    const id = youtubeId(kaynak);
    return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
  }
  return null;
}
