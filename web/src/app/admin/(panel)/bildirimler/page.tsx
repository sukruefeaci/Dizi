import { adminGerekli } from "@/lib/oturum";
import { aboneSayisi } from "@/lib/topluluk";
import { tumBolumKartlari } from "@/lib/veri";
import { tamUrl } from "@/lib/seo";
import { BildirimFormu, type BildirimSecenegi } from "@/components/admin/BildirimFormu";

export const dynamic = "force-dynamic";

export default async function Bildirimler() {
  await adminGerekli();
  const [sayi, bolumler] = await Promise.all([aboneSayisi(), tumBolumKartlari()]);
  const secenekler: BildirimSecenegi[] = [...bolumler]
    .sort((a, b) => b.tarih.localeCompare(a.tarih) || b.no - a.no)
    .slice(0, 30)
    .map((b) => ({ ad: b.ad, no: b.no, yapimAd: b.yapimAd, url: `/izle/${b.yapimSlug}/${b.id}`, gorsel: tamUrl(b.kapakUrl) ?? null }));
  return (
    <>
      <h1 className="text-[32px] font-semibold tracking-[-0.025em]">Bildirimler</h1>
      <p className="mt-1 text-[15px] text-soluk">
        “Yeni bölüm gelince haber ver” diyen izleyicilere telefon/bilgisayar bildirimi gönderin. Yeni bölüm yayınladıktan sonra buradan duyurun; sık göndermeyin (haftada birkaç kez yeterli).
      </p>
      <div className="a-kart mt-6 flex items-center gap-4">
        <span className="text-[40px] font-semibold tabular-nums tracking-[-0.03em]">{sayi.toLocaleString("tr-TR")}</span>
        <span className="text-[15px] text-soluk">abone cihaz<br />(iPhone’da yalnızca siteyi ana ekrana ekleyenler abone olabilir)</span>
      </div>
      <BildirimFormu bolumler={secenekler} />
    </>
  );
}
