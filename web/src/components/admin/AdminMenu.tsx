"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ogeler = [
  { href: "/admin", ad: "Genel bakış" },
  { href: "/admin/yapimlar", ad: "Diziler ve filmler" },
  { href: "/admin/istatistik", ad: "İstatistik" },
  { href: "/admin/reklamlar", ad: "Reklamlar" },
  { href: "/admin/mesajlar", ad: "Mesajlar" },
  { href: "/admin/oylamalar", ad: "Oylamalar" },
  { href: "/admin/bildirimler", ad: "Bildirimler" },
];

export function AdminMenu() {
  const yol = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:block md:space-y-0.5 md:pb-0">
      {ogeler.map((o) => {
        const aktif = o.href === "/admin" ? yol === "/admin" : yol.startsWith(o.href);
        return (
          <Link key={o.href} href={o.href}
            className={`block whitespace-nowrap rounded-lg px-3 py-2 text-[14px] transition ${aktif ? "bg-vurgu text-white" : "text-metin/80 hover:bg-yuzey-2"}`}>
            {o.ad}
          </Link>
        );
      })}
      <Link href="/" target="_blank" className="md:hidden block whitespace-nowrap rounded-lg px-3 py-2 text-[14px] text-metin/80">Site ↗</Link>
    </nav>
  );
}
