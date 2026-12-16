import { eq, sql } from "drizzle-orm";
import { db, sema } from "@/db";

/** Bölüm izlenme sayacı (10 saniyeden fazla izlenince bir kez çağrılır). */
export async function POST(istek: Request) {
  const { id } = (await istek.json().catch(() => ({}))) as { id?: number };
  if (!Number.isInteger(id)) return new Response(null, { status: 400 });
  await db.update(sema.bolumler).set({ izlenme: sql`${sema.bolumler.izlenme} + 1` }).where(eq(sema.bolumler.id, id!));
  return new Response(null, { status: 204 });
}
