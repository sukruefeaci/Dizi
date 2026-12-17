import Link from "next/link";
import { bunnyHazirMi } from "@/lib/bunny";
import { ReklamFormu } from "@/components/admin/ReklamFormu";

export default function YeniReklam() {
  return (
    <>
      <Link href="/admin/reklamlar" className="text-[14px] text-[#0a84ff]">‹ Reklamlar</Link>
      <h1 className="mt-2 mb-6 text-[32px] font-semibold tracking-[-0.025em]">Yeni reklam</h1>
      <ReklamFormu bunnyHazir={bunnyHazirMi()} />
    </>
  );
}
