import { UstMenu, AltSekmeler } from "@/components/UstMenu";
import { Altbilgi } from "@/components/Altbilgi";
import { CerezBildirimi } from "@/components/yasal/CerezBildirimi";
import { Kar } from "@/components/yilbasi/Kar";

export default function SiteDuzeni({ children }: { children: React.ReactNode }) {
  return (
    <>
      <UstMenu />
      <main className="min-h-dvh pb-28 md:pb-0">{children}</main>
      <Altbilgi />
      <AltSekmeler />
      <CerezBildirimi />
      <Kar />
    </>
  );
}
