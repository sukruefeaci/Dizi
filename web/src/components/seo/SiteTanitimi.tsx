import Link from "next/link";
import { SITE } from "@/lib/site";
import { SSS } from "./SSS";
import { turHref } from "@/lib/turler";

/** Ana sayfanın altındaki "Parmak Dizi nedir?" metni ve genel sık sorulanlar. */
export function SiteTanitimi({ turler, diziler }: { turler: string[]; diziler: { ad: string; slug: string }[] }) {
  return (
    <>
      <section className="mx-auto mt-20 max-w-[1500px] px-[var(--kenar)] sm:mt-24">
        <div className="max-w-3xl">
          <h2 className="baslik-orta text-[23px] sm:text-[28px]">{SITE.ad} nedir?</h2>
          <div className="mt-3 space-y-3 text-[15px] leading-[1.75] text-soluk">
            <p>
              {SITE.ad}, telefon için çekilmiş <strong className="text-metin">Türkçe dikey animasyon dizilerini</strong> ve kısa
              animasyon filmlerini ücretsiz izleyebileceğin bir platform. Bölümler 9:16 dikey kadrajda, birkaç dakikalık;
              telefonu çevirmeden tam ekran izlersin, bir bölüm bitince parmağını yukarı kaydırınca sıradaki başlar.
            </p>
            <p>
              Üyelik gerekmez. Kaldığın yeri cihazın hatırlar, beğendiklerini Listem’e eklersin, istersen yeni bölüm
              çıkınca bildirim alırsın. Siteyi “Ana ekrana ekle” ile uygulama gibi de kullanabilirsin.
            </p>
            {diziler.length > 0 && (
              <p>
                Şu an yayında:{" "}
                {diziler.map((d, i) => (
                  <span key={d.slug}>{i > 0 && ", "}<Link href={`/dizi/${d.slug}`} className="font-semibold text-metin underline decoration-cizgi underline-offset-4 hover:text-vurgu">{d.ad}</Link></span>
                ))}
                {turler.length > 0 && <>. Türler: {turler.map((t, i) => (
                  <span key={t}>{i > 0 && ", "}<Link href={turHref(t)} className="underline decoration-cizgi underline-offset-4 hover:text-vurgu">{t.toLocaleLowerCase("tr-TR")}</Link></span>
                ))}</>}.
              </p>
            )}
          </div>
        </div>
      </section>
      <SSS className="mt-12" sorular={[
        ["Dikey dizi nedir?", "Dikey dizi, telefon ekranına göre 9:16 oranında, dik çekilen kısa bölümlü dizidir. Telefonu yan çevirmeden tam ekran izlenir; bölümler genelde birkaç dakika sürer."],
        [`${SITE.ad} ücretsiz mi?`, `Evet. ${SITE.ad}'deki tüm dizi ve filmler ücretsizdir, üyelik istemez. Giderler bölüm öncesi kısa reklamlarla karşılanır.`],
        ["Uygulama indirmem gerekiyor mu?", "Hayır. Site tarayıcıda çalışır. İstersen Safari'de Paylaş → “Ana Ekrana Ekle” ya da Chrome menüsünden “Ana ekrana ekle” ile uygulama gibi kullanabilirsin."],
        ["Yeni bölümlerden nasıl haberdar olurum?", "Ana sayfadaki “Haber ver” ya da dizi sayfasındaki zil düğmesiyle bildirimleri açabilirsin. iPhone'da bunun için önce siteyi ana ekrana eklemen gerekir."],
        ["Kendi dizimi yayınlayabilir miyim?", "Dikey animasyon üretiyorsan İletişim sayfasından “İş birliği” konusuyla yaz; birlikte yayınlamayı konuşalım."],
      ]} />
    </>
  );
}
