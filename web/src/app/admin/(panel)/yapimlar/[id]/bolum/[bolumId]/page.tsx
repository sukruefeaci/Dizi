import Link from "next/link";
import { notFound } from "next/navigation";
import { adminBolum, adminYapim } from "@/lib/adminVeri";
import { bunnyHazirMi } from "@/lib/bunny";
import { BolumFormu } from "@/components/admin/BolumFormu";
import { SilDugmesi } from "@/components/admin/SilDugmesi";
import { bolumSil } from "@/app/admin/islemler";

export default async function BolumDuzenle({ params }: { params: Promise<{ id: string; bolumId: string }> }) {
  const p = await params;
  const [v, b] = await Promise.all([adminYapim(Number(p.id)), adminBolum(Number(p.bolumId))]);
  if (!v || !b || b.yapimId !== v.yapim.id) notFound();
  const film = v.yapim.tur === "film";
  return (
    <>
      <Link href={`/admin/yapimlar/${v.yapim.id}`} className="text-[14px] text-[#0066cc]">‹ {v.yapim.ad}</Link>
      <div className="mt-2 mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[32px] font-semibold tracking-[-0.025em]">{film ? b.ad : `${b.no}. Bölüm`}</h1>
        <div className="flex items-center gap-2">
          {b.durum === "yayinda" && v.yapim.durum === "yayinda" && (
            <Link href={`/izle/${v.yapim.slug}/${b.id}`} target="_blank" className="a-ikincil">İzle ↗</Link>
          )}
          <SilDugmesi islem={bolumSil} alanlar={{ id: b.id, yapimId: v.yapim.id }} soru={`“${b.ad}” silinsin mi?`} />
        </div>
      </div>
      <p className="-mt-4 mb-6 text-[14px] text-[#6e6e73]">{b.izlenme.toLocaleString("tr-TR")} izlenme</p>
      <BolumFormu yapimId={v.yapim.id} yon={v.yapim.yon} film={film} b={b} siradakiNo={b.no} bunnyHazir={bunnyHazirMi()} />
    </>
  );
}
