import { slugYap } from "./slug";

/** Tür adları, emojileri ve tür sayfalarının tanıtım yazıları (istemci tarafında da kullanılır). */
export const TUR_EMOJI: Record<string, string> = {
  Gizem: "🔍", Gerilim: "😱", Dram: "🎭", Komedi: "😂", Aksiyon: "💥", Romantik: "💘", Aile: "🏡", Fantastik: "🐉",
  Bilimkurgu: "🚀", "Bilim kurgu": "🚀", Korku: "👻", Macera: "🧭", Animasyon: "✏️", Gençlik: "🎒", Suç: "🕵️", Tarih: "🏛️",
};

const TANITIM: Record<string, string> = {
  Gizem: "Her bölüm yeni bir ipucu, her ipucu yeni bir soru. Çözmeden bırakamayacağın gizem animasyon dizileri.",
  Gerilim: "Kalbini hızlandıran, bir sonraki bölüme kaydırmadan duramayacağın gerilim animasyon dizileri.",
  Dram: "Karakterleriyle bağ kuracağın, duygusu yüksek dram animasyon dizileri.",
  Komedi: "Kısa bölümlerde bol kahkaha. Gününü güzelleştirecek komedi animasyon dizileri.",
  Aksiyon: "Hızlı kurgulu, nefes nefese aksiyon animasyon dizileri.",
  Romantik: "Kalpleri ısıtan romantik animasyon dizileri, telefon ekranına göre çekildi.",
  Aile: "Her yaştan izleyicinin birlikte izleyebileceği aile animasyon dizileri.",
  Fantastik: "Büyülü dünyalar ve sıra dışı karakterlerle fantastik animasyon dizileri.",
  Bilimkurgu: "Geleceğe, teknolojiye ve uzaya uzanan bilimkurgu animasyon dizileri.",
  Korku: "Gece yalnız izlemeye cesaret edebilir misin? Korku animasyon dizileri.",
  Macera: "Keşif ve yolculuk dolu macera animasyon dizileri.",
  Suç: "Suçlular, dedektifler ve bitmeyen sorgular: suç animasyon dizileri.",
};

export const turEmoji = (t: string) => TUR_EMOJI[t] ?? "🎬";
export const turSlug = (t: string) => slugYap(t);
export const turHref = (t: string) => `/tur/${turSlug(t)}`;
export const turTanitim = (t: string) =>
  TANITIM[t] ?? `${t} türündeki dikey animasyon dizileri. Telefon için çekilmiş kısa bölümler, ücretsiz izle.`;
