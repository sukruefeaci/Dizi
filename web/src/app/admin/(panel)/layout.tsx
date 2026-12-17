import Link from "next/link";
import { adminGerekli } from "@/lib/oturum";
import { cikisYap } from "../islemler";
import { SITE } from "@/lib/site";
import { AdminMenu } from "@/components/admin/AdminMenu";
import { TemaDugmesi } from "@/components/ui/TemaDugmesi";
import { gorsel } from "@/lib/gorsel";

export const dynamic = "force-dynamic";

export default async function PanelDuzeni({ children }: { children: React.ReactNode }) {
  await adminGerekli();
  return (
    <div className="md:flex">
      <aside className="md:sticky md:top-0 md:h-dvh md:w-60 shrink-0 border-b md:border-b-0 md:border-r border-cizgi cam">
        <div className="flex items-center gap-2.5 px-5 py-4 md:py-6">
          <img src={gorsel("/ikon-512.png", 96)} alt="" className="size-8 rounded-[9px]" />
          <div className="leading-tight">
            <p className="text-[15px] font-semibold">{SITE.ad}</p>
            <p className="text-[12px] text-soluk">Yönetim</p>
          </div>
          <TemaDugmesi className="ml-auto" />
        </div>
        <AdminMenu />
        <div className="hidden md:block absolute bottom-0 w-60 space-y-1 p-3">
          <Link href="/" target="_blank" className="block rounded-lg px-3 py-2 text-[14px] text-metin/80 hover:bg-yuzey-2">Siteyi görüntüle ↗</Link>
          <form action={cikisYap}><button className="w-full rounded-lg px-3 py-2 text-left text-[14px] text-kirmizi hover:bg-yuzey-2">Çıkış yap</button></form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-5 py-6 sm:px-8 sm:py-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
