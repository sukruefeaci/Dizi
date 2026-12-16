import { UstMenu, AltSekmeler } from "@/components/UstMenu";
import { SITE } from "@/lib/site";

export default function SiteDuzeni({ children }: { children: React.ReactNode }) {
  return (
    <>
      <UstMenu />
      <main className="pb-24 md:pb-0">{children}</main>
      <footer className="border-t border-cizgi px-[var(--kenar)] py-10 text-[13px] text-soluk-2 pb-28 md:pb-10">
        <p>© {new Date().getFullYear()} {SITE.ad}. Tüm içerikler {SITE.ad} yapımıdır.</p>
      </footer>
      <AltSekmeler />
    </>
  );
}
