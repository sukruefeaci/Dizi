import { botMu } from "@/lib/istatistikTopla";
import { oyKimligi, oylamaSonucu, oyVer } from "@/lib/topluluk";

const ipAl = (i: Request) => (i.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || i.headers.get("x-real-ip") || "0";
const kimlikAl = (i: Request, id: number) => oyKimligi(ipAl(i), i.headers.get("user-agent") ?? "", id);
const NO_STORE = { "cache-control": "no-store" };

/** Oylama sonucu ve bu cihazın oyu: GET /api/oy?id=3 */
export async function GET(istek: Request) {
  const id = Number(new URL(istek.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id < 1) return Response.json({ hata: "id gerekli" }, { status: 400 });
  return Response.json(await oylamaSonucu(id, kimlikAl(istek, id)), { headers: NO_STORE });
}

/** Oy ver: POST { oylamaId, secenekId } */
export async function POST(istek: Request) {
  const ua = istek.headers.get("user-agent") ?? "";
  if (botMu(ua)) return new Response(null, { status: 204 });
  const g = (await istek.json().catch(() => null)) as { oylamaId?: number; secenekId?: number } | null;
  const oylamaId = Number(g?.oylamaId), secenekId = Number(g?.secenekId);
  if (!Number.isInteger(oylamaId) || !Number.isInteger(secenekId)) return Response.json({ hata: "Geçersiz oy." }, { status: 400 });
  const kimlik = kimlikAl(istek, oylamaId);
  const sonuc = await oyVer(oylamaId, secenekId, kimlik);
  if (sonuc === "gecersiz") return Response.json({ hata: "Bu oylama kapanmış ya da seçenek geçersiz." }, { status: 409 });
  return Response.json({ ...(await oylamaSonucu(oylamaId, kimlik)), zaten: sonuc === "zaten" }, { headers: NO_STORE });
}
