import Link from "next/link";
import { ARALIKLAR, istatistikler, type Ozet } from "@/lib/istatistikVeri";
import { CubukGrafik, KalmaGrafigi } from "@/components/istatistik/Grafikler";

export const dynamic = "force-dynamic";

const sayi = (v: number, k = 0) => v.toLocaleString("tr-TR", { maximumFractionDigits: k });
const yuzde = (v: number) => `%${sayi(v * 100)}`;
const sure = (sn: number) => (sn < 60 ? `${sayi(sn)} sn` : `${Math.floor(sn / 60)}dk ${Math.round(sn % 60)}sn`);
const ulkeAdi = (() => {
  const d = new Intl.DisplayNames(["tr"], { type: "region" });
  return (k: string) => { try { return d.of(k) ?? k; } catch { return k; } };
})();
const BAYRAK = (k: string) => (/^[A-Z]{2}$/.test(k) ? String.fromCodePoint(...[...k].map((c) => 0x1f1a5 + c.charCodeAt(0))) : "🌐");

function Degisim({ simdi, once, ters }: { simdi: number; once: number; ters?: boolean }) {
  if (!once && !simdi) return null;
  if (!once) return <span className="text-[12px] font-semibold text-soluk">yeni</span>;
  const d = (simdi - once) / once;
  if (Math.abs(d) < 0.005) return <span className="text-[12px] font-semibold text-soluk">→ aynı</span>;
  const iyi = ters ? d < 0 : d > 0;
  return <span className={`text-[12px] font-semibold ${iyi ? "text-yesil" : "text-kirmizi"}`}>{d > 0 ? "▲" : "▼"} {yuzde(Math.abs(d))}</span>;
}

function Kutucuk({ ad, deger, aciklama, simdi, once, ters }: { ad: string; deger: string; aciklama?: string; simdi: number; once: number; ters?: boolean }) {
  return (
    <div className="a-kart" title={aciklama}>
      <p className="text-[13px] text-soluk">{ad}</p>
      <p className="mt-1 whitespace-nowrap text-[23px] font-semibold tracking-[-0.02em] tabular-nums sm:text-[28px]">{deger}</p>
      <p className="mt-0.5"><Degisim simdi={simdi} once={once} ters={ters} /></p>
    </div>
  );
}

function Liste({ baslik, satirlar, bos = "Henüz veri yok.", ad = (x: string) => x }: {
  baslik: string; satirlar: { ad: string; ziyaretci: number; goruntuleme: number }[]; bos?: string; ad?: (x: string) => React.ReactNode;
}) {
  const maks = Math.max(1, ...satirlar.map((s) => s.ziyaretci));
  return (
    <section className="a-kart">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[17px] font-semibold">{baslik}</h2>
        <span className="text-[12px] text-soluk-2">ziyaretçi</span>
      </div>
      <ul className="mt-3 space-y-2.5">
        {satirlar.map((s) => (
          <li key={s.ad} title={`${sayi(s.ziyaretci)} ziyaretçi · ${sayi(s.goruntuleme)} görüntüleme`}>
            <div className="flex items-center justify-between gap-3 text-[14px]">
              <span className="min-w-0 truncate">{ad(s.ad)}</span>
              <span className="shrink-0 font-medium tabular-nums">{sayi(s.ziyaretci)}</span>
            </div>
            <div className="mt-1 h-1 overflow-hidden rounded-full bg-yuzey-2">
              <div className="h-full rounded-full" style={{ width: `${(s.ziyaretci / maks) * 100}%`, background: "var(--t-grafik)" }} />
            </div>
          </li>
        ))}
        {!satirlar.length && <li className="py-4 text-center text-[13.5px] text-soluk">{bos}</li>}
      </ul>
    </section>
  );
}

export default async function Istatistik({ searchParams }: { searchParams: Promise<{ aralik?: string }> }) {
  const { aralik } = await searchParams;
  const gun = ARALIKLAR.find((a) => String(a.gun) === aralik)?.gun ?? 7;
  const v = await istatistikler(gun);
  const s: Ozet = v.simdi, o: Ozet = v.once;
  const onceAd = gun === 1 ? "önceki 24 saate" : `önceki ${gun} güne`;

  // Dizi hunisi: her bölümü izleyen kişi sayısı, ilk bölüme oranla
  const diziler = [...new Set(v.bolumler.map((b) => b.slug))].map((slug) => {
    const l = v.bolumler.filter((b) => b.slug === slug);
    return { slug, ad: l[0].yapim, bolumler: l };
  }).filter((d) => d.bolumler.some((b) => b.izleyici > 0));

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-semibold tracking-[-0.025em]">İstatistik</h1>
          <p className="mt-1 text-[14px] text-soluk">Çerezsiz, anonim ölçüm. Kendi (admin) ziyaretlerin ve robotlar sayılmaz. Değişimler {onceAd} göre.</p>
        </div>
        <nav className="flex rounded-full bg-yuzey-2 p-1 text-[14px]">
          {ARALIKLAR.map((a) => (
            <Link key={a.gun} href={`/admin/istatistik?aralik=${a.gun}`} scroll={false}
              className={`rounded-full px-4 py-1.5 font-medium transition ${a.gun === gun ? "bg-vurgu text-white" : "text-soluk hover:text-metin"}`}>{a.ad}</Link>
          ))}
        </nav>
      </div>

      {/* Canlı */}
      <div className="a-kart mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
        <p className="flex items-center gap-2.5 text-[15px] font-semibold">
          <span className="relative flex size-2.5">
            {v.canli.kisi > 0 && <span className="absolute inline-flex size-full animate-ping rounded-full bg-yesil opacity-75" />}
            <span className={`relative inline-flex size-2.5 rounded-full ${v.canli.kisi > 0 ? "bg-yesil" : "bg-soluk-2"}`} />
          </span>
          Şu an sitede: <span className="tabular-nums">{sayi(v.canli.kisi)}</span> kişi
        </p>
        {v.canli.sayfalar.length > 0 && (
          <p className="min-w-0 truncate text-[13.5px] text-soluk">
            {v.canli.sayfalar.map((p) => `${p.yol} (${p.kisi})`).join(" · ")}
          </p>
        )}
        <span className="ml-auto text-[12px] text-soluk-2">son 5 dakika</span>
      </div>

      {/* Özet kutucukları */}
      <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Kutucuk ad="Ziyaretçi" deger={sayi(s.ziyaretci)} simdi={s.ziyaretci} once={o.ziyaretci} aciklama="Gün içinde tekil kişi sayısı" />
        <Kutucuk ad="Sayfa görüntüleme" deger={sayi(s.goruntuleme)} simdi={s.goruntuleme} once={o.goruntuleme} />
        <Kutucuk ad="Ort. ziyaret süresi" deger={sure(s.ortSure)} simdi={s.ortSure} once={o.ortSure} />
        <Kutucuk ad="Hemen çıkma" deger={yuzde(s.cikma)} simdi={s.cikma} once={o.cikma} ters aciklama="Tek sayfa görüp çıkan ziyaretlerin oranı (düşük olması iyi)" />
        <Kutucuk ad="Bölüm izleme" deger={sayi(s.baslatma)} simdi={s.baslatma} once={o.baslatma} aciklama="En az 3 saniye oynatılan bölüm sayısı" />
        <Kutucuk ad="İzleyici" deger={sayi(s.izleyici)} simdi={s.izleyici} once={o.izleyici} aciklama="En az bir bölüm izleyen tekil kişi" />
        <Kutucuk ad="Toplam izleme" deger={`${sayi(s.izlenenDk)} dk`} simdi={s.izlenenDk} once={o.izlenenDk} />
        <Kutucuk ad="Bölümü bitirme" deger={yuzde(s.tamamlama)} simdi={s.tamamlama} once={o.tamamlama} aciklama="Videonun %90'ına ulaşan izlemelerin oranı" />
      </div>

      {/* Zaman çizelgesi */}
      <section className="a-kart mt-4">
        <h2 className="text-[17px] font-semibold">{gun === 1 ? "Saat saat ziyaretçi" : "Gün gün ziyaretçi"}</h2>
        <div className="mt-6">
          <CubukGrafik birim="ziyaretçi" yukseklik={210}
            veri={v.cizelge.map((c) => ({ etiket: c.etiket, deger: c.ziyaretci, ipucu: `${sayi(c.goruntuleme)} görüntüleme` }))} />
        </div>
        <details className="mt-4 text-[13.5px]">
          <summary className="cursor-pointer text-soluk hover:text-metin">Tablo olarak gör</summary>
          <table className="mt-3 w-full text-left tabular-nums">
            <thead className="text-soluk"><tr><th className="py-1 font-medium">{gun === 1 ? "Saat" : "Gün"}</th><th className="font-medium">Ziyaretçi</th><th className="font-medium">Görüntüleme</th></tr></thead>
            <tbody>{v.cizelge.map((c) => <tr key={c.anahtar} className="border-t border-cizgi"><td className="py-1">{c.etiket}</td><td>{sayi(c.ziyaretci)}</td><td>{sayi(c.goruntuleme)}</td></tr>)}</tbody>
          </table>
        </details>
      </section>

      {/* Kaynaklar ve sayfalar */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Liste baslik="Nereden geliyorlar?" satirlar={v.kaynak} />
        <Liste baslik="En çok gezilen sayfalar" satirlar={v.yol} ad={(y) => <a href={y} target="_blank" className="hover:underline">{y}</a>} />
      </div>

      {/* Paylaşım */}
      <section className="a-kart mt-4">
        <h2 className="text-[17px] font-semibold">Paylaşım: izleyiciler arkadaşlarına ne kadar izletiyor?</h2>
        <p className="mt-0.5 text-[13.5px] text-soluk">Bölüm sonu kartı, oynatıcı ve dizi sayfasındaki paylaş düğmeleri. “Gelen”, paylaşılan linke tıklayıp siteye gelen kişidir.</p>
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            ["Paylaşma", sayi(v.paylasim.adet), `${sayi(v.paylasim.kisi)} kişi paylaştı`],
            ["Paylaşımdan gelen", sayi(v.paylasim.gelen), "linke tıklayıp gelen kişi"],
            ["Gelip izleyen", sayi(v.paylasim.izleyen), v.paylasim.gelen ? `gelenlerin ${yuzde(v.paylasim.izleyen / v.paylasim.gelen)}’i` : "—"],
            ["Paylaşım başına gelen", v.paylasim.adet ? sayi(v.paylasim.gelen / v.paylasim.adet, 1) : "—", "1’in üstü: her paylaşım birden fazla kişi getiriyor"],
          ].map(([ad, deger, alt]) => (
            <div key={ad} className="rounded-2xl bg-yuzey-2 p-3">
              <p className="text-[12.5px] text-soluk">{ad}</p>
              <p className="mt-0.5 text-[24px] font-semibold tabular-nums">{deger}</p>
              <p className="text-[12px] text-soluk">{alt}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {([
            ["Hangi uygulamayla?", v.paylasim.kanal, (k: string) => ({ wa: "WhatsApp", ps: "Paylaş menüsü", kp: "Link kopyalama" })[k] ?? k],
            ["Nereden paylaşıldı?", v.paylasim.yer, (k: string) => ({ son: "Bölüm sonu kartı", oyn: "Oynatıcıdaki düğme", dz: "Dizi sayfası" })[k] ?? k],
            ["En çok paylaşılan", v.paylasim.yapim, (k: string) => k],
          ] as const).map(([baslik, satirlar, ad]) => {
            const maks = Math.max(1, ...satirlar.map((x) => x.adet));
            return (
              <div key={baslik}>
                <h3 className="text-[14px] font-semibold">{baslik}</h3>
                <ul className="mt-2 space-y-2">
                  {satirlar.map((x) => (
                    <li key={x.ad}>
                      <div className="flex justify-between text-[13.5px]"><span className="truncate">{ad(x.ad)}</span><span className="tabular-nums">{sayi(x.adet)}</span></div>
                      <div className="mt-1 h-1 overflow-hidden rounded-full bg-yuzey-2"><div className="h-full rounded-full" style={{ width: `${(x.adet / maks) * 100}%`, background: "var(--t-grafik)" }} /></div>
                    </li>
                  ))}
                  {!satirlar.length && <li className="py-2 text-[13px] text-soluk">Henüz paylaşım yok.</li>}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* İzleme */}
      <section className="a-kart mt-4">
        <h2 className="text-[17px] font-semibold">İzleyiciler bölümün neresinde ayrılıyor?</h2>
        <p className="mt-0.5 text-[13.5px] text-soluk">Eğri, videonun her noktasına ulaşan izleyici oranını gösterir. Ani düşüş olan yer, izleyicinin sıkıldığı andır.</p>
        <div className="mt-5"><KalmaGrafigi bolumler={v.bolumler} /></div>
      </section>

      {diziler.map((d) => {
        const ilk = Math.max(1, d.bolumler[0]?.izleyici ?? 1);
        return (
          <section key={d.slug} className="a-kart mt-4">
            <h2 className="text-[17px] font-semibold">{d.ad}: kaç kişi sonraki bölüme geçiyor?</h2>
            <p className="mt-0.5 text-[13.5px] text-soluk">Her bölümü izleyen kişi sayısı. Yüzde, 1. bölümü izleyenlere oranıdır.</p>
            <div className="mt-6">
              <CubukGrafik birim="izleyici" yukseklik={170} etiketAraligi={1}
                veri={d.bolumler.map((b) => ({ etiket: `${b.no}.`, deger: b.izleyici, ipucu: `${b.ad} · 1. bölüme göre ${yuzde(b.izleyici / ilk)}` }))} />
            </div>
          </section>
        );
      })}

      <section className="a-kart mt-4 overflow-x-auto">
        <h2 className="text-[17px] font-semibold">Bölümler</h2>
        <table className="mt-3 w-full min-w-[640px] text-left text-[14px] tabular-nums">
          <thead className="text-[12.5px] text-soluk">
            <tr><th className="py-2 font-medium">Bölüm</th><th className="font-medium">İzleme</th><th className="font-medium">İzleyici</th><th className="font-medium">Ort. izlenen</th><th className="font-medium">Bitirme</th><th className="font-medium">Toplam süre</th></tr>
          </thead>
          <tbody>
            {v.bolumler.map((b) => (
              <tr key={b.id} className="border-t border-cizgi">
                <td className="py-2.5 pr-3"><p className="font-medium">{b.no}. {b.ad}</p><p className="text-[12.5px] text-soluk">{b.yapim}</p></td>
                <td>{sayi(b.baslatma)}</td>
                <td>{sayi(b.izleyici)}</td>
                <td>{b.baslatma ? `%${sayi(b.ortYuzde)}` : "—"}</td>
                <td>{b.baslatma ? yuzde(b.tamamlama) : "—"}</td>
                <td>{b.izlenenDk ? `${sayi(b.izlenenDk)} dk` : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Kitle */}
      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Liste baslik="Ülkeler" satirlar={v.ulke} ad={(k) => `${BAYRAK(k)} ${ulkeAdi(k)}`} bos="Konum yalnızca canlı sitede görünür." />
        <Liste baslik="Şehirler" satirlar={v.sehir} bos="Konum yalnızca canlı sitede görünür." />
        <Liste baslik="Kampanyalar (utm)" satirlar={v.kampanya} bos="Linklerine ?utm_campaign=… ekleyince burada görünür." />
        <Liste baslik="Cihaz" satirlar={v.cihaz} />
        <Liste baslik="Tarayıcı / uygulama" satirlar={v.tarayici} />
        <Liste baslik="İşletim sistemi" satirlar={v.isletim} />
      </div>

      <section className="a-kart mt-4 text-[14px] leading-relaxed text-soluk">
        <h2 className="text-[17px] font-semibold text-metin">💡 Paylaşımlarını ayrı ayrı ölç</h2>
        <p className="mt-1">
          Instagram biyografine ya da bir gönderiye link koyarken sonuna etiket ekle; hangisinin ziyaretçi getirdiğini “Kampanyalar” kutusunda görürsün:
        </p>
        <code className="mt-2 block break-all rounded-xl bg-yuzey-2 px-3 py-2 text-[13px] text-metin">parmakdizi.com/?utm_source=instagram&amp;utm_campaign=bio</code>
      </section>
    </>
  );
}
