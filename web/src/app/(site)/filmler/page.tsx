import { vitrinYapimlari } from "@/lib/veri";
import { Izgara } from "@/components/Izgara";

export const dynamic = "force-dynamic";
export const metadata = { title: "Filmler", description: "Tek oturuşta biten animasyon filmleri. Ücretsiz izle, telefonda rahatça keyfini çıkar.", alternates: { canonical: "/filmler" } };

export default async function Filmler() {
  const y = (await vitrinYapimlari()).filter((x) => x.tur === "film");
  return <Izgara ust="Koleksiyon" baslik="Filmler" alt="Tek oturuşta biten animasyon filmleri." yapimlar={y}
    bos={{ emoji: "🍿", baslik: "Filmler hazırlanıyor", yazi: "Patlamış mısırı hazırla, ilk film yolda.", dugme: { yazi: "Dizilere göz at", href: "/diziler" } }} />;
}
