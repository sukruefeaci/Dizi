"use client";
import { useActionState, useState } from "react";
import type { Reklam } from "@/db/sema";
import { reklamKaydet } from "@/app/admin/islemler";
import { VideoKaynagi } from "./VideoKaynagi";

export function ReklamFormu({ r, bunnyHazir }: { r?: Reklam; bunnyHazir: boolean }) {
  const [durum, gonder, bekliyor] = useActionState(reklamKaydet, undefined);
  const [ad, setAd] = useState(r?.ad ?? "");
  const [atlanamaz, setAtlanamaz] = useState(r ? r.atlaSn === null : false);
  return (
    <form action={gonder} className="space-y-6">
      {r && <input type="hidden" name="id" value={r.id} />}
      <div className="a-kart">
        <h2 className="mb-4 text-[17px] font-semibold">Reklam videosu</h2>
        <VideoKaynagi tur={r?.kaynakTur} kaynak={r?.kaynak} bunnyHazir={bunnyHazir} baslik={`Reklam: ${ad}`} sadeceBunnyVeLink />
      </div>
      <div className="a-kart grid gap-5 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className="a-etiket">Reklam adı (sadece panelde görünür)</span>
          <input name="ad" required className="a-girdi" value={ad} onChange={(e) => setAd(e.target.value)} placeholder="Ör. Kafe sponsorluğu: Aralık" />
        </label>
        <label className="sm:col-span-2">
          <span className="a-etiket">Tıklanınca gidilecek adres (isteğe bağlı) · Sitenin paylaşım videosu için: https://www.parmakdizi.com/#paylas</span>
          <input name="hedefUrl" type="url" defaultValue={r?.hedefUrl ?? ""} className="a-girdi" placeholder="https://…" />
        </label>
        <label>
          <span className="a-etiket">Kaç saniye sonra geçilebilir</span>
          <input name="atlaSn" type="number" min={0} defaultValue={r?.atlaSn ?? 5} disabled={atlanamaz} className="a-girdi disabled:opacity-50" />
        </label>
        <label>
          <span className="a-etiket">Ağırlık (çok reklam varsa gösterim payı)</span>
          <input name="agirlik" type="number" min={1} defaultValue={r?.agirlik ?? 1} className="a-girdi" />
        </label>
        <label className="flex items-center gap-3">
          <input type="checkbox" name="atlanamaz" checked={atlanamaz} onChange={(e) => setAtlanamaz(e.target.checked)} className="size-5 accent-[#0071e3]" />
          <span className="text-[15px]">Geçilemez reklam</span>
        </label>
        <label className="flex items-center gap-3">
          <input type="checkbox" name="aktif" defaultChecked={r?.aktif ?? true} className="size-5 accent-[#0071e3]" />
          <span className="text-[15px]">Aktif</span>
        </label>
      </div>
      <div className="flex items-center gap-3">
        <button disabled={bekliyor} className="a-birincil h-11 px-6">{bekliyor ? "Kaydediliyor…" : "Kaydet"}</button>
        {durum?.hata && <p className="text-[14px] text-kirmizi">{durum.hata}</p>}
      </div>
    </form>
  );
}
