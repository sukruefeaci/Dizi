import { vitrinYapimlari } from "@/lib/veri";
import { Izgara } from "@/components/Izgara";

export const dynamic = "force-dynamic";
export const metadata = { title: "Diziler" };

export default async function Diziler() {
  const y = (await vitrinYapimlari()).filter((x) => x.tur === "dizi");
  return <Izgara ust="Koleksiyon" baslik="Diziler" alt="Dikey ve yatay animasyon dizileri, bir solukta." yapimlar={y}
    bos={{ emoji: "📺", baslik: "Henüz dizi yok", yazi: "İlk diziler çok yakında burada." }} />;
}
