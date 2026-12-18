import { sql } from "drizzle-orm";
import type { db as Db } from "./index";

/** Tablolar: her sunucu açılışında güvenle çalıştırılır (IF NOT EXISTS). */
export const KURULUM_SQL: string[] = [
  "CREATE TABLE IF NOT EXISTS yapimlar (\n  id serial PRIMARY KEY,\n  slug text NOT NULL,\n  tur text NOT NULL DEFAULT 'dizi',\n  yon text NOT NULL DEFAULT 'dikey',\n  ad text NOT NULL,\n  slogan text NOT NULL DEFAULT '',\n  ozet text NOT NULL DEFAULT '',\n  turler jsonb NOT NULL DEFAULT '[]',\n  yil integer,\n  yas_siniri text NOT NULL DEFAULT '7+',\n  afis_url text,\n  kapak_url text,\n  one_cikan boolean NOT NULL DEFAULT false,\n  durum text NOT NULL DEFAULT 'taslak',\n  sira integer NOT NULL DEFAULT 0,\n  olusturma timestamptz NOT NULL DEFAULT now()\n)",
  "CREATE UNIQUE INDEX IF NOT EXISTS yapimlar_slug ON yapimlar (slug)",
  "CREATE TABLE IF NOT EXISTS bolumler (\n  id serial PRIMARY KEY,\n  yapim_id integer NOT NULL REFERENCES yapimlar(id) ON DELETE CASCADE,\n  sezon integer NOT NULL DEFAULT 1,\n  no integer NOT NULL,\n  ad text NOT NULL,\n  ozet text NOT NULL DEFAULT '',\n  sure_sn integer NOT NULL DEFAULT 0,\n  kapak_url text,\n  kaynak_tur text NOT NULL DEFAULT 'link',\n  kaynak text NOT NULL DEFAULT '',\n  durum text NOT NULL DEFAULT 'taslak',\n  yayin_tarihi timestamptz,\n  izlenme integer NOT NULL DEFAULT 0,\n  olusturma timestamptz NOT NULL DEFAULT now()\n)",
  "CREATE INDEX IF NOT EXISTS bolumler_yapim ON bolumler (yapim_id, sezon, no)",
  "CREATE TABLE IF NOT EXISTS reklamlar (\n  id serial PRIMARY KEY,\n  ad text NOT NULL,\n  kaynak_tur text NOT NULL DEFAULT 'link',\n  kaynak text NOT NULL DEFAULT '',\n  hedef_url text,\n  atla_sn integer DEFAULT 5,\n  agirlik integer NOT NULL DEFAULT 1,\n  aktif boolean NOT NULL DEFAULT true,\n  gosterim integer NOT NULL DEFAULT 0,\n  tiklama integer NOT NULL DEFAULT 0,\n  olusturma timestamptz NOT NULL DEFAULT now()\n)",
  "CREATE TABLE IF NOT EXISTS ayarlar (\n  anahtar text PRIMARY KEY,\n  deger jsonb NOT NULL\n)",
  "CREATE TABLE IF NOT EXISTS mesajlar (\n  id serial PRIMARY KEY,\n  ad text NOT NULL,\n  eposta text NOT NULL,\n  konu text NOT NULL DEFAULT 'genel',\n  mesaj text NOT NULL,\n  okundu boolean NOT NULL DEFAULT false,\n  olusturma timestamptz NOT NULL DEFAULT now()\n)",
  "CREATE TABLE IF NOT EXISTS ziyaretler (\n  id serial PRIMARY KEY,\n  zaman timestamptz NOT NULL DEFAULT now(),\n  ziyaretci text NOT NULL,\n  oturum text NOT NULL,\n  yol text NOT NULL,\n  kaynak text NOT NULL DEFAULT 'Doğrudan',\n  kaynak_adres text,\n  utm_kaynak text,\n  utm_kampanya text,\n  ulke text,\n  sehir text,\n  cihaz text NOT NULL DEFAULT 'Bilinmiyor',\n  tarayici text NOT NULL DEFAULT 'Diğer',\n  isletim text NOT NULL DEFAULT 'Diğer',\n  sure_sn integer NOT NULL DEFAULT 0\n)",
  "CREATE INDEX IF NOT EXISTS ziyaretler_zaman ON ziyaretler (zaman)",
  "CREATE TABLE IF NOT EXISTS izlemeler (\n  id text PRIMARY KEY,\n  zaman timestamptz NOT NULL DEFAULT now(),\n  bolum_id integer NOT NULL,\n  ziyaretci text NOT NULL,\n  izlenen_sn integer NOT NULL DEFAULT 0,\n  en_ileri_yuzde integer NOT NULL DEFAULT 0,\n  tamamlandi boolean NOT NULL DEFAULT false\n)",
  "CREATE INDEX IF NOT EXISTS izlemeler_zaman ON izlemeler (zaman)",
  "CREATE INDEX IF NOT EXISTS izlemeler_bolum ON izlemeler (bolum_id)",
  "ALTER TABLE mesajlar ADD COLUMN IF NOT EXISTS paylasim_izni boolean NOT NULL DEFAULT false",
  "ALTER TABLE mesajlar ADD COLUMN IF NOT EXISTS one_cikan boolean NOT NULL DEFAULT false",
  "CREATE TABLE IF NOT EXISTS oylamalar (\n  id serial PRIMARY KEY,\n  baslik text NOT NULL,\n  aciklama text NOT NULL DEFAULT '',\n  aktif boolean NOT NULL DEFAULT false,\n  olusturma timestamptz NOT NULL DEFAULT now()\n)",
  "CREATE TABLE IF NOT EXISTS oylama_secenekleri (\n  id serial PRIMARY KEY,\n  oylama_id integer NOT NULL REFERENCES oylamalar(id) ON DELETE CASCADE,\n  ad text NOT NULL,\n  aciklama text NOT NULL DEFAULT '',\n  gorsel_url text,\n  sira integer NOT NULL DEFAULT 0,\n  oy integer NOT NULL DEFAULT 0\n)",
  "CREATE INDEX IF NOT EXISTS oylama_secenekleri_oylama ON oylama_secenekleri (oylama_id)",
  "CREATE TABLE IF NOT EXISTS oylama_oylari (\n  oylama_id integer NOT NULL REFERENCES oylamalar(id) ON DELETE CASCADE,\n  kimlik text NOT NULL,\n  secenek_id integer NOT NULL,\n  zaman timestamptz NOT NULL DEFAULT now()\n)",
  "CREATE UNIQUE INDEX IF NOT EXISTS oylama_oylari_tekil ON oylama_oylari (oylama_id, kimlik)",
  "CREATE TABLE IF NOT EXISTS bildirim_abonelikleri (\n  endpoint text PRIMARY KEY,\n  p256dh text NOT NULL,\n  auth text NOT NULL,\n  olusturma timestamptz NOT NULL DEFAULT now()\n)",
  "CREATE TABLE IF NOT EXISTS paylasimlar (\n  id serial PRIMARY KEY,\n  zaman timestamptz NOT NULL DEFAULT now(),\n  ziyaretci text NOT NULL,\n  kanal text NOT NULL,\n  yer text NOT NULL,\n  yapim text,\n  bolum_id integer\n)",
  "CREATE INDEX IF NOT EXISTS paylasimlar_zaman ON paylasimlar (zaman)",
];

export async function tablolariKur(db: typeof Db) {
  for (const komut of KURULUM_SQL) await db.execute(sql.raw(komut));
}
