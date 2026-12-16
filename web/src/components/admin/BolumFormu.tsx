"use client";
import { useActionState, useCallback, useState } from "react";
import type { Bolum } from "@/db/sema";
import { bolumKaydet } from "@/app/admin/islemler";
import { GorselAlani } from "./GorselAlani";
import { VideoKaynagi } from "./VideoKaynagi";

const yerelTarih = (d: Date | null | undefined) => {
  if (!d) return "";
  const t = new Date(d);
  t.setMinutes(t.getMinutes() - t.getTimezoneOffset());
  return t.toISOString().slice(0, 16);
};

export function BolumFormu({ yapimId, yon, film, b, siradakiNo, bunnyHazir }: {
  yapimId: number; yon: "dikey" | "yatay"; film: boolean; b?: Bolum; siradakiNo: number; bunnyHazir: boolean;
}) {
  const [durum, gonder, bekliyor] = useActionState(bolumKaydet, undefined);
  const [yayin, setYayin] = useState(b?.durum ?? "taslak");
  const [sure, setSure] = useState(b?.sureSn ?? 0);
  const [ad, setAd] = useState(b?.ad ?? "");
  const sureGeldi = useCallback((sn: number) => setSure(sn), []);

  return (
    <form action={(f) => { f.set("yayinTarihi", f.get("yayinTarihiYerel") ? new Date(String(f.get("yayinTarihiYerel"))).toISOString() : ""); return gonder(f); }} className="space-y-6">
      <input type="hidden" name="yapimId" value={yapimId} />
      {b && <input type="hidden" name="id" value={b.id} />}

      <div className="a-kart">
        <h2 className="mb-4 text-[17px] font-semibold">Video</h2>
        <VideoKaynagi tur={b?.kaynakTur} kaynak={b?.kaynak} bunnyHazir={bunnyHazir} baslik={ad} onSure={sureGeldi} />
      </div>

      <div className="a-kart grid gap-5 sm:grid-cols-4">
        <label className="sm:col-span-4">
          <span className="a-etiket">{film ? "Başlık" : "Bölüm adı"}</span>
          <input name="ad" required className="a-girdi" value={ad} onChange={(e) => setAd(e.target.value)} />
        </label>
        <label className={film ? "hidden" : ""}>
          <span className="a-etiket">Sezon</span>
          <input name="sezon" type="number" min={1} defaultValue={b?.sezon ?? 1} className="a-girdi" />
        </label>
        <label className={film ? "hidden" : ""}>
          <span className="a-etiket">Bölüm no</span>
          <input name="no" type="number" min={1} defaultValue={b?.no ?? siradakiNo} className="a-girdi" />
        </label>
        <label className={film ? "sm:col-span-4" : "sm:col-span-2"}>
          <span className="a-etiket">Süre (saniye)</span>
          <input name="sureSn" type="number" min={0} value={sure} onChange={(e) => setSure(Number(e.target.value))} className="a-girdi" />
          <span className="mt-1 block text-[12px] text-[#6e6e73]">Yüklenen videolarda otomatik dolar.</span>
        </label>
        <label className="sm:col-span-4">
          <span className="a-etiket">Özet</span>
          <textarea name="ozet" rows={3} defaultValue={b?.ozet} className="a-girdi" />
        </label>
        <div className="sm:col-span-4">
          <GorselAlani ad="kapak" etiket="Küçük resim (isteğe bağlı)" mevcut={b?.kapakUrl} oran={yon} aciklama="Boş bırakılırsa videodan otomatik alınır (Bunny / YouTube)." />
        </div>
      </div>

      <div className="a-kart grid gap-5 sm:grid-cols-2">
        <label>
          <span className="a-etiket">Yayın durumu</span>
          <select name="durum" value={yayin} onChange={(e) => setYayin(e.target.value as typeof yayin)} className="a-girdi">
            <option value="taslak">Taslak</option>
            <option value="yayinda">Hemen yayınla</option>
            <option value="zamanli">İleri tarihte yayınla</option>
          </select>
        </label>
        {yayin === "zamanli" && (
          <label>
            <span className="a-etiket">Yayın tarihi ve saati</span>
            <input name="yayinTarihiYerel" type="datetime-local" defaultValue={yerelTarih(b?.yayinTarihi)} className="a-girdi" />
          </label>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button disabled={bekliyor} className="a-birincil h-11 px-6">{bekliyor ? "Kaydediliyor…" : "Kaydet"}</button>
        {durum?.hata && <p className="text-[14px] text-[#d70015]">{durum.hata}</p>}
      </div>
    </form>
  );
}
