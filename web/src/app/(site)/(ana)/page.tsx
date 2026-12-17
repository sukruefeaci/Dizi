import { tumBolumKartlari, vitrinYapimlari } from "@/lib/veri";
import { Sahne, type SahneOgesi } from "@/components/Sahne";
import { Satir } from "@/components/Satir";
import { AfisKarti, BolumKarti } from "@/components/Kartlar";
import { DevamSatiri } from "@/components/DevamSatiri";
import { Tanitim } from "@/components/Tanitim";
import { TurCipleri } from "@/components/TurCipleri";
import { BosDurum } from "@/components/BosDurum";
import { SayfaReklami } from "@/components/reklam/SayfaReklami";
import { YilbasiKarti, type Maraton } from "@/components/yilbasi/YilbasiKarti";
import { ParmakKosesi } from "@/components/topluluk/ParmakKosesi";
import { SiteTanitimi } from "@/components/seo/SiteTanitimi";
import { YapisalVeri } from "@/components/seo/YapisalVeri";
import { SITE } from "@/lib/site";
import { tamUrl } from "@/lib/seo";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function AnaSayfa() {
  const [yapimlar, bolumler] = await Promise.all([vitrinYapimlari(), tumBolumKartlari()]);
  const yayinda = yapimlar.filter((y) => y.durum === "yayinda");
  const yakinda = yapimlar.filter((y) => y.durum === "yakinda");

  if (!yapimlar.length)
    return <div className="pt-32"><BosDurum emoji="🎬" baslik="Perde yakında açılıyor" yazi="İlk diziler hazırlanıyor. Biraz sonra tekrar uğra!" /></div>;

  // Vitrin: önce öne çıkanlar, sonra yayındakiler, en sonda yakında gelenler
  const sirali = [...yayinda.filter((y) => y.oneCikan), ...yayinda.filter((y) => !y.oneCikan), ...yakinda].slice(0, 5);
  const sahne: SahneOgesi[] = sirali.map((y) => {
    const kendi = bolumler.filter((b) => b.yapimSlug === y.slug);
    return {
      y,
      izleHref: kendi[0] ? `/izle/${y.slug}/${kendi[0].id}` : null,
      kapaklar: kendi.map((b) => b.kapakUrl).filter(Boolean).slice(1, 3) as string[],
    };
  });
  const yeniler = [...bolumler].sort((a, b) => b.tarih.localeCompare(a.tarih) || b.no - a.no).slice(0, 12);
  const turler = [...new Set(yapimlar.flatMap((y) => y.turler))];
  const tanitimKapaklari = bolumler.filter((b) => b.yon === "dikey" && b.kapakUrl).map((b) => b.kapakUrl!) ;
  const yedekKapak = yapimlar.map((y) => y.afisUrl).filter(Boolean) as string[];

  // Yılbaşı maratonu: en çok bölümü olan yayındaki dizi
  const maratonYapim = [...yayinda].filter((y) => y.tur === "dizi").sort((a, b) => b.bolumSayisi - a.bolumSayisi)[0];
  const maratonBolum = maratonYapim ? bolumler.filter((b) => b.yapimSlug === maratonYapim.slug) : [];
  const maraton: Maraton | null = maratonYapim && maratonBolum.length > 1
    ? {
        ad: maratonYapim.ad, slug: maratonYapim.slug, ilkBolumId: maratonBolum[0].id, bolumSayisi: maratonBolum.length,
        toplamDk: Math.max(1, Math.round(maratonBolum.reduce((t, b) => t + b.sureSn, 0) / 60)), afisUrl: maratonYapim.afisUrl,
      }
    : null;

  const yapisal = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE.ad,
      alternateName: "parmakdizi.com",
      url: SITE.url,
      inLanguage: "tr-TR",
      description: SITE.aciklama,
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${SITE.url}/ara?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE.ad,
      url: SITE.url,
      logo: tamUrl("/ikon-512.png"),
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Parmak Dizi'deki diziler",
      itemListElement: yayinda.map((y, i) => ({ "@type": "ListItem", position: i + 1, url: tamUrl(`/dizi/${y.slug}`), name: y.ad })),
    },
  ];

  return (
    <>
      <YapisalVeri veri={yapisal} />
      <h1 className="sr-only">{SITE.ad}: Türkçe dikey animasyon dizileri izle</h1>
      <Sahne ogeler={sahne} />
      <div className="relative z-10 pt-10 sm:pt-14">
        <YilbasiKarti maraton={maraton} />
        <div className="mb-10 sm:mb-12"><TurCipleri turler={turler} /></div>
        <DevamSatiri bolumler={bolumler} />
        {yayinda.length > 0 && (
          <Satir baslik="Şu an en çok izlenenler" alt="Kısa bölümler, bir solukta biten hikâyeler">
            {yayinda.map((y, i) => <AfisKarti key={y.id} y={y} sira={i + 1} />)}
          </Satir>
        )}
        {yeniler.length > 0 && (
          <Satir baslik="Yeni bölümler" alt="Taze çıktı, ilk sen izle">
            {yeniler.map((b) => <BolumKarti key={b.id} b={b} ustYazi={`${b.yapimAd} · ${b.no}. Bölüm`} />)}
          </Satir>
        )}
        <ParmakKosesi />
        <SayfaReklami birim="yerel" className="mx-auto mb-12 max-w-[1500px] px-[var(--kenar)]" />
        <Tanitim kapaklar={tanitimKapaklari.length >= 3 ? tanitimKapaklari.slice(0, 3) : [...tanitimKapaklari, ...yedekKapak].slice(0, 3)} />
        {yakinda.length > 0 && (
          <Satir baslik="Çok yakında" alt="Listene ekle, çıkınca ilk sen haberdar ol">
            {yakinda.map((y) => <AfisKarti key={y.id} y={y} />)}
          </Satir>
        )}
        {turler.map((t) => {
          const l = yayinda.filter((y) => y.turler.includes(t));
          return l.length > 1 ? <Satir key={t} baslik={t}>{l.map((y) => <AfisKarti key={y.id} y={y} />)}</Satir> : null;
        })}
        <SiteTanitimi turler={turler} diziler={yayinda.map((y) => ({ ad: y.ad, slug: y.slug }))} />
      </div>
    </>
  );
}
