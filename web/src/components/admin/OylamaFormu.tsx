"use client";
import { useActionState, useEffect, useRef } from "react";
import { oylamaOlustur, type IslemDurumu } from "@/app/admin/toplulukIslemleri";

export function OylamaFormu() {
  const [durum, gonder, bekliyor] = useActionState<IslemDurumu, FormData>(oylamaOlustur, undefined);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (durum?.tamam) form.current?.reset(); }, [durum]);
  return (
    <form ref={form} action={gonder} className="a-kart mt-6 space-y-4">
      <p className="text-[17px] font-semibold">Yeni oylama</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="a-etiket">Başlık</span><input name="baslik" required maxLength={120} defaultValue="Sıradaki diziyi sen seç!" className="a-girdi" /></label>
        <label><span className="a-etiket">Açıklama (isteğe bağlı)</span><input name="aciklama" maxLength={300} placeholder="En çok oyu alan hikâyeyi çekiyoruz." className="a-girdi" /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <fieldset key={i} className="space-y-2 rounded-xl bg-yuzey-2/60 p-4">
            <legend className="text-[13px] font-semibold text-soluk">Seçenek {i + 1}{i > 1 ? " (isteğe bağlı)" : ""}</legend>
            <input name={`ad${i}`} required={i < 2} maxLength={80} placeholder="Dizi adı" className="a-girdi" />
            <input name={`aciklama${i}`} maxLength={200} placeholder="Tek cümlelik hikâye" className="a-girdi" />
            <label className="block text-[13px] text-soluk">Görsel (isteğe bağlı; tüm görseller toplam 4 MB’ı geçmesin)
              <input name={`gorsel${i}`} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="mt-1 block w-full text-[13px]" />
            </label>
          </fieldset>
        ))}
      </div>
      <label className="flex items-center gap-3">
        <input type="checkbox" name="aktif" defaultChecked className="size-5 accent-[#0071e3]" />
        <span className="text-[15px] font-medium">Hemen ana sayfada yayınla (diğer oylamalar kapanır)</span>
      </label>
      {durum?.hata && <p className="text-[14px] font-medium text-[#d70015]">{durum.hata}</p>}
      {durum?.tamam && <p className="text-[14px] font-medium text-[#248a3d]">{durum.tamam}</p>}
      <button disabled={bekliyor} className="a-birincil disabled:opacity-60">{bekliyor ? "Kaydediliyor…" : "Oylamayı oluştur"}</button>
    </form>
  );
}
