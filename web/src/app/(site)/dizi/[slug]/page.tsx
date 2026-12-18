import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { vitrinYapimlari, yapimGetir } from "@/lib/veri";
import { metaYazi } from "@/lib/meta";
import { DevamDugmesi } from "@/components/DevamDugmesi";
import { ListeDugmesi } from "@/components/ListeDugmesi";
import { HaberVerDugmesi } from "@/components/topluluk/HaberVerDugmesi";
import { PaylasDugmesi } from "@/components/PaylasDugmesi";
import { YapimSekmeleri } from "@/components/YapimSekmeleri";
import { EgikKart } from "@/components/EgikKart";
import { Ikon } from "@/components/Ikon";
import { YapisalVeri } from "@/components/seo/YapisalVeri";
import { SSS, type Soru } from "@/components/seo/SSS";
import { SayfaReklami } from "@/components/reklam/SayfaReklami";
import { SITE } from "@/lib/site";
import { isoSure, kisalt, tamUrl } from "@/lib/seo";
import { gorsel } from "@/lib/gorsel";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await yapimGetir((await params).slug);
  if (!s) notFound();
  const y = s.yapim;
  const tur = y.tur === "film" ? "animasyon filmi" : "animasyon dizisi";
  const aciklama = kisalt(y.ozet || y.slogan || `${y.ad}: ${y.yon === "dikey" ? "dikey " : ""}${tur}. ${SITE.ad}'de ücretsiz izle.`);
  const gorsel = y.kapakUrl ?? y.afisUrl;
  return {
    title: `${y.ad} izle · ${y.yon === "dikey" ? `Dikey ${tur}` : `${tur[0].toUpperCase()}${tur.slice(1)}`}`,
    description: aciklama,
    alternates: { canonical: `/dizi/${y.slug}` },
    openGraph: {
      type: y.tur === "film" ? "video.movie" : "video.tv_show",
      url: `/dizi/${y.slug}`,
      title: y.ad,
      description: y.slogan || aciklama,
      images: gorsel ? [{ url: gorsel, alt: y.ad }] : undefined,
    },
    twitter: { card: "summary_large_image", title: y.ad, description: y.slogan || aciklama, images: gorsel ? [gorsel] : undefined },
  };
}

export default async function YapimSayfasi({ params }: Props) {
  const slug = (await params).slug;
  const [s, hepsi] = await Promise.all([yapimGetir(slug), vitrinYapimlari()]);
  if (!s) notFound();
  const { yapim: y, bolumler } = s;
  const meta = metaYazi({ ...y, bolumSayisi: bolumler.length });
  const yakinda = y.durum === "yakinda";
  const toplamSn = bolumler.reduce((t, b) => t + b.sureSn, 0);
  const benzer = hepsi
    .filter((x) => x.slug !== y.slug)
    .map((x) => ({ x, puan: x.turler.filter((t) => y.turler.includes(t)).length }))
    .sort((a, b) => b.puan - a.puan)
    .map((a) => a.x)
    .slice(0, 10);

  const film = y.tur === "film";
  const dkYazi = toplamSn ? `${Math.max(1, Math.round(toplamSn / 60))} dakika` : "";
  const sorular: Soru[] = [
    [`${y.ad} nereden izlenir?`, `${y.ad}, ${SITE.ad}'de (parmakdizi.com) ücretsiz izlenebilir. Üyelik gerekmez; telefonda, tablette ve bilgisayarda tarayıcıdan açılır.`],
    ...(!film && bolumler.length ? [[`${y.ad} kaç bölüm?`, `${y.ad} şu an ${bolumler.length} bölümden oluşuyor${dkYazi ? ` ve toplam süresi yaklaşık ${dkYazi}` : ""}. Yeni bölümler yayınlandıkça bu sayfaya eklenir.`] as Soru] : []),
    ...(film && dkYazi ? [[`${y.ad} kaç dakika?`, `${y.ad} yaklaşık ${dkYazi} süren bir animasyon filmidir.`] as Soru] : []),
    [`${y.ad} konusu nedir?`, y.ozet || y.slogan || `${y.ad}, ${SITE.ad} yapımı bir animasyon ${film ? "filmidir" : "dizisidir"}.`],
    ...(y.turler.length ? [[`${y.ad} hangi türde?`, `${y.ad} ${y.turler.join(", ").toLocaleLowerCase("tr-TR")} türünde bir ${y.yon === "dikey" ? "dikey (9:16, telefon için çekilmiş) " : ""}animasyon ${film ? "filmidir" : "dizisidir"}. Yaş sınırı: ${y.yasSiniri}.`] as Soru] : []),
    [`${y.ad} ücretsiz mi?`, `Evet. ${y.ad} dahil ${SITE.ad}'deki tüm içerikler ücretsizdir; giderler reklamlarla karşılanır.`],
    ...(!film ? [[`${y.ad} yeni bölüm ne zaman?`, `Yeni bölüm yayınlanınca haberdar olmak için dizi sayfasındaki zil düğmesine dokunup bildirimleri açabilirsin.`] as Soru] : []),
  ];

  const url = tamUrl(`/dizi/${y.slug}`);
  const ilk = bolumler[0];
  const yapisal = [
    {
      "@context": "https://schema.org",
      "@type": y.tur === "film" ? "Movie" : "TVSeries",
      name: y.ad,
      url,
      description: y.ozet || y.slogan,
      image: [tamUrl(y.afisUrl), tamUrl(y.kapakUrl)].filter(Boolean),
      genre: ["Animasyon", ...y.turler],
      inLanguage: "tr-TR",
      contentRating: y.yasSiniri,
      isFamilyFriendly: ["genel", "7+"].includes(y.yasSiniri.toLowerCase()),
      ...(y.yil ? { datePublished: String(y.yil), startDate: String(y.yil) } : {}),
      ...(y.tur === "film"
        ? { duration: isoSure(toplamSn) }
        : {
            numberOfEpisodes: bolumler.length,
            numberOfSeasons: new Set(bolumler.map((b) => b.sezon)).size || undefined,
            episode: bolumler.map((b) => ({
              "@type": "TVEpisode",
              name: b.ad,
              episodeNumber: b.no,
              url: tamUrl(`/izle/${y.slug}/${b.id}`),
              ...(b.kapakUrl ? { image: tamUrl(b.kapakUrl) } : {}),
              ...(b.sureSn ? { timeRequired: isoSure(b.sureSn) } : {}),
            })),
          }),
      publisher: { "@type": "Organization", name: SITE.ad, url: SITE.url },
      ...(ilk && !yakinda
        ? { potentialAction: { "@type": "WatchAction", target: tamUrl(`/izle/${y.slug}/${ilk.id}`) } }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE.ad, item: SITE.url },
        { "@type": "ListItem", position: 2, name: y.tur === "film" ? "Filmler" : "Diziler", item: tamUrl(y.tur === "film" ? "/filmler" : "/diziler") },
        { "@type": "ListItem", position: 3, name: y.ad, item: url },
      ],
    },
  ];

  return (
    <>
      <YapisalVeri veri={yapisal} />
      <section data-tema="koyu"
        className="grenli relative mx-2 mt-2 overflow-hidden rounded-[30px] bg-[#0b0910] sm:mx-3 sm:mt-3 sm:rounded-[40px]">
        {/* Arka plan */}
        <img src={gorsel(y.afisUrl ?? y.kapakUrl, 828)} alt="" fetchPriority="high" className="absolute inset-x-0 top-0 h-[80svh] w-full object-cover object-top md:hidden [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]" />
        <img src={gorsel(y.kapakUrl ?? y.afisUrl, 256)} alt="" className="absolute -inset-10 hidden size-[calc(100%+80px)] max-w-none object-cover opacity-40 blur-[60px] saturate-150 md:block" />
        <div className="pointer-events-none absolute inset-0 hidden md:block">
          <div className="anim-damla absolute -right-[5%] -top-[20%] size-[50%] rounded-full isik [--i:var(--color-vurgu)] opacity-[.25]" />
          <div className="anim-damla absolute -bottom-[30%] left-[20%] size-[50%] rounded-full isik [--i:var(--color-mor)] opacity-[.30] [animation-delay:-7s]" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0910] via-[#0b0910]/50 to-transparent md:via-[#0b0910]/30" />

        <div className="relative z-[2] mx-auto grid max-w-[1500px] items-end gap-12 px-5 pb-10 pt-[58svh] sm:px-10 md:min-h-[640px] md:grid-cols-[auto_1fr] md:items-center md:pb-16 md:pt-32 lg:px-16">
          <div className="hidden md:block anim-belir">
            <EgikKart className="rounded-[28px]" derece={14}>
              <div className="relative w-[260px] overflow-hidden rounded-[28px] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.8)] ring-1 ring-white/15 lg:w-[300px]">
                <img src={gorsel(y.afisUrl ?? y.kapakUrl, 640)} alt={y.ad} className="aspect-[9/16] w-full object-cover" />
              </div>
            </EgikKart>
          </div>
          <div className="max-w-2xl text-white">
            <p className="anim-belir flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-vurgu-acik">
              <span className={`size-2 rounded-full ${yakinda ? "bg-mor-acik" : "bg-vurgu"}`} />
              {yakinda ? "Çok yakında" : y.tur === "film" ? "Film" : "Dizi"}
            </p>
            <h1 className={`baslik-dev anim-belir mt-3 text-[48px] [animation-delay:60ms] sm:text-[72px] lg:text-[88px] text-balance ${y.afisUrl ? "sr-only md:not-sr-only md:block" : ""}`}>{y.ad}</h1>
            <div className="anim-belir mt-5 flex flex-wrap items-center gap-2 [animation-delay:120ms]">
              <span className="cip !bg-white/15 font-bold">{y.yasSiniri}</span>
              {meta.map((m, i) => <span key={i} className="cip">{m}</span>)}
              {toplamSn > 0 && <span className="cip"><Ikon ad="saat" />{Math.max(1, Math.round(toplamSn / 60))} dk</span>}
            </div>
            {y.slogan && <p className="anim-belir mt-6 font-baslik text-[22px] font-semibold leading-snug tracking-[-0.02em] [animation-delay:180ms] sm:text-[28px]">{y.slogan}</p>}
            <p className="anim-belir mt-3 text-[15px] leading-relaxed text-white/70 [animation-delay:220ms] sm:text-[17px] line-clamp-4 md:line-clamp-none">{y.ozet}</p>
            <div className="anim-belir mt-8 flex flex-wrap items-center gap-3 [animation-delay:280ms]">
              {yakinda ? (
                <span className="dugme-cam cursor-default"><Ikon ad="zil" />Çok yakında</span>
              ) : (
                <DevamDugmesi slug={y.slug} bolumler={bolumler.map((b) => ({ id: b.id, no: b.no }))} />
              )}
              <ListeDugmesi slug={y.slug} yuvarlak />
              <HaberVerDugmesi /><PaylasDugmesi baslik={y.ad} slug={y.slug} film={y.tur === "film"} />
            </div>
          </div>
        </div>
      </section>

      <SayfaReklami birim="serit" className="mt-6 px-[var(--kenar)]" />
      <YapimSekmeleri
        yapim={{ slug: y.slug, ad: y.ad, yon: y.yon, tur: y.tur, durum: y.durum, turler: y.turler, yil: y.yil, yasSiniri: y.yasSiniri, ozet: y.ozet }}
        bolumler={bolumler}
        benzer={benzer}
      />
      <SSS baslik={`${y.ad} hakkında sık sorulanlar`} sorular={sorular} className="mt-14" />
      <SayfaReklami birim="kutu" className="mt-12 px-[var(--kenar)]" />
    </>
  );
}
