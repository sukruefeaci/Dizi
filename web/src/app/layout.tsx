import type { Metadata, Viewport } from "next";
import { SITE } from "@/lib/site";
import { Saglayici } from "@/components/ui/Saglayici";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.ad} · Animasyon dizileri`, template: `%s · ${SITE.ad}` },
  description: SITE.aciklama,
  applicationName: SITE.ad,
  appleWebApp: { capable: true, title: SITE.ad, statusBarStyle: "black-translucent" },
  openGraph: { siteName: SITE.ad, locale: "tr_TR", type: "website" },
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
        <script dangerouslySetInnerHTML={{ __html: TEMA_BETIGI }} />
      </head>
      <body className="min-h-dvh">
        <Saglayici>{children}</Saglayici>
      </body>
    </html>
  );
}
