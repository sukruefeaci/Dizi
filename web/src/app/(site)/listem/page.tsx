import { vitrinYapimlari } from "@/lib/veri";
import { ListemIcerik } from "./ListemIcerik";

export const dynamic = "force-dynamic";
export const metadata = { title: "Listem", robots: { index: false, follow: true } };

export default async function Listem() {
  return <ListemIcerik yapimlar={await vitrinYapimlari()} />;
}
