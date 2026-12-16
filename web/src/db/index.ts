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
export const BAGLANTI = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;

function olustur(): Db {
  if (BAGLANTI) {
    return drizzleNeon(neon(BAGLANTI), { schema: sema }) as unknown as Db;
  }
  if (process.env.VERCEL)
    throw new Error("Veritabanı bağlı değil: Vercel → Storage bölümünden Neon ekleyip projeye bağlayın (DATABASE_URL).");
  const yol = path.join(process.cwd(), ".veri");
  return drizzlePglite(new PGlite(yol), { schema: sema });
}

const g = globalThis as unknown as { __pdDb?: Db };

/** Bağlantı ilk kullanımda kurulur; derleme sırasında (veritabanı yokken) dosyayı içe aktarmak hata vermez. */
export const db: Db = new Proxy({} as Db, {
  get(_, ozellik) {
    const gercek = g.__pdDb ?? (g.__pdDb = olustur());
    const deger = Reflect.get(gercek, ozellik, gercek);
    return typeof deger === "function" ? deger.bind(gercek) : deger;
  },
});
export { sema };
