import type { Metadata, Viewport } from "next";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.ad} · Animasyon dizileri`, template: `%s · ${SITE.ad}` },
  description: SITE.aciklama,
  applicationName: SITE.ad,
  appleWebApp: { capable: true, title: SITE.ad, statusBarStyle: "black-translucent" },
  openGraph: { siteName: SITE.ad, locale: "tr_TR", type: "website" },
};

export const viewport: Viewport = { themeColor: "#000000", viewportFit: "cover" };

export default function KokDuzen({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
