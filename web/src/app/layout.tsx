import type { Metadata, Viewport } from "next";
import { SITE } from "@/lib/site";
import { YILBASI_BETIGI } from "@/lib/yilbasi";
import { Saglayici } from "@/components/ui/Saglayici";
import { Izci } from "@/components/istatistik/Izci";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.ad} · Dikey animasyon dizileri izle`, template: `%s · ${SITE.ad}` },
  description: SITE.aciklama,
  keywords: SITE.anahtarKelimeler,
  applicationName: SITE.ad,
  category: "entertainment",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-video-preview": -1, "max-snippet": -1 } },
  appleWebApp: { capable: true, title: SITE.ad, statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  openGraph: { siteName: SITE.ad, locale: "tr_TR", type: "website", title: `${SITE.ad} · ${SITE.slogan}`, description: SITE.aciklama },
  twitter: { card: "summary_large_image", title: `${SITE.ad} · ${SITE.slogan}`, description: SITE.aciklama },
  // Google Search Console doğrulaması: Vercel'de GOOGLE_DOGRULAMA değişkenine kodu yazın
  verification: process.env.GOOGLE_DOGRULAMA ? { google: process.env.GOOGLE_DOGRULAMA } : undefined,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0910" },
    { media: "(prefers-color-scheme: light)", color: "#f6f3ee" },
  ],
  viewportFit: "cover",
};

/** Sayfa boyanmadan önce temayı uygular; açık/koyu arasında yanıp sönmeyi önler. */
const TEMA_BETIGI = `(function(){try{var t=localStorage.getItem("pd_tema");if(t!=="acik"&&t!=="koyu"){t=matchMedia("(prefers-color-scheme: light)").matches?"acik":"koyu"}document.documentElement.dataset.tema=t;}catch(e){document.documentElement.dataset.tema="koyu"}})()`;

export default function KokDuzen({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" data-tema="koyu" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: TEMA_BETIGI + ";" + YILBASI_BETIGI }} />
      </head>
      <body className="min-h-dvh">
        <Saglayici>{children}</Saglayici>
        <Izci />
      </body>
    </html>
  );
}
