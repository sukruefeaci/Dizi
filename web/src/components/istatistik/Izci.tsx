"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { sayfaGoruntule } from "@/lib/izci";

/** Her sayfa geçişinde anonim bir görüntüleme kaydı gönderir (yönetim paneli hariç). */
export function Izci() {
  const yol = usePathname();
  useEffect(() => {
    if (!yol || yol.startsWith("/admin")) return;
    return sayfaGoruntule(yol);
  }, [yol]);
  return null;
}
