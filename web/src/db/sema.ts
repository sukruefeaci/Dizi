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

export type Yapim = typeof yapimlar.$inferSelect;
export type Bolum = typeof bolumler.$inferSelect;
export type Reklam = typeof reklamlar.$inferSelect;
