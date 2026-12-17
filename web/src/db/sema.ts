import { pgTable, serial, text, integer, boolean, timestamp, jsonb, uniqueIndex, index } from "drizzle-orm/pg-core";

/** Dizi ya da film. Film, tek bölümü olan bir yapımdır. */
export const yapimlar = pgTable(
  "yapimlar",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    tur: text("tur").$type<"dizi" | "film">().notNull().default("dizi"),
    yon: text("yon").$type<"dikey" | "yatay">().notNull().default("dikey"),
    ad: text("ad").notNull(),
    slogan: text("slogan").notNull().default(""),
    ozet: text("ozet").notNull().default(""),
    turler: jsonb("turler").$type<string[]>().notNull().default([]),
    yil: integer("yil"),
    yasSiniri: text("yas_siniri").notNull().default("7+"),
    afisUrl: text("afis_url"),
    kapakUrl: text("kapak_url"),
    oneCikan: boolean("one_cikan").notNull().default(false),
    durum: text("durum").$type<"taslak" | "yayinda" | "yakinda">().notNull().default("taslak"),
    sira: integer("sira").notNull().default(0),
    olusturma: timestamp("olusturma", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("yapimlar_slug").on(t.slug)],
);

export type KaynakTur = "bunny" | "youtube" | "vimeo" | "link";

export const bolumler = pgTable(
  "bolumler",
  {
    id: serial("id").primaryKey(),
    yapimId: integer("yapim_id").notNull().references(() => yapimlar.id, { onDelete: "cascade" }),
    sezon: integer("sezon").notNull().default(1),
    no: integer("no").notNull(),
    ad: text("ad").notNull(),
    ozet: text("ozet").notNull().default(""),
    sureSn: integer("sure_sn").notNull().default(0),
    kapakUrl: text("kapak_url"),
    kaynakTur: text("kaynak_tur").$type<KaynakTur>().notNull().default("link"),
    kaynak: text("kaynak").notNull().default(""),
    durum: text("durum").$type<"taslak" | "yayinda" | "zamanli">().notNull().default("taslak"),
    yayinTarihi: timestamp("yayin_tarihi", { withTimezone: true }),
    izlenme: integer("izlenme").notNull().default(0),
    olusturma: timestamp("olusturma", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("bolumler_yapim").on(t.yapimId, t.sezon, t.no)],
);

export const reklamlar = pgTable("reklamlar", {
  id: serial("id").primaryKey(),
  ad: text("ad").notNull(),
  kaynakTur: text("kaynak_tur").$type<"bunny" | "link">().notNull().default("link"),
  kaynak: text("kaynak").notNull().default(""),
  hedefUrl: text("hedef_url"),
  /** Kaç saniye sonra atlanabilir; null ise atlanamaz. */
  atlaSn: integer("atla_sn").default(5),
  agirlik: integer("agirlik").notNull().default(1),
  aktif: boolean("aktif").notNull().default(true),
  gosterim: integer("gosterim").notNull().default(0),
  tiklama: integer("tiklama").notNull().default(0),
  olusturma: timestamp("olusturma", { withTimezone: true }).notNull().defaultNow(),
});

export const ayarlar = pgTable("ayarlar", {
  anahtar: text("anahtar").primaryKey(),
  deger: jsonb("deger").notNull(),
});

/** İletişim formundan gelen mesajlar. */
export const mesajlar = pgTable("mesajlar", {
  id: serial("id").primaryKey(),
  ad: text("ad").notNull(),
  eposta: text("eposta").notNull(),
  konu: text("konu").notNull().default("genel"),
  mesaj: text("mesaj").notNull(),
  okundu: boolean("okundu").notNull().default(false),
  olusturma: timestamp("olusturma", { withTimezone: true }).notNull().defaultNow(),
});

/** Sayfa görüntülemeleri (çerezsiz: ziyaretçi kimliği IP+tarayıcıdan günlük değişen bir özettir). */
export const ziyaretler = pgTable(
  "ziyaretler",
  {
    id: serial("id").primaryKey(),
    zaman: timestamp("zaman", { withTimezone: true }).notNull().defaultNow(),
    ziyaretci: text("ziyaretci").notNull(),
    oturum: text("oturum").notNull(),
    yol: text("yol").notNull(),
    kaynak: text("kaynak").notNull().default("Doğrudan"),
    kaynakAdres: text("kaynak_adres"),
    utmKaynak: text("utm_kaynak"),
    utmKampanya: text("utm_kampanya"),
    ulke: text("ulke"),
    sehir: text("sehir"),
    cihaz: text("cihaz").notNull().default("Bilinmiyor"),
    tarayici: text("tarayici").notNull().default("Diğer"),
    isletim: text("isletim").notNull().default("Diğer"),
    sureSn: integer("sure_sn").notNull().default(0),
  },
  (t) => [index("ziyaretler_zaman").on(t.zaman)],
);

/** Bölüm izleme oturumları: ne kadar izlendi, videonun yüzde kaçına gelindi. */
export const izlemeler = pgTable(
  "izlemeler",
  {
    id: text("id").primaryKey(),
    zaman: timestamp("zaman", { withTimezone: true }).notNull().defaultNow(),
    bolumId: integer("bolum_id").notNull(),
    ziyaretci: text("ziyaretci").notNull(),
    izlenenSn: integer("izlenen_sn").notNull().default(0),
    enIleriYuzde: integer("en_ileri_yuzde").notNull().default(0),
    tamamlandi: boolean("tamamlandi").notNull().default(false),
  },
  (t) => [index("izlemeler_zaman").on(t.zaman), index("izlemeler_bolum").on(t.bolumId)],
);

export type Yapim = typeof yapimlar.$inferSelect;
export type Bolum = typeof bolumler.$inferSelect;
export type Reklam = typeof reklamlar.$inferSelect;
