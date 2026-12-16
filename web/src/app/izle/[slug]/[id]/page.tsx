import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { aktifReklamlar, izlemeVerisi } from "@/lib/veri";
import { Oynatici } from "@/components/oynatici/Oynatici";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, id } = await params;
  const v = await izlemeVerisi(slug);
  const b = v?.bolumler.find((x) => x.id === Number(id));
  if (!v || !b) return {};
  return {
    title: `${b.no}. Bölüm: ${b.ad} · ${v.yapim.ad}`,
    description: b.ozet,
    openGraph: { images: [b.kapakUrl ?? v.yapim.kapakUrl ?? ""] },
  };
}

export default async function IzleSayfasi({ params }: Props) {
  const { slug, id } = await params;
  const [v, reklam] = await Promise.all([izlemeVerisi(slug), aktifReklamlar()]);
  if (!v || !v.bolumler.length) notFound();
  const baslangic = Math.max(0, v.bolumler.findIndex((b) => b.id === Number(id)));
  return (
    <Oynatici
      yapim={{ slug: v.yapim.slug, ad: v.yapim.ad, yon: v.yapim.yon, afisUrl: v.yapim.afisUrl }}
      bolumler={v.bolumler}
      baslangic={baslangic}
      reklam={reklam}
    />
  );
}
