import { vitrinYapimlari } from "@/lib/veri";

export const dynamic = "force-dynamic";

/** Komut paleti için hafif yapım listesi. */
export async function GET() {
  const l = await vitrinYapimlari();
  return Response.json(
    l.map((y) => ({ slug: y.slug, ad: y.ad, afisUrl: y.afisUrl, turler: y.turler, tur: y.tur, durum: y.durum, bolumSayisi: y.bolumSayisi, yil: y.yil })),
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=600" } },
  );
}
