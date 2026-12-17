import { tumBolumKartlari, vitrinYapimlari } from "@/lib/veri";
import { AraIcerik } from "./AraIcerik";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ara", robots: { index: false, follow: true } };

export default async function Ara({ searchParams }: { searchParams: Promise<{ q?: string; tur?: string }> }) {
  const { q = "", tur = "" } = await searchParams;
  const [yapimlar, bolumler] = await Promise.all([vitrinYapimlari(), tumBolumKartlari()]);
  return <AraIcerik yapimlar={yapimlar} bolumler={bolumler} q0={q} tur0={tur} />;
}
