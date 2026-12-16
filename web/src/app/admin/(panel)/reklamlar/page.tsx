import Link from "next/link";
import { adminReklamlar } from "@/lib/adminVeri";
import { ayarGetir, type ReklamAyari } from "@/lib/veri";
import { reklamAyarKaydet } from "@/app/admin/islemler";

export default async function Reklamlar() {
  const [liste, ayar] = await Promise.all([adminReklamlar(), ayarGetir<ReklamAyari>("reklam", { aktif: false, siklik: 3 })]);
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-[32px] font-semibold tracking-[-0.025em]">Reklamlar</h1>
        <Link href="/admin/reklamlar/yeni" className="a-birincil">Yeni reklam</Link>
      </div>

      <form action={reklamAyarKaydet} className="a-kart mt-6 flex flex-wrap items-end gap-5">
        <label className="flex items-center gap-3">
          <input type="checkbox" name="aktif" defaultChecked={ayar.aktif} className="size-5 accent-[#0071e3]" />
          <span className="text-[15px] font-medium">Bölüm öncesi reklamları göster</span>
        </label>
        <label>
          <span className="a-etiket">Sıklık: her kaç bölümde bir</span>
          <input name="siklik" type="number" min={1} defaultValue={ayar.siklik} className="a-girdi w-32" />
        </label>
        <button className="a-ikincil">Kaydet</button>
      </form>

      <div className="a-kart mt-6 p-0 sm:p-0 overflow-hidden">
        <ul className="divide-y divide-black/5">
          {liste.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/reklamlar/${r.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-black/[0.02]">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-[15px] font-medium">{r.ad}</p>
                    <span className={`a-rozet ${r.aktif ? "bg-[#34c759]/15 text-[#248a3d]" : "bg-black/5 text-[#6e6e73]"}`}>{r.aktif ? "Aktif" : "Kapalı"}</span>
                  </div>
                  <p className="text-[13px] text-[#6e6e73]">
                    {r.atlaSn === null ? "Geçilemez" : `${r.atlaSn} sn sonra geçilebilir`} · ağırlık {r.agirlik}
                  </p>
                </div>
                <div className="text-right text-[13px] tabular-nums text-[#6e6e73]">
                  <p><span className="font-medium text-[#1d1d1f]">{r.gosterim.toLocaleString("tr-TR")}</span> gösterim</p>
                  <p><span className="font-medium text-[#1d1d1f]">{r.tiklama.toLocaleString("tr-TR")}</span> tıklama{r.gosterim ? ` (%${((r.tiklama / r.gosterim) * 100).toFixed(1)})` : ""}</p>
                </div>
              </Link>
            </li>
          ))}
          {!liste.length && <li className="px-5 py-10 text-center text-[14px] text-[#6e6e73]">Henüz reklam yok.</li>}
        </ul>
      </div>
    </>
  );
}
