import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { vitrinYapimlari } from "@/lib/veri";
import { Izgara } from "@/components/Izgara";
import { TurCipleri } from "@/components/TurCipleri";
import { YapisalVeri } from "@/components/seo/YapisalVeri";
import { SITE } from "@/lib/site";
import { tamUrl } from "@/lib/seo";
import { turEmoji, turSlug, turTanitim } from "@/lib/turler";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

async function turBul(slug: string) {
  const hepsi = await vitrinYapimlari();
  const turler = [...new Set(hepsi.flatMap((y) => y.turler))];
  const ad = turler.find((t) => turSlug(t) === slug);
  if (!ad) return null;
  return { ad, turler, yapimlar: hepsi.filter((y) => y.turler.includes(ad)) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug;
  const t = await turBul(slug);
  if (!t) notFound();
  const baslik = `${t.ad} animasyon dizileri izle`;
  return {
    title: baslik,
    description: turTanitim(t.ad),
    alternates: { canonical: `/tur/${slug}` },
    openGraph: { url: `/tur/${slug}`, title: `${baslik} · ${SITE.ad}`, description: turTanitim(t.ad), images: [{ url: "/opengraph-image.jpg", width: 1200, height: 630 }] },
  };
}

export default async function TurSayfasi({ params }: Props) {
  const slug = (await params).slug;
  const t = await turBul(slug);
  if (!t) notFound();
  const url = tamUrl(`/tur/${slug}`);
  const yapisal = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: `${t.ad} animasyon dizileri`,
      description: turTanitim(t.ad),
      url,
      inLanguage: "tr-TR",
      mainEntity: {
        "@type": "ItemList",
        itemListElement: t.yapimlar.map((y, i) => ({ "@type": "ListItem", position: i + 1, url: tamUrl(`/dizi/${y.slug}`), name: y.ad })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE.ad, item: SITE.url },
        { "@type": "ListItem", position: 2, name: "Diziler", item: tamUrl("/diziler") },
        { "@type": "ListItem", position: 3, name: t.ad, item: url },
      ],
    },
  ];
  return (
    <>
      <YapisalVeri veri={yapisal} />
      <Izgara
        ust={`${turEmoji(t.ad)} Tür`}
        baslik={`${t.ad} dizileri`}
        alt={turTanitim(t.ad)}
        ara={<TurCipleri turler={t.turler} secili={t.ad} />}
        yapimlar={t.yapimlar}
        bos={{ emoji: turEmoji(t.ad), baslik: "Bu türde henüz yapım yok", yazi: "Yakında eklenecek.", dugme: { yazi: "Tüm diziler", href: "/diziler" } }}
      />
    </>
  );
}
