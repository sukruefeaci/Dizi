import type { Metadata } from "next";
import Link from "next/link";
import { YasalSayfa } from "@/components/yasal/YasalSayfa";
import { CerezTercihDugmesi } from "@/components/yasal/CerezBildirimi";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Çerez Politikası",
  description: `${SITE.ad} hangi çerezleri ve tarayıcı depolamasını kullanıyor? Tercihlerinizi nasıl değiştirebilirsiniz?`,
  alternates: { canonical: "/cerezler" },
};

export default function Cerezler() {
  return (
    <YasalSayfa ust="Yasal" baslik="Çerez Politikası" guncelleme="17 Aralık 2026">
      <p>
        Çerezler ve yerel depolama, bir sitenin tarayıcınıza küçük bilgiler kaydetmesini sağlar. {SITE.ad} bunları
        olabildiğince az kullanır. Bu sayfa neyi, neden kullandığımızı anlatır.
      </p>

      <h2>Tercihinizi değiştirin</h2>
      <p>Çerez tercihinizi istediğiniz zaman değiştirebilirsiniz:</p>
      <CerezTercihDugmesi />

      <h2>1. Zorunlu (her zaman açık)</h2>
      <p>Sitenin temel işlevleri için gereklidir ve sizi tanımlamaz. Tarayıcınızda saklanır, sunucumuza gönderilmez.</p>
      <table>
        <thead><tr><th>Ad</th><th>Amaç</th><th>Süre</th></tr></thead>
        <tbody>
          <tr><td><code>pd_liste</code></td><td>“Listem”e eklediğiniz yapımlar</td><td>Siz silene kadar</td></tr>
          <tr><td><code>pd_ilerleme</code></td><td>Bölümleri kaldığınız yerden sürdürmek</td><td>Siz silene kadar</td></tr>
          <tr><td><code>pd_tema</code></td><td>Açık/koyu tema tercihi</td><td>Siz silene kadar</td></tr>
          <tr><td><code>pd_cerez</code></td><td>Bu çerez tercihinin kendisi</td><td>Siz silene kadar</td></tr>
          <tr><td><code>pd_reklam_sayac</code>, <code>pd_kaydir_ipucu</code></td><td>Reklam sıklığı ve ilk kullanım ipucunun bir kez gösterilmesi</td><td>Siz silene kadar</td></tr>
          <tr><td><code>pd_oturum</code> (oturum deposu)</td><td>Aynı ziyaret içindeki sayfa geçişlerini anonim istatistikte birleştirmek</td><td>Sekme kapanınca silinir</td></tr>
        </tbody>
      </table>

      <h2>2. İstatistik</h2>
      <p>
        Ziyaret istatistikleri <strong>çerez kullanmadan</strong>, anonim olarak tutulur. Ayrıntılar{" "}
        <Link href="/gizlilik">Gizlilik Politikası</Link>’nda.
      </p>

      <h2>3. Reklam çerezleri (izninize bağlı)</h2>
      <p>
        Reklamlar etkinleştiğinde Google AdSense ve iş ortakları, reklamları kişiselleştirmek ve ölçmek için çerez
        yerleştirebilir (ör. <code>__gads</code>, <code>__gpi</code>, <code>IDE</code>). Bu çerezler yalnızca bildirimde
        “Kabul et” derseniz kullanılır. “Yalnızca gerekli” seçerseniz reklamlar kişiselleştirilmeden gösterilebilir.
      </p>

      <h2>Tarayıcıdan silme</h2>
      <p>
        Tarayıcınızın ayarlarından (Safari: Ayarlar → Safari → Geçmişi ve Web Sitesi Verilerini Temizle; Chrome:
        Ayarlar → Gizlilik → Tarama verilerini temizle) bu sitenin tüm verilerini silebilirsiniz. Bu durumda listeniz ve
        izleme ilerlemeniz de silinir.
      </p>
    </YasalSayfa>
  );
}
