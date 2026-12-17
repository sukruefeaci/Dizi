import Link from "next/link";
import { adminYapimlar } from "@/lib/adminVeri";
import { DurumRozeti } from "@/components/admin/Rozet";
import { gorsel } from "@/lib/gorsel";

export default async function Yapimlar() {
  const liste = await adminYapimlar();
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-[32px] font-semibold tracking-[-0.025em]">Diziler ve filmler</h1>
        <Link href="/admin/yapimlar/yeni" className="a-birincil">Yeni ekle</Link>
      </div>
      <div className="a-kart mt-6 p-0 sm:p-0 overflow-hidden">
        <ul className="divide-y divide-cizgi">
          {liste.map(({ y, bolumSayisi, izlenme }) => (
            <li key={y.id}>
              <Link href={`/admin/yapimlar/${y.id}`} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-yuzey-2/50">
                <div className="h-20 aspect-[9/16] shrink-0 overflow-hidden rounded-lg bg-yuzey-2">
                  {y.afisUrl && <img src={gorsel(y.afisUrl, 96)} alt="" className="size-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-[16px] font-semibold">{y.ad}</p>
                    <DurumRozeti durum={y.durum} />
                    {y.oneCikan && <span className="a-rozet bg-[#af52de]/10 text-[#8944ab]">Öne çıkan</span>}
                  </div>
                  <p className="mt-0.5 text-[13px] text-soluk">
                    {y.tur === "film" ? "Film" : "Dizi"} · {y.yon === "dikey" ? "Dikey" : "Yatay"} · {bolumSayisi} bölüm · {izlenme.toLocaleString("tr-TR")} izlenme
                  </p>
                </div>
                <span className="text-[20px] text-soluk-2">›</span>
              </Link>
            </li>
          ))}
          {!liste.length && <li className="px-5 py-10 text-center text-[14px] text-soluk">Henüz yapım yok. “Yeni ekle” ile başlayın.</li>}
        </ul>
      </div>
    </>
  );
}
