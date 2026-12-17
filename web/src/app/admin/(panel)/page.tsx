import Link from "next/link";
import { adminOzet } from "@/lib/adminVeri";
import { bunnyHazirMi } from "@/lib/bunny";
import { hazirIcerikYukle } from "../islemler";

export default async function GenelBakis() {
  const { sayilar, enCok } = await adminOzet();
  const uyarilar = [
    !bunnyHazirMi() && "Bunny Stream bağlı değil: panelden video yükleme kapalı. YouTube/Vimeo/bağlantı kaynakları çalışır.",
    !process.env.BLOB_READ_WRITE_TOKEN && process.env.NODE_ENV === "production" && "Görsel deposu (Vercel Blob) bağlı değil: afiş yüklenemez.",
    !process.env.ADMIN_SIFRE && "ADMIN_SIFRE tanımlı değil: yerelde varsayılan şifre “admin” kullanılıyor.",
    !process.env.DATABASE_URL && !process.env.POSTGRES_URL && "DATABASE_URL tanımlı değil: yerel geliştirme veritabanı kullanılıyor.",
  ].filter(Boolean) as string[];

  return (
    <>
      <h1 className="text-[32px] font-semibold tracking-[-0.025em]">Genel bakış</h1>
      {uyarilar.length > 0 && (
        <div className="mt-6 space-y-2">
          {uyarilar.map((u) => (
            <p key={u} className="rounded-xl bg-vurgu/12 px-4 py-3 text-[14px] text-vurgu">{u}</p>
          ))}
        </div>
      )}
      {sayilar.yapim === 0 && (
        <form action={hazirIcerikYukle} className="a-kart mt-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[17px] font-semibold">Site boş: hazır dizilerinizi ekleyin</p>
            <p className="mt-0.5 text-[14px] text-soluk">
              Yarının Haberi (7 bölüm: ad, özet, kapak, süre) ve Devir Teslim (yakında) eklenir. Bölümler taslak gelir; her birine videosunu ekleyip yayınlayın.
            </p>
          </div>
          <button className="a-birincil">Hazır içeriği ekle</button>
        </form>
      )}
      {sayilar.yeniMesaj > 0 && (
        <Link href="/admin/mesajlar" className="a-kart mt-6 flex items-center justify-between gap-4 transition hover:opacity-90">
          <p className="text-[16px] font-semibold">💌 {sayilar.yeniMesaj} okunmamış mesaj var</p>
          <span className="a-birincil">Oku</span>
        </Link>
      )}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ["Yapım", sayilar.yapim],
          ["Bölüm", sayilar.bolum],
          ["İzlenme", sayilar.izlenme],
          ["Reklam gösterimi", sayilar.reklamGosterim],
        ].map(([k, v]) => (
          <div key={k} className="a-kart">
            <p className="text-[13px] text-soluk">{k}</p>
            <p className="mt-1 text-[32px] font-semibold tracking-[-0.02em] tabular-nums">{Number(v).toLocaleString("tr-TR")}</p>
          </div>
        ))}
      </div>
      <div className="a-kart mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-[19px] font-semibold">En çok izlenen bölümler</h2>
          <Link href="/admin/yapimlar/yeni" className="a-birincil">Yeni dizi / film</Link>
        </div>
        <ul className="mt-4 divide-y divide-cizgi">
          {enCok.map((b, i) => (
            <li key={b.id} className="flex items-center gap-4 py-3">
              <span className="w-5 text-[14px] text-soluk tabular-nums">{i + 1}</span>
              <Link href={`/admin/yapimlar/${b.yapimId}/bolum/${b.id}`} className="min-w-0 flex-1 hover:underline">
                <p className="truncate text-[15px] font-medium">{b.no}. Bölüm · {b.ad}</p>
                <p className="text-[13px] text-soluk">{b.yapim}</p>
              </Link>
              <span className="text-[15px] font-medium tabular-nums">{b.izlenme.toLocaleString("tr-TR")}</span>
            </li>
          ))}
          {!enCok.length && <li className="py-6 text-center text-[14px] text-soluk">Henüz bölüm yok.</li>}
        </ul>
      </div>
    </>
  );
}
