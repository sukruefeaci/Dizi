import path from "node:path";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePglite, type PgliteDatabase } from "drizzle-orm/pglite";
import { neon } from "@neondatabase/serverless";
import { PGlite } from "@electric-sql/pglite";
import * as sema from "./sema";

type Db = PgliteDatabase<typeof sema>;

/**
 * DATABASE_URL varsa Neon (canlı), yoksa .veri/ klasöründe yerel bir Postgres (PGlite).
 * Yerel veritabanını aynı anda tek bir süreç açabilir: komut çalıştırırken geliştirme sunucusunu kapatın.
 */
function olustur(): Db {
  if (process.env.DATABASE_URL) {
    return drizzleNeon(neon(process.env.DATABASE_URL), { schema: sema }) as unknown as Db;
  }
  const yol = path.join(process.cwd(), ".veri");
  return drizzlePglite(new PGlite(yol), { schema: sema });
}

const g = globalThis as unknown as { __pdDb?: Db };
export const db: Db = g.__pdDb ?? (g.__pdDb = olustur());
export { sema };
