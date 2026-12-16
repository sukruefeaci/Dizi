import type Hls from "hls.js";

/** <video> öğesine kaynağı bağlar; HLS'i Safari'de yerel, diğerlerinde hls.js ile oynatır. Temizlik işlevi döner. */
export async function videoBagla(video: HTMLVideoElement, url: string, hls: boolean): Promise<() => void> {
  if (!hls || video.canPlayType("application/vnd.apple.mpegurl")) {
    video.src = url;
    return () => {
      video.removeAttribute("src");
      video.load();
    };
  }
  const { default: HlsSinifi } = await import("hls.js");
  if (!HlsSinifi.isSupported()) {
    video.src = url;
    return () => video.removeAttribute("src");
  }
  const h: Hls = new HlsSinifi({ capLevelToPlayerSize: true, startLevel: -1 });
  h.loadSource(url);
  h.attachMedia(video);
  return () => h.destroy();
}
