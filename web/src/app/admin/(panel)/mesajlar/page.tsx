import { adminMesajlar } from "@/lib/adminVeri";
import { mesajOkundu, mesajSil } from "@/app/admin/islemler";
import { mesajOneCikar } from "@/app/admin/toplulukIslemleri";
import { SilDugmesi } from "@/components/admin/SilDugmesi";

const KONU: Record<string, string> = {
  parmak: "👆 Parmak'a",
  genel: "💬 Genel", oneri: "💡 Öneri", hata: "🐞 Hata", isbirligi: "🤝 İş birliği",
  reklam: "📣 Reklam", telif: "©️ Telif", kvkk: "🔒 KVKK",
};

const tarih = (d: Date) =>
  new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Istanbul" }).format(d);

export default async function Mesajlar() {
  const liste = await adminMesajlar();
  const yeni = liste.filter((m) => !m.okundu).length;
  return (
    <>
      <h1 className="text-[32px] font-semibold tracking-[-0.025em]">Mesajlar</h1>
      <p className="mt-1 text-[15px] text-soluk">
        İletişim formundan gelenler. Paylaşım izni verilen “Parmak’a yaz” mesajlarını “Sitede öne çıkar” ile ana sayfadaki “İzleyicilerden” köşesine koyabilirsiniz (yalnızca ilk ad görünür). {yeni > 0 ? `${yeni} okunmamış.` : "Hepsi okundu."} Cevap için “Yanıtla”ya basın; e-posta uygulamanız açılır.
      </p>
      <div className="mt-6 space-y-3">
        {liste.map((m) => (
          <article key={m.id} className={`a-kart ${m.okundu ? "opacity-70" : "ring-2 ring-vurgu/40"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-[16px] font-semibold">
                  {!m.okundu && <span className="size-2 rounded-full bg-vurgu" />}
                  {m.ad}
                  <span className="rounded-full bg-yuzey-2 px-2.5 py-0.5 text-[12px] font-medium text-soluk">{KONU[m.konu] ?? m.konu}</span>
                  {m.paylasimIzni && <span className="rounded-full bg-[#34c759]/15 px-2.5 py-0.5 text-[12px] font-medium text-[#248a3d]">Paylaşılabilir</span>}
                  {m.oneCikan && <span className="rounded-full bg-vurgu/15 px-2.5 py-0.5 text-[12px] font-medium text-vurgu">★ Sitede</span>}
                </p>
                <p className="mt-0.5 text-[13px] text-soluk">{m.eposta} · {tarih(m.olusturma)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a href={`mailto:${m.eposta}?subject=${encodeURIComponent("Re: Parmak Dizi")}`} className="a-birincil">Yanıtla</a>
                {m.paylasimIzni && (
                  <form action={mesajOneCikar}>
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="one" value={m.oneCikan ? "0" : "1"} />
                    <button className="a-ikincil">{m.oneCikan ? "Siteden kaldır" : "★ Sitede öne çıkar"}</button>
                  </form>
                )}
                <form action={mesajOkundu}>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="okundu" value={m.okundu ? "0" : "1"} />
                  <button className="a-ikincil">{m.okundu ? "Okunmadı yap" : "Okundu"}</button>
                </form>
                <SilDugmesi islem={mesajSil} alanlar={{ id: m.id }} soru="Bu mesaj silinsin mi?" />
              </div>
            </div>
            <p className="mt-4 whitespace-pre-wrap text-[15px] leading-relaxed">{m.mesaj}</p>
          </article>
        ))}
        {!liste.length && <p className="a-kart py-12 text-center text-[15px] text-soluk">Henüz mesaj yok. İletişim sayfası: /iletisim</p>}
      </div>
    </>
  );
}
