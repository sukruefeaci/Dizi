import Link from "next/link";
import { YapimFormu } from "@/components/admin/YapimFormu";

export default function YeniYapim() {
  return (
    <>
      <Link href="/admin/yapimlar" className="text-[14px] text-[#0a84ff]">‹ Diziler ve filmler</Link>
      <h1 className="mt-2 mb-6 text-[32px] font-semibold tracking-[-0.025em]">Yeni dizi / film</h1>
      <YapimFormu />
    </>
  );
}
