/** Sitenin adı ve kimliği: isim değişirse sadece burayı değiştirin. */
const varsayilanUrl = process.env.VERCEL_ENV === "production" ? "https://www.parmakdizi.com" : "http://localhost:3000";

export const SITE = {
  ad: "Parmak Dizi",
  kisaAd: "Parmak",
  aciklama:
    "Türkçe dikey animasyon dizilerini ücretsiz izle. Telefon için çekilmiş kısa bölümler: kaydır, sıradaki bölüm başlasın.",
  slogan: "Dikey animasyon dizileri",
  anahtarKelimeler: [
    "dikey dizi",
    "dikey animasyon dizisi",
    "animasyon dizi izle",
    "kısa dizi",
    "mini dizi",
    "türkçe animasyon",
    "çizgi dizi izle",
    "ücretsiz dizi izle",
  ],
  url: (process.env.SITE_URL ?? varsayilanUrl).replace(/\/+$/, ""),
};
