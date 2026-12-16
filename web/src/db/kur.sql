CREATE TABLE IF NOT EXISTS yapimlar (
  id serial PRIMARY KEY,
  slug text NOT NULL,
  tur text NOT NULL DEFAULT 'dizi',
  yon text NOT NULL DEFAULT 'dikey',
  ad text NOT NULL,
  slogan text NOT NULL DEFAULT '',
  ozet text NOT NULL DEFAULT '',
  turler jsonb NOT NULL DEFAULT '[]',
  yil integer,
  yas_siniri text NOT NULL DEFAULT '7+',
  afis_url text,
  kapak_url text,
  one_cikan boolean NOT NULL DEFAULT false,
  durum text NOT NULL DEFAULT 'taslak',
  sira integer NOT NULL DEFAULT 0,
  olusturma timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS yapimlar_slug ON yapimlar (slug);

CREATE TABLE IF NOT EXISTS bolumler (
  id serial PRIMARY KEY,
  yapim_id integer NOT NULL REFERENCES yapimlar(id) ON DELETE CASCADE,
  sezon integer NOT NULL DEFAULT 1,
  no integer NOT NULL,
  ad text NOT NULL,
  ozet text NOT NULL DEFAULT '',
  sure_sn integer NOT NULL DEFAULT 0,
  kapak_url text,
  kaynak_tur text NOT NULL DEFAULT 'link',
  kaynak text NOT NULL DEFAULT '',
  durum text NOT NULL DEFAULT 'taslak',
  yayin_tarihi timestamptz,
  izlenme integer NOT NULL DEFAULT 0,
  olusturma timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bolumler_yapim ON bolumler (yapim_id, sezon, no);

CREATE TABLE IF NOT EXISTS reklamlar (
  id serial PRIMARY KEY,
  ad text NOT NULL,
  kaynak_tur text NOT NULL DEFAULT 'link',
  kaynak text NOT NULL DEFAULT '',
  hedef_url text,
  atla_sn integer DEFAULT 5,
  agirlik integer NOT NULL DEFAULT 1,
  aktif boolean NOT NULL DEFAULT true,
  gosterim integer NOT NULL DEFAULT 0,
  tiklama integer NOT NULL DEFAULT 0,
  olusturma timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ayarlar (
  anahtar text PRIMARY KEY,
  deger jsonb NOT NULL
);
