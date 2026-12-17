import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { aktifReklamlar, izlemeVerisi } from "@/lib/veri";
import { Oynatici } from "@/components/oynatici/Oynatici";
import { YapisalVeri } from "@/components/seo/YapisalVeri";
import { SITE } from "@/lib/site";
import { isoSure, kisalt, tamUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, id } = await params;
  const v = await izlemeVerisi(slug);
  const b = v?.bolumler.find((x) => x.id === Number(id));
  if (!v || !b) notFound();
  const film = v.yapim.tur === "film";
  const baslik = film ? `${v.yapim.ad} izle` : `${v.yapim.ad} ${b.no}. Bölüm: ${b.ad}`;
  const aciklama = kisalt(b.ozet || v.yapim.ozet || `${v.yapim.ad} ${b.no}. bölümü ${SITE.ad}'de ücretsiz izle.`);
  const gorsel = b.kapakUrl ?? v.yapim.kapakUrl ?? v.yapim.afisUrl;
  return {
    title: baslik,
    description: aciklama,
    alternates: { canonical: `/izle/${slug}/${b.id}` },
    openGraph: { type: film ? "video.movie" : "video.episode", url: `/izle/${slug}/${b.id}`, title: baslik, description: aciklama, images: gorsel ? [{ url: gorsel, alt: baslik }] : undefined },
    twitter: { card: "summary_large_image", title: baslik, description: aciklama, images: gorsel ? [gorsel] : undefined },
  };
}

export default async function IzleSayfasi({ params }: Props) {
  const { slug, id } = await params;
  const [v, reklam] = await Promise.all([izlemeVerisi(slug), aktifReklamlar()]);
  if (!v || !v.bolumler.length) notFound();
  const baslangic = Math.max(0, v.bolumler.findIndex((b) => b.id === Number(id)));
  const b = v.bolumler[baslangic];
  const film = v.yapim.tur === "film";
  const k = b.kaynak;
  const gorsel = tamUrl(b.kapakUrl ?? v.yapim.kapakUrl ?? v.yapim.afisUrl);
  const yapisal = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: film ? v.yapim.ad : `${v.yapim.ad} ${b.no}. Bölüm: ${b.ad}`,
    description: b.ozet || v.yapim.ozet || `${v.yapim.ad} ${b.no}. bölüm`,
    ...(gorsel ? { thumbnailUrl: [gorsel] } : {}),
    uploadDate: b.tarih,
    ...(b.sureSn ? { duration: isoSure(b.sureSn) } : {}),
    inLanguage: "tr-TR",
    isFamilyFriendly: ["genel", "7+"].includes(v.yapim.yasSiniri.toLowerCase()),
    ...(k.tip === "video" ? { contentUrl: k.url } : {}),
    ...(k.tip === "youtube" ? { embedUrl: `https://www.youtube.com/embed/${k.id}` } : {}),
    ...(k.tip === "vimeo" ? { embedUrl: `https://player.vimeo.com/video/${k.id}` } : {}),
    url: tamUrl(`/izle/${v.yapim.slug}/${b.id}`),
    publisher: { "@type": "Organization", name: SITE.ad, logo: { "@type": "ImageObject", url: tamUrl("/ikon-512.png") } },
    ...(!film ? { partOfSeries: { "@type": "TVSeries", name: v.yapim.ad, url: tamUrl(`/dizi/${v.yapim.slug}`) } } : {}),
  };
  const kirinti = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE.ad, item: SITE.url },
      { "@type": "ListItem", position: 2, name: v.yapim.ad, item: tamUrl(`/dizi/${v.yapim.slug}`) },
      ...(!film ? [{ "@type": "ListItem", position: 3, name: `${b.no}. Bölüm: ${b.ad}`, item: tamUrl(`/izle/${v.yapim.slug}/${b.id}`) }] : []),
    ],
  };
  return (
    <>
    <YapisalVeri veri={[yapisal, kirinti]} />
    <h1 className="sr-only">{film ? v.yapim.ad : `${v.yapim.ad} ${b.no}. Bölüm: ${b.ad}`}</h1>
    <Oynatici
      yapim={{ slug: v.yapim.slug, ad: v.yapim.ad, yon: v.yapim.yon, afisUrl: v.yapim.afisUrl }}
      bolumler={v.bolumler}
      baslangic={baslangic}
      reklam={reklam}
    />
    </>
  );
}
