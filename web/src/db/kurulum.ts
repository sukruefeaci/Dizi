import { sql } from "drizzle-orm";
import type { db as Db } from "./index";

/** Tablolar: her sunucu açılışında güvenle çalıştırılır (IF NOT EXISTS). */
export const KURULUM_SQL: string[] = [
  "CREATE TABLE IF NOT EXISTS yapimlar (\n  id serial PRIMARY KEY,\n  slug text NOT NULL,\n  tur text NOT NULL DEFAULT 'dizi',\n  yon text NOT NULL DEFAULT 'dikey',\n  ad text NOT NULL,\n  slogan text NOT NULL DEFAULT '',\n  ozet text NOT NULL DEFAULT '',\n  turler jsonb NOT NULL DEFAULT '[]',\n  yil integer,\n  yas_siniri text NOT NULL DEFAULT '7+',\n  afis_url text,\n  kapak_url text,\n  one_cikan boolean NOT NULL DEFAULT false,\n  durum text NOT NULL DEFAULT 'taslak',\n  sira integer NOT NULL DEFAULT 0,\n  olusturma timestamptz NOT NULL DEFAULT now()\n)",
  "CREATE UNIQUE INDEX IF NOT EXISTS yapimlar_slug ON yapimlar (slug)",
  "CREATE TABLE IF NOT EXISTS bolumler (\n  id serial PRIMARY KEY,\n  yapim_id integer NOT NULL REFERENCES yapimlar(id) ON DELETE CASCADE,\n  sezon integer NOT NULL DEFAULT 1,\n  no integer NOT NULL,\n  ad text NOT NULL,\n  ozet text NOT NULL DEFAULT '',\n  sure_sn integer NOT NULL DEFAULT 0,\n  kapak_url text,\n  kaynak_tur text NOT NULL DEFAULT 'link',\n  kaynak text NOT NULL DEFAULT '',\n  durum text NOT NULL DEFAULT 'taslak',\n  yayin_tarihi timestamptz,\n  izlenme integer NOT NULL DEFAULT 0,\n  olusturma timestamptz NOT NULL DEFAULT now()\n)",
  "CREATE INDEX IF NOT EXISTS bolumler_yapim ON bolumler (yapim_id, sezon, no)",
  "CREATE TABLE IF NOT EXISTS reklamlar (\n  id serial PRIMARY KEY,\n  ad text NOT NULL,\n  kaynak_tur text NOT NULL DEFAULT 'link',\n  kaynak text NOT NULL DEFAULT '',\n  hedef_url text,\n  atla_sn integer DEFAULT 5,\n  agirlik integer NOT NULL DEFAULT 1,\n  aktif boolean NOT NULL DEFAULT true,\n  gosterim integer NOT NULL DEFAULT 0,\n  tiklama integer NOT NULL DEFAULT 0,\n  olusturma timestamptz NOT NULL DEFAULT now()\n)",
  "CREATE TABLE IF NOT EXISTS ayarlar (\n  anahtar text PRIMARY KEY,\n  deger jsonb NOT NULL\n)"
];

export async function tablolariKur(db: typeof Db) {
  for (const komut of KURULUM_SQL) await db.execute(sql.raw(komut));
}
