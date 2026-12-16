import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { tumBolumKartlari, vitrinYapimlari } from "@/lib/veri";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [y, b] = await Promise.all([vitrinYapimlari(), tumBolumKartlari()]);
  return [
    { url: SITE.url, changeFrequency: "daily", priority: 1 },
    ...y.map((x) => ({ url: `${SITE.url}/dizi/${x.slug}`, priority: 0.8 })),
    ...b.map((x) => ({ url: `${SITE.url}/izle/${x.yapimSlug}/${x.id}`, priority: 0.6 })),
  ];
}
