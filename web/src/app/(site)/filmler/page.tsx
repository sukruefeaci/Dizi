import { vitrinYapimlari } from "@/lib/veri";
import { Izgara } from "@/components/Izgara";

export const dynamic = "force-dynamic";
export const metadata = { title: "Filmler" };

export default async function Filmler() {
  const y = (await vitrinYapimlari()).filter((x) => x.tur === "film");
  return <Izgara baslik="Filmler" yapimlar={y} bos="Filmler çok yakında burada." />;
}
