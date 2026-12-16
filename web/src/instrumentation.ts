/** Sunucu açılışında tabloları hazırlar; veritabanı bağlanınca ek bir kurulum adımı gerekmez. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (!process.env.DATABASE_URL && !process.env.POSTGRES_URL && process.env.VERCEL) return;
  try {
    const { db } = await import("./db");
    const { tablolariKur } = await import("./db/kurulum");
    await tablolariKur(db);
  } catch (e) {
    console.error("Tablo kurulumu başarısız:", e);
  }
}
