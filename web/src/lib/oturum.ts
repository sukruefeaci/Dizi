import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";

const CEREZ = "pd_admin";
const GELISTIRME = process.env.NODE_ENV !== "production";

function gizli(): Uint8Array {
  const s = process.env.OTURUM_GIZLI ?? (GELISTIRME ? "yerel-gelistirme-gizli-anahtari" : "");
  if (!s) throw new Error("OTURUM_GIZLI ortam değişkeni tanımlı değil.");
  return new TextEncoder().encode(s);
}

function adminSifresi(): string | null {
  return process.env.ADMIN_SIFRE ?? (GELISTIRME ? "admin" : null);
}

export function sifreDogruMu(girilen: string): boolean {
  const dogru = adminSifresi();
  if (!dogru) return false;
  const a = crypto.createHash("sha256").update(girilen).digest();
  const b = crypto.createHash("sha256").update(dogru).digest();
  return crypto.timingSafeEqual(a, b);
}

export async function oturumAc() {
  const jeton = await new SignJWT({ rol: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(gizli());
  (await cookies()).set(CEREZ, jeton, {
    httpOnly: true,
    secure: !GELISTIRME,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function oturumKapat() {
  (await cookies()).delete(CEREZ);
}

export async function adminMi(): Promise<boolean> {
  const jeton = (await cookies()).get(CEREZ)?.value;
  if (!jeton) return false;
  try {
    const { payload } = await jwtVerify(jeton, gizli());
    return payload.rol === "admin";
  } catch {
    return false;
  }
}

/** Her admin sayfasında ve işleminde çağrılır. */
export async function adminGerekli() {
  if (!(await adminMi())) redirect("/admin/giris");
}
