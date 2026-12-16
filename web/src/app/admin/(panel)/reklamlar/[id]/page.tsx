import Link from "next/link";
import { notFound } from "next/navigation";
import { adminReklam } from "@/lib/adminVeri";
import { bunnyHazirMi } from "@/lib/bunny";
import { ReklamFormu } from "@/components/admin/ReklamFormu";
import { SilDugmesi } from "@/components/admin/SilDugmesi";
import { reklamSil } from "@/app/admin/islemler";

export default async function ReklamDuzenle({ params }: { params: Promise<{ id: string }> }) {
  const r = await adminReklam(Number((await params).id));
  if (!r) notFound();
  return (
    <>
      <Link href="/admin/reklamlar" className="text-[14px] text-[#0066cc]">‹ Reklamlar</Link>
      <div className="mt-2 mb-6 flex items-center justify-between gap-3">
        <h1 className="text-[32px] font-semibold tracking-[-0.025em]">{r.ad}</h1>
        <SilDugmesi islem={reklamSil} alanlar={{ id: r.id }} soru="Bu reklam silinsin mi?" />
      </div>
      <ReklamFormu r={r} bunnyHazir={bunnyHazirMi()} />
    </>
  );
}
