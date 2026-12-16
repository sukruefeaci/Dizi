const renkler: Record<string, string> = {
  yayinda: "bg-[#34c759]/15 text-[#248a3d]",
  taslak: "bg-black/5 text-[#6e6e73]",
  yakinda: "bg-[#0071e3]/10 text-[#0066cc]",
  zamanli: "bg-[#ff9500]/15 text-[#b25000]",
};
const adlar: Record<string, string> = { yayinda: "Yayında", taslak: "Taslak", yakinda: "Yakında", zamanli: "Zamanlı" };

export function DurumRozeti({ durum }: { durum: string }) {
  return <span className={`a-rozet ${renkler[durum] ?? renkler.taslak}`}>{adlar[durum] ?? durum}</span>;
}
