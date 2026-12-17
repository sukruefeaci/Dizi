import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { tamUrl } from "@/lib/seo";
import { turSlug } from "@/lib/turler";
import { tumBolumKartlari, vitrinYapimlari } from "@/lib/veri";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [y, b] = await Promise.all([vitrinYapimlari(), tumBolumKartlari()]);
  const enSon = b.reduce<string | undefined>((s, x) => (!s || x.tarih > s ? x.tarih : s), undefined);
  return [
    { url: SITE.url, lastModified: enSon, changeFrequency: "daily", priority: 1 },
    { url: `${SITE.url}/diziler`, lastModified: enSon, changeFrequency: "daily", priority: 0.7 },
    { url: `${SITE.url}/filmler`, lastModified: enSon, changeFrequency: "weekly", priority: 0.5 },
    ...["/iletisim", "/gizlilik", "/cerezler"].map((y) => ({ url: `${SITE.url}${y}`, changeFrequency: "yearly" as const, priority: 0.2 })),
    ...[...new Set(y.flatMap((x) => x.turler))].map((t) => ({
      url: `${SITE.url}/tur/${turSlug(t)}`,
      lastModified: enSon,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...y.map((x) => ({
      url: `${SITE.url}/dizi/${x.slug}`,
      lastModified: x.sonBolum ?? undefined,
      changeFrequency: "weekly" as const,
      priority: 0.9,
      images: [tamUrl(x.afisUrl), tamUrl(x.kapakUrl)].filter((u): u is string => !!u),
    })),
    ...b.map((x) => ({
      url: `${SITE.url}/izle/${x.yapimSlug}/${x.id}`,
      lastModified: x.tarih,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      ...(x.kapakUrl ? { images: [tamUrl(x.kapakUrl)!] } : {}),
    })),
  ];
}
