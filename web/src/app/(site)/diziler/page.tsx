import { vitrinYapimlari } from "@/lib/veri";
import { Izgara } from "@/components/Izgara";

export const dynamic = "force-dynamic";
export const metadata = { title: "Diziler", description: "Tüm dikey ve yatay animasyon dizileri. Telefon için çekilmiş kısa bölümleri ücretsiz izle.", alternates: { canonical: "/diziler" } };

export default async function Diziler() {
  const y = (await vitrinYapimlari()).filter((x) => x.tur === "dizi");
  return <Izgara ust="Koleksiyon" baslik="Diziler" alt="Dikey ve yatay animasyon dizileri, bir solukta." yapimlar={y}
    bos={{ emoji: "📺", baslik: "Henüz dizi yok", yazi: "İlk diziler çok yakında burada." }} />;
}
