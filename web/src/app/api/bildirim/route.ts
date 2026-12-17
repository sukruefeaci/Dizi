import { aboneEkle, aboneSil, vapidAnahtarlari } from "@/lib/topluluk";

/** Tarayıcının abone olması için açık anahtar. */
export async function GET() {
  const { publicKey } = await vapidAnahtarlari();
  return Response.json({ publicKey }, { headers: { "cache-control": "no-store" } });
}

type Abonelik = { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
const gecerli = (u: string) => { try { return new URL(u).protocol === "https:"; } catch { return false; } };

/** Abone ol: tarayıcının PushSubscription JSON'u. */
export async function POST(istek: Request) {
  const a = (await istek.json().catch(() => null)) as Abonelik | null;
  const endpoint = a?.endpoint ?? "", p256dh = a?.keys?.p256dh ?? "", auth = a?.keys?.auth ?? "";
  if (!gecerli(endpoint) || endpoint.length > 1000 || !p256dh || !auth || p256dh.length > 200 || auth.length > 100)
    return Response.json({ hata: "Geçersiz abonelik." }, { status: 400 });
  await aboneEkle({ endpoint, p256dh, auth });
  return Response.json({ tamam: true });
}

/** Aboneliği bırak: { endpoint } */
export async function DELETE(istek: Request) {
  const a = (await istek.json().catch(() => null)) as Abonelik | null;
  if (a?.endpoint) await aboneSil(a.endpoint);
  return Response.json({ tamam: true });
}
