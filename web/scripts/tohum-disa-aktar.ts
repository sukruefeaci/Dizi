/** Yerel veritabanındaki yapım ve bölümleri src/db/tohum-verisi.json'a yazar (panelden tek tuşla yüklemek için). */
import fs from "node:fs";
import { asc } from "drizzle-orm";
import { db, sema } from "../src/db";

async function main() {
  const y = await db.select().from(sema.yapimlar).orderBy(asc(sema.yapimlar.sira));
  const b = await db.select().from(sema.bolumler).orderBy(asc(sema.bolumler.no));
  const veri = y.map(({ id, olusturma, ...yapim }) => ({
    ...yapim,
    bolumler: b
      .filter((x) => x.yapimId === id)
      // Yerel video adresleri canlıda çalışmaz: kaynaklar boş gelir, panelden eklenir.
      .map(({ id: _i, yapimId: _y, olusturma: _o, izlenme: _z, yayinTarihi: _t, kaynak: _k, kaynakTur: _kt, ...x }) => ({ ...x, durum: "taslak" })),
  }));
  fs.writeFileSync("src/db/tohum-verisi.json", JSON.stringify(veri, null, 2) + "\n");
  console.log(`${veri.length} yapım yazıldı.`);
  process.exit(0);
}
main();
