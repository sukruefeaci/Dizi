import Link from "next/link";
import { notFound } from "next/navigation";
import { adminYapim } from "@/lib/adminVeri";
import { bunnyHazirMi } from "@/lib/bunny";
import { BolumFormu } from "@/components/admin/BolumFormu";

export default async function YeniBolum({ params }: { params: Promise<{ id: string }> }) {
  const v = await adminYapim(Number((await params).id));
  if (!v) notFound();
  const film = v.yapim.tur === "film";
  const siradaki = Math.max(0, ...v.bolumler.map((b) => b.no)) + 1;
  return (
    <>
      <Link href={`/admin/yapimlar/${v.yapim.id}`} className="text-[14px] text-[#0a84ff]">‹ {v.yapim.ad}</Link>
      <h1 className="mt-2 mb-6 text-[32px] font-semibold tracking-[-0.025em]">{film ? "Film videosu" : `Yeni bölüm (${siradaki}. bölüm)`}</h1>
      <BolumFormu yapimId={v.yapim.id} yon={v.yapim.yon} film={film} siradakiNo={siradaki} bunnyHazir={bunnyHazirMi()} />
    </>
  );
}
