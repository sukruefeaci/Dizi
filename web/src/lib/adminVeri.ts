import "server-only";
import { asc, desc, eq, sql } from "drizzle-orm";
import { db, sema } from "@/db";
import { adminGerekli } from "./oturum";

const { yapimlar, bolumler, reklamlar, mesajlar } = sema;

export async function adminYapimlar() {
  await adminGerekli();
  return db
    .select({
      y: yapimlar,
      bolumSayisi: sql<number>`count(${bolumler.id})`.mapWith(Number),
      izlenme: sql<number>`coalesce(sum(${bolumler.izlenme}), 0)`.mapWith(Number),
    })
    .from(yapimlar)
    .leftJoin(bolumler, eq(bolumler.yapimId, yapimlar.id))
    .groupBy(yapimlar.id)
    .orderBy(asc(yapimlar.sira), desc(yapimlar.olusturma));
}

export async function adminYapim(id: number) {
  await adminGerekli();
  const [y] = await db.select().from(yapimlar).where(eq(yapimlar.id, id)).limit(1);
  if (!y) return null;
  const b = await db.select().from(bolumler).where(eq(bolumler.yapimId, id)).orderBy(asc(bolumler.sezon), asc(bolumler.no));
  return { yapim: y, bolumler: b };
}

export async function adminBolum(id: number) {
  await adminGerekli();
  const [b] = await db.select().from(bolumler).where(eq(bolumler.id, id)).limit(1);
  return b ?? null;
}

export async function adminOzet() {
  await adminGerekli();
  const [s] = await db
    .select({
      yapim: sql<number>`(select count(*) from ${yapimlar})`.mapWith(Number),
      bolum: sql<number>`(select count(*) from ${bolumler})`.mapWith(Number),
      izlenme: sql<number>`(select coalesce(sum(${bolumler.izlenme}),0) from ${bolumler})`.mapWith(Number),
      reklamGosterim: sql<number>`(select coalesce(sum(${reklamlar.gosterim}),0) from ${reklamlar})`.mapWith(Number),
      yeniMesaj: sql<number>`(select count(*) from ${mesajlar} where ${mesajlar.okundu} = false)`.mapWith(Number),
    })
    .from(sql`(select 1) as x`);
  const enCok = await db
    .select({ id: bolumler.id, no: bolumler.no, ad: bolumler.ad, izlenme: bolumler.izlenme, yapim: yapimlar.ad, yapimId: yapimlar.id })
    .from(bolumler)
    .innerJoin(yapimlar, eq(bolumler.yapimId, yapimlar.id))
    .orderBy(desc(bolumler.izlenme))
    .limit(8);
  return { sayilar: s, enCok };
}

export async function adminReklamlar() {
  await adminGerekli();
  return db.select().from(reklamlar).orderBy(desc(reklamlar.olusturma));
}

export async function adminReklam(id: number) {
  await adminGerekli();
  const [r] = await db.select().from(reklamlar).where(eq(reklamlar.id, id)).limit(1);
  return r ?? null;
}

export async function adminMesajlar() {
  await adminGerekli();
  return db.select().from(mesajlar).orderBy(asc(mesajlar.okundu), desc(mesajlar.olusturma)).limit(300);
}
