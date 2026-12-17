import type { Metadata } from "next";
import Link from "next/link";
import { YasalSayfa } from "@/components/yasal/YasalSayfa";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Gizlilik Politikası",
  description: `${SITE.ad} hangi verileri topluyor, nasıl kullanıyor ve haklarınız neler? KVKK kapsamında aydınlatma metni.`,
  alternates: { canonical: "/gizlilik" },
};

const site = SITE.url.replace(/^https?:\/\//, "");

export default function Gizlilik() {
  return (
    <YasalSayfa ust="Yasal" baslik="Gizlilik Politikası" guncelleme="17 Aralık 2026">
      <p>
        Bu metin, <strong>{SITE.ad}</strong> ({site}) olarak sitemizi ziyaret ettiğinizde hangi bilgilerin işlendiğini,
        neden işlendiğini ve bu konudaki haklarınızı açıklar. 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK)
        kapsamında aydınlatma metni niteliğindedir.
      </p>
      <p>Kısaca: <strong>üyelik yok, şifre yok, izinsiz e-posta yok.</strong> Sizi tanımadan, olabildiğince az veriyle çalışırız.</p>

      <h2>1. Veri sorumlusu</h2>
      <p>
        Veri sorumlusu {SITE.ad}’dir. Bu politika veya kişisel verilerinizle ilgili her soru için{" "}
        <Link href="/iletisim">iletişim sayfasındaki</Link> formu kullanabilirsiniz.
      </p>

      <h2>2. Hangi verileri işliyoruz?</h2>
      <h3>a) Sitede gezinirken (anonim istatistik)</h3>
      <p>Hangi sayfaların ve bölümlerin ilgi gördüğünü anlamak için şu bilgileri kaydederiz:</p>
      <ul>
        <li>Ziyaret edilen sayfa ve ziyaret zamanı,</li>
        <li>Sitemize hangi siteden geldiğiniz (ör. Instagram, Google) ve varsa kampanya etiketi,</li>
        <li>Yaklaşık konum (yalnızca ülke ve şehir; IP adresinden tahmin edilir),</li>
        <li>Cihaz türü (telefon/bilgisayar), tarayıcı ve işletim sistemi,</li>
        <li>Bir bölümün ne kadarının izlendiği.</li>
      </ul>
      <p>
        <strong>IP adresinizi saklamayız.</strong> Aynı gün içindeki ziyaretleri birbirine bağlayabilmek için IP adresi ve
        tarayıcı bilgisinden, her gün değişen ve geri çevrilemeyen bir özet (rastgele görünen kısa bir kod) üretilir.
        Bu kod sizi kişisel olarak tanımlamaz ve ertesi gün geçerliliğini yitirir. Bu istatistik için çerez kullanılmaz.
      </p>

      <h3>b) Cihazınızda saklananlar</h3>
      <p>
        “Listem”, izleme ilerlemeniz ve tema tercihiniz (açık/koyu) yalnızca <strong>sizin tarayıcınızda</strong> (yerel
        depolama) tutulur, sunucularımıza gönderilmez. Tarayıcı verilerini sildiğinizde bunlar da silinir. Ayrıntılar
        için <Link href="/cerezler">Çerez Politikası</Link>’na bakın.
      </p>

      <h3>c) Bize yazdığınızda</h3>
      <p>
        İletişim formunu kullanırsanız adınız, e-posta adresiniz ve mesajınız yalnızca size cevap verebilmek için
        saklanır. Bu bilgiler pazarlama amacıyla kullanılmaz ve üçüncü kişilerle paylaşılmaz. “Parmak’a yaz” konusunda
        mesajınızın paylaşılmasına ayrıca izin verirseniz, mesajınız yalnızca <strong>adınızla</strong> (soyadınız ve
        e-postanız olmadan) ana sayfadaki “İzleyicilerden” köşesinde yayınlanabilir; izni geri çekmek için bize yazmanız yeterli.
      </p>

      <h3>ç) Oylamalar</h3>
      <p>
        “Sıradaki diziyi sen seç” oylamasında aynı kişinin tekrar oy vermesini önlemek için IP adresiniz ve tarayıcı
        bilginizden tek yönlü bir özet (karma değer) üretilir. IP adresinizin kendisi saklanmaz; bu özetten geri elde edilemez
        ve sizi tanımlamak için kullanılmaz.
      </p>

      <h3>d) Yeni bölüm bildirimleri</h3>
      <p>
        “Haber ver” düğmesiyle bildirimleri açarsanız, tarayıcınızın bildirim hizmetinin (ör. Google, Apple, Mozilla)
        verdiği abonelik adresi ve şifreleme anahtarları saklanır; ad, e-posta veya telefon numarası istenmez. Bildirimleri
        istediğiniz an aynı düğmeden ya da tarayıcı ayarlarından kapatabilirsiniz; kapattığınızda abonelik silinir.
      </p>

      <h2>3. Reklamlar</h2>
      <p>
        {SITE.ad} ücretsizdir ve giderlerini reklamlarla karşılar. Sitede <strong>Adsterra</strong> ve ileride{" "}
        <strong>Google AdSense</strong> gibi üçüncü taraf reklam hizmetleri kullanılabilir. Reklamlar, sitemizden yalıtılmış
        ayrı bir çerçevede çalışır; reklam kodu sitemizdeki verilerinize (listeniz, izleme ilerlemeniz) erişemez. Bu hizmetler, size ilgi alanınıza uygun reklamlar gösterebilmek için
        çerez veya benzeri teknolojiler kullanabilir.
      </p>
      <ul>
        <li>Google dahil üçüncü taraf sağlayıcılar, kullanıcıların bu siteye ve diğer sitelere yaptığı önceki ziyaretlere dayalı reklamlar göstermek için çerezleri kullanır.</li>
        <li>Google’ın reklam çerezlerini kullanması, Google ve iş ortaklarının bu siteye ve/veya internetteki diğer sitelere yaptığınız ziyaretlere göre size reklam sunmasını sağlar.</li>
        <li>Kişiselleştirilmiş reklamları <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google Reklam Ayarları</a> sayfasından kapatabilirsiniz. Diğer sağlayıcıların çerezlerini <a href="https://www.aboutads.info/choices" target="_blank" rel="noopener noreferrer">aboutads.info</a> üzerinden yönetebilirsiniz.</li>
        <li>Adsterra’nın gizlilik politikası: <a href="https://adsterra.com/privacy-policy/" target="_blank" rel="noopener noreferrer">adsterra.com/privacy-policy</a>.</li>
        <li>Google’ın verileri nasıl kullandığı hakkında: <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">Google iş ortağı siteleri politikası</a>.</li>
      </ul>
      <p>Reklamlar ve reklam çerezleri yalnızca çerez bildiriminde “Kabul et” dediğinizde yüklenir. “Yalnızca gerekli” seçerseniz reklam gösterilmez.</p>

      <h2>4. Verileri neden işliyoruz? (Hukuki sebep)</h2>
      <ul>
        <li><strong>Sitenin çalışması ve güvenliği:</strong> kötüye kullanımı önlemek, hataları gidermek (KVKK m.5/2-f, meşru menfaat).</li>
        <li><strong>Anonim istatistik:</strong> hangi içeriğin beğenildiğini anlayıp siteyi geliştirmek (meşru menfaat).</li>
        <li><strong>İletişim:</strong> mesajınıza cevap vermek (m.5/2-c ve f).</li>
        <li><strong>Reklam çerezleri:</strong> yalnızca açık rızanızla (m.5/1).</li>
      </ul>

      <h2>5. Verileri kimlerle paylaşıyoruz?</h2>
      <p>Verilerinizi satmayız. Sitenin çalışması için şu hizmet sağlayıcılardan yararlanırız; veriler onların sunucularında işlenebilir:</p>
      <table>
        <thead><tr><th>Hizmet</th><th>Ne için</th></tr></thead>
        <tbody>
          <tr><td>Vercel</td><td>Sitenin barındırılması ve görsellerin sunulması</td></tr>
          <tr><td>Neon</td><td>Veritabanı (istatistik ve iletişim mesajları)</td></tr>
          <tr><td>Bunny.net</td><td>Video yayını</td></tr>
          <tr><td>Adsterra</td><td>Reklam gösterimi (izin verirseniz)</td></tr>
          <tr><td>Google (AdSense)</td><td>Reklam gösterimi (ileride, izin verirseniz)</td></tr>
        </tbody>
      </table>
      <p>
        Bu sağlayıcıların bir kısmı yurt dışında bulunduğundan, verileriniz KVKK m.9 kapsamında yurt dışına
        aktarılabilir. Yasal zorunluluk hâlinde yetkili kurumlarla da paylaşılabilir.
      </p>

      <h2>6. Ne kadar süre saklıyoruz?</h2>
      <ul>
        <li>Anonim ziyaret istatistikleri: en fazla 2 yıl,</li>
        <li>İletişim mesajları: konu sonuçlandıktan sonra en fazla 1 yıl.</li>
      </ul>

      <h2>7. Haklarınız</h2>
      <p>KVKK m.11 uyarınca; verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, düzeltilmesini veya silinmesini isteme, işlemeye itiraz etme ve zarara uğramanız hâlinde tazminat talep etme haklarına sahipsiniz. Talepleriniz için <Link href="/iletisim">bize yazın</Link>; en geç 30 gün içinde cevap veririz.</p>

      <h2>8. Çocuklar</h2>
      <p>Sitemizdeki her yapımın yaş sınırı belirtilir. 13 yaşından küçükler iletişim formunu ebeveyn izniyle kullanmalıdır. Bilerek çocuklardan kişisel veri toplamayız.</p>

      <h2>9. Değişiklikler</h2>
      <p>Bu politikayı zaman zaman güncelleyebiliriz. Güncel hâli her zaman bu sayfadadır; üstteki tarih son değişikliği gösterir.</p>
    </YasalSayfa>
  );
}
