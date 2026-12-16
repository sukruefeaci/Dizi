import { eq, sql } from "drizzle-orm";
import { db, sema } from "@/db";

export async function POST(istek: Request) {
  const { id, olay } = (await istek.json().catch(() => ({}))) as { id?: number; olay?: string };
  if (!Number.isInteger(id) || (olay !== "gosterim" && olay !== "tiklama")) return new Response(null, { status: 400 });
  const r = sema.reklamlar;
  await db
    .update(r)
    .set(olay === "gosterim" ? { gosterim: sql`${r.gosterim} + 1` } : { tiklama: sql`${r.tiklama} + 1` })
    .where(eq(r.id, id!));
  return new Response(null, { status: 204 });
}
