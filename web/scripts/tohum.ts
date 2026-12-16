/**
 * Repodaki mevcut bölümleri (bolumN/) veritabanına aktarır. Tekrar çalıştırılabilir: var olan yapımı günceller.
 * Videolar yerelde /medya/... adresinden sunulur; canlıya almadan önce `npm run bunny:aktar` ile Bunny'ye taşıyın.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { eq } from "drizzle-orm";
import { db, sema } from "../src/db";

const KOK = path.resolve(process.cwd(), "..");

function sure(dosya: string): number {
  try {
    const s = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", dosya]).toString();
    return Math.round(parseFloat(s));
  } catch {
    return 0;
  }
}

/** dizi_kutugu.md'den bölüm özetleri (cliffhanger satırı hariç, sürprizi bozmasın). */
function ozetler(): Record<number, { ad: string; ozet: string }> {
  const md = fs.readFileSync(path.join(KOK, "dizi_kutugu.md"), "utf8");
  const sonuc: Record<number, { ad: string; ozet: string }> = {};
  const parcalar = md.split(/^### /m).slice(1);
  for (const p of parcalar) {
    const m = p.match(/^(\d+)\. Bölüm[^"“]*["“]([^"”]+)["”]/);
    if (!m) continue;
    const govde = p.split("\n").slice(1).filter((s) => s.trim() && !s.startsWith("**")).join(" ").trim();
    sonuc[Number(m[1])] = { ad: m[2], ozet: govde };
  }
  return sonuc;
}

async function yapimYaz(deger: typeof sema.yapimlar.$inferInsert) {
  const [var_] = await db.select().from(sema.yapimlar).where(eq(sema.yapimlar.slug, deger.slug)).limit(1);
  if (var_) {
    await db.update(sema.yapimlar).set(deger).where(eq(sema.yapimlar.id, var_.id));
    return var_.id;
  }
  const [y] = await db.insert(sema.yapimlar).values(deger).returning({ id: sema.yapimlar.id });
  return y.id;
}

async function main() {
  const yhId = await yapimYaz({
    slug: "yarinin-haberi",
    tur: "dizi",
    yon: "dikey",
    ad: "Yarının Haberi",
    slogan: "Yarının manşetinde sen varsın.",
    ozet:
      "Gece 03:12. Kurye Mert'in telefonuna, kimsenin indirmediği bir uygulamadan ertesi günün manşetleri düşer. İlk haber saati saatine doğru çıkınca Mert listedeki diğer manşetin kendisiyle ilgili olduğunu anlar. Kaderi değiştirmeye çalıştıkça manşetler de değişir… ama her kurtarışın bir bedeli vardır.",
    turler: ["Gizem", "Gerilim", "Dram"],
    yil: 2026,
    yasSiniri: "13+",
    afisUrl: "/tohum/yh-afis.jpg",
    kapakUrl: "/tohum/yh-kapak.jpg",
    oneCikan: true,
    durum: "yayinda",
    sira: 1,
  });

  const oz = ozetler();
  await db.delete(sema.bolumler).where(eq(sema.bolumler.yapimId, yhId));
  for (let n = 1; n <= 7; n++) {
    const dosya = path.join(KOK, `bolum${n}/bolum.mp4`);
    if (!fs.existsSync(dosya)) continue;
    const senaryo = JSON.parse(fs.readFileSync(path.join(KOK, `bolum${n}/senaryo.json`), "utf8"));
    await db.insert(sema.bolumler).values({
      yapimId: yhId,
      sezon: 1,
      no: n,
      ad: oz[n]?.ad ?? senaryo.baslik ?? `${n}. Bölüm`,
      ozet: oz[n]?.ozet ?? "",
      sureSn: sure(dosya),
      kapakUrl: `/tohum/yh-b${n}.jpg`,
      kaynakTur: "link",
      kaynak: `/medya/bolum${n}/bolum.mp4`,
      durum: "yayinda",
    });
  }

  await yapimYaz({
    slug: "devir-teslim",
    tur: "dizi",
    yon: "yatay",
    ad: "Devir Teslim",
    slogan: "Büfe kasa işi değil, insan işi.",
    ozet:
      "Plazadan kovulan Can, dedesi Rıza'nın 40 yıllık büfesini bir aylığına devralır. Kurumsal jargon mahalle diliyle çarpışır; karşı kafenin sahibi Selin rakip, balkondaki Nadide Teyze sokağın kamerası, gayrimenkulcü Bay Tunç ise köşe parselin peşindedir.",
    turler: ["Komedi", "Dram"],
    yil: 2026,
    yasSiniri: "7+",
    afisUrl: "/tohum/dt-afis.jpg",
    kapakUrl: "/tohum/dt-kapak.jpg",
    oneCikan: false,
    durum: "yakinda",
    sira: 2,
  });

  console.log("Tohum verisi yüklendi: Yarının Haberi (7 bölüm), Devir Teslim (yakında).");
  process.exit(0);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
