/**
 * Yerel geliştirme için hazır içeriği (src/db/tohum-verisi.json) veritabanına yazar.
 * Panel'deki "Hazır içeriği ekle" düğmesiyle aynı işi yapar. Var olan yapımlara dokunmaz.
 */
import { eq } from "drizzle-orm";
import { db, sema } from "../src/db";
import veri from "../src/db/tohum-verisi.json";

type Kayit = typeof sema.yapimlar.$inferInsert & { bolumler: (typeof sema.bolumler.$inferInsert)[] };

async function main() {
  for (const { bolumler, ...yapim } of veri as unknown as Kayit[]) {
    const var_ = await db.select({ id: sema.yapimlar.id }).from(sema.yapimlar).where(eq(sema.yapimlar.slug, yapim.slug));
    if (var_.length) {
      console.log(`Atlandı (zaten var): ${yapim.ad}`);
      continue;
    }
    const [{ id }] = await db.insert(sema.yapimlar).values(yapim).returning({ id: sema.yapimlar.id });
    for (const b of bolumler) await db.insert(sema.bolumler).values({ ...b, yapimId: id });
    console.log(`Eklendi: ${yapim.ad} (${bolumler.length} bölüm)`);
  }
  process.exit(0);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
