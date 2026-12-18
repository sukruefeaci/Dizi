import "server-only";
import { sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { adminGerekli } from "./oturum";

const TZ = "Europe/Istanbul";
export const ARALIKLAR = [
  { gun: 1, ad: "24 saat" },
  { gun: 7, ad: "7 gün" },
  { gun: 30, ad: "30 gün" },
  { gun: 90, ad: "90 gün" },
] as const;

type Satir = Record<string, unknown>;
async function sorgu(q: SQL): Promise<Satir[]> {
  const r = (await db.execute(q)) as unknown as { rows?: Satir[] } | Satir[];
  return Array.isArray(r) ? r : (r.rows ?? []);
}
const n = (v: unknown) => Number(v ?? 0) || 0;

/** Seçilen aralık ve bir önceki eşit aralık için zaman koşulları */
function aralik(gun: number, onceki = false) {
  const bas = onceki ? 2 * gun : gun;
  const bit = onceki ? gun : 0;
  return {
    z: sql`zaman >= now() - make_interval(days => ${bas}) and zaman < now() - make_interval(days => ${bit})`,
  };
}

async function ozet(gun: number, onceki: boolean) {
  const { z } = aralik(gun, onceki);
  const [ziy] = await sorgu(sql`
    select count(distinct ziyaretci) as ziyaretci, count(*) as goruntuleme, count(distinct oturum) as oturum
    from ziyaretler where ${z}`);
  const [ot] = await sorgu(sql`
    select coalesce(avg(s), 0) as ort_sure, coalesce(avg(case when c = 1 then 1.0 else 0 end), 0) as cikma
    from (select oturum, sum(sure_sn) as s, count(*) as c from ziyaretler where ${z} group by oturum) x`);
  const [iz] = await sorgu(sql`
    select count(*) as baslatma, count(distinct ziyaretci) as izleyici, coalesce(sum(izlenen_sn), 0) as sure,
      coalesce(avg(case when tamamlandi then 1.0 else 0 end), 0) as tamamlama
    from izlemeler where ${z}`);
  return {
    ziyaretci: n(ziy?.ziyaretci),
    goruntuleme: n(ziy?.goruntuleme),
    oturum: n(ziy?.oturum),
    ortSure: n(ot?.ort_sure),
    cikma: n(ot?.cikma),
    baslatma: n(iz?.baslatma),
    izleyici: n(iz?.izleyici),
    izlenenDk: n(iz?.sure) / 60,
    tamamlama: n(iz?.tamamlama),
  };
}
export type Ozet = Awaited<ReturnType<typeof ozet>>;

/** Zaman çizelgesi: 24 saatte saat saat, diğerlerinde gün gün (boş dilimler 0 ile doldurulur). */
async function cizelge(gun: number) {
  const { z } = aralik(gun);
  const saatlik = gun === 1;
  const birim = saatlik ? sql.raw(`'hour'`) : sql.raw(`'day'`);
  const satirlar = await sorgu(sql`
    select to_char(date_trunc(${birim}, zaman at time zone ${TZ}), 'YYYY-MM-DD"T"HH24') as dilim,
      count(distinct ziyaretci) as ziyaretci, count(*) as goruntuleme
    from ziyaretler where ${z} group by 1 order by 1`);
  const harita = new Map(satirlar.map((s) => [String(s.dilim), { ziyaretci: n(s.ziyaretci), goruntuleme: n(s.goruntuleme) }]));
  // İstanbul saatine göre dilim anahtarları üret
  const parca = (d: Date) => {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" })
        .formatToParts(d).map((x) => [x.type, x.value]),
    );
    return { gun: `${p.year}-${p.month}-${p.day}`, saat: p.hour };
  };
  const sonuc: { anahtar: string; etiket: string; ziyaretci: number; goruntuleme: number }[] = [];
  const simdi = Date.now();
  const adet = saatlik ? 24 : gun;
  for (let i = adet - 1; i >= 0; i--) {
    const d = new Date(simdi - i * (saatlik ? 3600e3 : 86400e3));
    const p = parca(d);
    const anahtar = `${p.gun}T${saatlik ? p.saat : "00"}`;
    const etiket = saatlik
      ? `${p.saat}:00`
      : new Intl.DateTimeFormat("tr-TR", { timeZone: TZ, day: "numeric", month: "short" }).format(d);
    const v = harita.get(anahtar) ?? { ziyaretci: 0, goruntuleme: 0 };
    sonuc.push({ anahtar, etiket, ...v });
  }
  return sonuc;
}

async function saatler(gun: number) {
  const { z } = aralik(gun);
  const r = await sorgu(sql`
    select extract(hour from zaman at time zone ${TZ})::int as saat, count(*) as goruntuleme
    from ziyaretler where ${z} group by 1`);
  const m = new Map(r.map((s) => [n(s.saat), n(s.goruntuleme)]));
  return Array.from({ length: 24 }, (_, s) => ({ saat: s, goruntuleme: m.get(s) ?? 0 }));
}

const SUTUN = { yol: "yol", kaynak: "kaynak", kampanya: "utm_kampanya", ulke: "ulke", sehir: "sehir", cihaz: "cihaz", tarayici: "tarayici", isletim: "isletim" } as const;
async function enCok(gun: number, alan: keyof typeof SUTUN, limit = 10) {
  const { z } = aralik(gun);
  const s = sql.raw(SUTUN[alan]);
  const r = await sorgu(sql`
    select ${s} as ad, count(distinct ziyaretci) as ziyaretci, count(*) as goruntuleme
    from ziyaretler where ${z} and ${s} is not null and ${s} <> ''
    group by 1 order by 2 desc, 3 desc limit ${limit}`);
  return r.map((x) => ({ ad: String(x.ad), ziyaretci: n(x.ziyaretci), goruntuleme: n(x.goruntuleme) }));
}

async function canli() {
  const [r] = await sorgu(sql`select count(distinct ziyaretci) as kisi from ziyaretler where zaman > now() - interval '5 minutes'`);
  const sayfalar = await sorgu(sql`
    select yol, count(distinct ziyaretci) as kisi from ziyaretler where zaman > now() - interval '5 minutes'
    group by 1 order by 2 desc limit 5`);
  return { kisi: n(r?.kisi), sayfalar: sayfalar.map((s) => ({ yol: String(s.yol), kisi: n(s.kisi) })) };
}

async function bolumler(gun: number) {
  const { z } = aralik(gun);
  const r = await sorgu(sql`
    select b.id, b.no, b.sezon, b.ad, b.sure_sn, y.ad as yapim, y.slug,
      count(i.id) as baslatma, count(distinct i.ziyaretci) as izleyici,
      coalesce(avg(i.en_ileri_yuzde), 0) as ort_yuzde,
      coalesce(avg(case when i.tamamlandi then 1.0 else 0 end), 0) as tamamlama,
      coalesce(sum(i.izlenen_sn), 0) as sure
    from bolumler b join yapimlar y on y.id = b.yapim_id
    left join izlemeler i on i.bolum_id = b.id and i.zaman >= now() - make_interval(days => ${gun})
    where b.durum <> 'taslak'
    group by b.id, y.id order by y.sira, y.id, b.sezon, b.no`);
  const kalma = await sorgu(sql`
    select bolum_id, least(en_ileri_yuzde / 5, 20)::int as dilim, count(*) as adet
    from izlemeler where ${z} group by 1, 2`);
  const kalmaHarita = new Map<number, number[]>();
  for (const k of kalma) {
    const id = n(k.bolum_id);
    const dizi = kalmaHarita.get(id) ?? Array(21).fill(0);
    dizi[n(k.dilim)] += n(k.adet);
    kalmaHarita.set(id, dizi);
  }
  return r.map((x) => {
    const dagilim = kalmaHarita.get(n(x.id)) ?? Array(21).fill(0);
    const toplam = dagilim.reduce((a, b) => a + b, 0);
    // Her %5'lik noktaya ulaşan izleyici oranı: o dilim ve sonrasındakilerin toplamı
    const egri = dagilim.map((_, i) => (toplam ? dagilim.slice(i).reduce((a, b) => a + b, 0) / toplam : 0));
    return {
      id: n(x.id), no: n(x.no), sezon: n(x.sezon), ad: String(x.ad), sureSn: n(x.sure_sn),
      yapim: String(x.yapim), slug: String(x.slug),
      baslatma: n(x.baslatma), izleyici: n(x.izleyici), ortYuzde: n(x.ort_yuzde), tamamlama: n(x.tamamlama),
      izlenenDk: n(x.sure) / 60, egri,
    };
  });
}
export type BolumIstatistigi = Awaited<ReturnType<typeof bolumler>>[number];

/** Paylaşım: kaç kez paylaşıldı, nereden, hangi uygulamayla; paylaşılan linkten kaç kişi geldi ve izledi. */
async function paylasimlar(gun: number) {
  const { z } = aralik(gun);
  const grup = async (alan: string) =>
    (await sorgu(sql`select ${sql.raw(alan)} as ad, count(*) as adet, count(distinct ziyaretci) as kisi
      from paylasimlar where ${z} group by 1 order by 2 desc limit 10`))
      .map((x) => ({ ad: String(x.ad ?? "—"), adet: n(x.adet), kisi: n(x.kisi) }));
  const [top] = await sorgu(sql`select count(*) as adet, count(distinct ziyaretci) as kisi from paylasimlar where ${z}`);
  const [gelen] = await sorgu(sql`
    select count(distinct g.ziyaretci) as gelen,
      count(distinct g.ziyaretci) filter (where exists (
        select 1 from izlemeler i where i.ziyaretci = g.ziyaretci and i.zaman >= g.zaman and i.izlenen_sn >= 10)) as izleyen
    from ziyaretler g where g.zaman >= now() - make_interval(days => ${gun}) and g.utm_kampanya like 'paylasim-%'`);
  const yapimSorgu = sorgu(sql`select coalesce(y.ad, p.yapim) as ad, count(*) as adet, count(distinct p.ziyaretci) as kisi
    from paylasimlar p left join yapimlar y on y.slug = p.yapim
    where p.zaman >= now() - make_interval(days => ${gun}) group by 1 order by 2 desc limit 10`)
    .then((r) => r.map((x) => ({ ad: String(x.ad ?? "—"), adet: n(x.adet), kisi: n(x.kisi) })));
  const [kanal, yer, yapim] = await Promise.all([grup("kanal"), grup("yer"), yapimSorgu]);
  return { adet: n(top?.adet), kisi: n(top?.kisi), gelen: n(gelen?.gelen), izleyen: n(gelen?.izleyen), kanal, yer, yapim };
}
export type PaylasimIstatistigi = Awaited<ReturnType<typeof paylasimlar>>;

export async function istatistikler(gun: number) {
  await adminGerekli();
  const [simdi, once, cz, saat, canliV, bol, pay, ...listeler] = await Promise.all([
    ozet(gun, false), ozet(gun, true), cizelge(gun), saatler(gun), canli(), bolumler(gun), paylasimlar(gun),
    enCok(gun, "kaynak"), enCok(gun, "yol"), enCok(gun, "kampanya"), enCok(gun, "ulke"), enCok(gun, "sehir"),
    enCok(gun, "cihaz"), enCok(gun, "tarayici"), enCok(gun, "isletim"),
  ]) as [Ozet, Ozet, Awaited<ReturnType<typeof cizelge>>, Awaited<ReturnType<typeof saatler>>, Awaited<ReturnType<typeof canli>>,
    BolumIstatistigi[], PaylasimIstatistigi, ...Awaited<ReturnType<typeof enCok>>[]];
  const [kaynak, yol, kampanya, ulke, sehir, cihaz, tarayici, isletim] = listeler;
  return { paylasim: pay, simdi, once, cizelge: cz, saatler: saat, canli: canliV, bolumler: bol, kaynak, yol, kampanya, ulke, sehir, cihaz, tarayici, isletim };
}
