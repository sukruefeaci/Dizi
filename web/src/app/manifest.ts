import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.ad,
    short_name: SITE.kisaAd,
    description: SITE.aciklama,
    start_url: "/",
    display: "standalone",
    lang: "tr",
    categories: ["entertainment"],
    background_color: "#0b0910",
    theme_color: "#0b0910",
    icons: [{ src: "/ikon-512.png", sizes: "512x512", type: "image/png" }],
  };
}
