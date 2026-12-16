import { tumBolumKartlari, vitrinYapimlari } from "@/lib/veri";
import { Vitrin } from "@/components/Vitrin";
import { Satir } from "@/components/Satir";
import { AfisKarti, BolumKarti } from "@/components/Kartlar";
import { DevamSatiri } from "@/components/DevamSatiri";

export const dynamic = "force-dynamic";

export default async function AnaSayfa() {
  const [yapimlar, bolumler] = await Promise.all([vitrinYapimlari(), tumBolumKartlari()]);
  const yayinda = yapimlar.filter((y) => y.durum === "yayinda");
  const one = yapimlar.find((y) => y.oneCikan && y.durum === "yayinda") ?? yayinda[0] ?? yapimlar[0];
  const ilkBolum = one && bolumler.find((b) => b.yapimSlug === one.slug);
  const yeniler = [...bolumler].sort((a, b) => b.tarih.localeCompare(a.tarih) || b.no - a.no).slice(0, 12);
  const turler = [...new Set(yayinda.flatMap((y) => y.turler))];

  if (!one)
    return (
      <div className="grid min-h-[70vh] place-items-center px-6 text-center">
        <div>
          <h1 className="baslik-buyuk text-4xl">Henüz içerik yok</h1>
          <p className="mt-3 text-soluk">Yönetim panelinden ilk diziyi ekleyin.</p>
        </div>
      </div>
    );

  return (
    <>
      <Vitrin y={one} izleHref={ilkBolum ? `/izle/${one.slug}/${ilkBolum.id}` : null} />
      <div className="relative z-10 -mt-6 space-y-2">
        <DevamSatiri bolumler={bolumler} />
        {yayinda.length > 0 && (
          <Satir baslik="Popüler diziler" alt="Kısa bölümler, bir solukta biten hikâyeler">
            {yayinda.map((y) => <AfisKarti key={y.id} y={y} />)}
          </Satir>
        )}
        {yeniler.length > 0 && (
          <Satir baslik="Yeni bölümler">
            {yeniler.map((b) => <BolumKarti key={b.id} b={b} ustYazi={`${b.yapimAd} · ${b.no}. Bölüm`} />)}
          </Satir>
        )}
        {yapimlar.some((y) => y.durum === "yakinda") && (
          <Satir baslik="Çok yakında">
            {yapimlar.filter((y) => y.durum === "yakinda").map((y) => <AfisKarti key={y.id} y={y} />)}
          </Satir>
        )}
        {turler.map((t) => {
          const l = yayinda.filter((y) => y.turler.includes(t));
          return l.length > 1 ? (
            <Satir key={t} baslik={t}>{l.map((y) => <AfisKarti key={y.id} y={y} />)}</Satir>
          ) : null;
        })}
      </div>
    </>
  );
}
