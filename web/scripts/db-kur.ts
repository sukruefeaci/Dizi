import fs from "node:fs";
import path from "node:path";
import { sql } from "drizzle-orm";
import { db } from "../src/db";

async function main() {
  const metin = fs.readFileSync(path.join(process.cwd(), "src/db/kur.sql"), "utf8");
  for (const komut of metin.split(";").map((s) => s.trim()).filter(Boolean)) {
    await db.execute(sql.raw(komut));
  }
  console.log("Veritabanı tabloları hazır.");
  process.exit(0);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
