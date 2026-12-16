import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { put } from "@vercel/blob";

const IZINLI = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/** Görseli Vercel Blob'a (canlı) ya da public/yuklemeler'e (yerel) kaydeder, adresini döner. */
export async function gorselKaydet(dosya: File, klasor: string): Promise<string> {
  if (!IZINLI.includes(dosya.type)) throw new Error("Sadece JPG, PNG, WEBP ya da AVIF görsel yüklenebilir.");
  if (dosya.size > 4 * 1024 * 1024) throw new Error("Görsel 4 MB'tan küçük olmalı.");
  const uzanti = dosya.type.split("/")[1].replace("jpeg", "jpg");
  const ad = `${klasor}/${crypto.randomUUID()}.${uzanti}`;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const sonuc = await put(ad, dosya, { access: "public", contentType: dosya.type });
    return sonuc.url;
  }
  if (process.env.NODE_ENV === "production")
    throw new Error("Görsel deposu ayarlı değil: Vercel'de Blob deposu oluşturun.");
  const hedef = path.join(process.cwd(), "public", "yuklemeler", ad);
  await fs.mkdir(path.dirname(hedef), { recursive: true });
  await fs.writeFile(hedef, Buffer.from(await dosya.arrayBuffer()));
  return `/yuklemeler/${ad}`;
}
