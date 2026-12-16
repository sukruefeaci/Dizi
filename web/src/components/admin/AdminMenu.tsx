"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ogeler = [
  { href: "/admin", ad: "Genel bakış" },
  { href: "/admin/yapimlar", ad: "Diziler ve filmler" },
  { href: "/admin/reklamlar", ad: "Reklamlar" },
];

export function AdminMenu() {
  const yol = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:block md:space-y-0.5 md:pb-0">
      {ogeler.map((o) => {
        const aktif = o.href === "/admin" ? yol === "/admin" : yol.startsWith(o.href);
        return (
          <Link key={o.href} href={o.href}
            className={`block whitespace-nowrap rounded-lg px-3 py-2 text-[14px] transition ${aktif ? "bg-[#0071e3] text-white" : "text-[#1d1d1f]/80 hover:bg-black/5"}`}>
            {o.ad}
          </Link>
        );
      })}
      <Link href="/" target="_blank" className="md:hidden block whitespace-nowrap rounded-lg px-3 py-2 text-[14px] text-[#1d1d1f]/80">Site ↗</Link>
    </nav>
  );
}
