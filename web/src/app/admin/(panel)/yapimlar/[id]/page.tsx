import Link from "next/link";
import { notFound } from "next/navigation";
import { adminYapim } from "@/lib/adminVeri";
import { YapimFormu } from "@/components/admin/YapimFormu";
import { DurumRozeti } from "@/components/admin/Rozet";
import { bolumDurumDegistir, yapimSil } from "@/app/admin/islemler";
import { SilDugmesi } from "@/components/admin/SilDugmesi";
import { sureYaz } from "@/lib/veri";
import { otomatikKapak } from "@/lib/kaynak";

const kaynakAdi = { bunny: "Bunny", youtube: "YouTube", vimeo: "Vimeo", link: "Bağlantı" };

export default async function YapimDuzenle({ params }: { params: Promise<{ id: string }> }) {
  const v = await adminYapim(Number((await params).id));
  if (!v) notFound();
  const { yapim: y, bolumler } = v;
  const film = y.tur === "film";
  return (
    <>
      <Link href="/admin/yapimlar" className="text-[14px] text-[#0066cc]">‹ Diziler ve filmler</Link>
      <div className="mt-2 mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[32px] font-semibold tracking-[-0.025em]">{y.ad}</h1>
        {y.durum !== "taslak" && <Link href={`/dizi/${y.slug}`} target="_blank" className="a-ikincil">Sitede gör ↗</Link>}
      </div>

      <div className="a-kart mb-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-[19px] font-semibold">{film ? "Film videosu" : "Bölümler"}</h2>
            <p className="text-[13px] text-[#6e6e73]">
              {film ? "Filmin videosunu tek bir bölüm olarak ekleyin." : `${bolumler.length} bölüm`}
            </p>
          </div>
          {(!film || bolumler.length === 0) && (
            <Link href={`/admin/yapimlar/${y.id}/bolum/yeni`} className="a-birincil">{film ? "Video ekle" : "Bölüm ekle"}</Link>
          )}
        </div>
        <ul className="mt-4 divide-y divide-black/5">
          {bolumler.map((b) => {
            const kapak = b.kapakUrl ?? otomatikKapak(b.kaynakTur, b.kaynak);
            return (
              <li key={b.id} className="flex items-center gap-4 py-3">
                <div className={`shrink-0 overflow-hidden rounded-lg bg-black/5 ${y.yon === "dikey" ? "h-16 aspect-[9/16]" : "h-12 aspect-video"}`}>
                  {kapak && <img src={kapak} alt="" className="size-full object-cover" />}
                </div>
                <Link href={`/admin/yapimlar/${y.id}/bolum/${b.id}`} className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-[15px] font-medium">{b.sezon > 1 ? `S${b.sezon} · ` : ""}{b.no}. {b.ad}</p>
                    <DurumRozeti durum={b.durum} />
                  </div>
                  <p className="text-[13px] text-[#6e6e73]">
                    {kaynakAdi[b.kaynakTur]}{b.sureSn ? ` · ${sureYaz(b.sureSn)}` : ""} · {b.izlenme.toLocaleString("tr-TR")} izlenme
                    {b.durum === "zamanli" && b.yayinTarihi ? ` · ${new Date(b.yayinTarihi).toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short" })}` : ""}
                  </p>
                </Link>
                <form action={bolumDurumDegistir}>
                  <input type="hidden" name="id" value={b.id} />
                  <input type="hidden" name="durum" value={b.durum === "yayinda" ? "taslak" : "yayinda"} />
                  <button className="a-ikincil h-8 px-3 text-[13px]" disabled={b.durum !== "yayinda" && !b.kaynak}>
                    {b.durum === "yayinda" ? "Yayından kaldır" : "Yayınla"}
                  </button>
                </form>
              </li>
            );
          })}
          {!bolumler.length && <li className="py-8 text-center text-[14px] text-[#6e6e73]">Henüz {film ? "video" : "bölüm"} yok.</li>}
        </ul>
      </div>

      <YapimFormu y={y} />

      <div className="a-kart mt-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-[15px] font-medium">Bu yapımı sil</p>
          <p className="text-[13px] text-[#6e6e73]">Tüm bölümleriyle birlikte kalıcı olarak silinir.</p>
        </div>
        <SilDugmesi islem={yapimSil} alanlar={{ id: y.id }} soru={`“${y.ad}” ve tüm bölümleri silinsin mi?`} />
      </div>
    </>
  );
}
