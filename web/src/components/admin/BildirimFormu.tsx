"use client";
import { useActionState, useState } from "react";
import { bildirimYolla, type IslemDurumu } from "@/app/admin/toplulukIslemleri";

export type BildirimSecenegi = { ad: string; url: string; gorsel: string | null; yapimAd: string; no: number };

export function BildirimFormu({ bolumler }: { bolumler: BildirimSecenegi[] }) {
  const [durum, gonder, bekliyor] = useActionState<IslemDurumu, FormData>(bildirimYolla, undefined);
  const ilk = bolumler[0];
  const [d, setD] = useState({
    baslik: ilk ? `${ilk.yapimAd}: ${ilk.no}. bölüm yayında! 🎬` : "Yeni bölüm yayında! 🎬",
    mesaj: ilk ? `${ilk.ad} seni bekliyor. Kaldığın yerden devam et 👆` : "Parmak Dizi'de yeni bölüm seni bekliyor 👆",
    url: ilk?.url ?? "/",
    gorsel: ilk?.gorsel ?? "",
  });
  const sec = (i: number) => {
    const b = bolumler[i];
    if (b) setD({ baslik: `${b.yapimAd}: ${b.no}. bölüm yayında! 🎬`, mesaj: `${b.ad} seni bekliyor. Kaldığın yerden devam et 👆`, url: b.url, gorsel: b.gorsel ?? "" });
  };
  return (
    <form action={(f) => { if (confirm("Bildirim tüm abonelere gönderilsin mi?")) gonder(f); }} className="a-kart mt-6 space-y-4">
      {bolumler.length > 0 && (
        <label className="block"><span className="a-etiket">Bölümden doldur</span>
          <select onChange={(e) => sec(Number(e.target.value))} className="a-girdi">
            {bolumler.map((b, i) => <option key={b.url} value={i}>{b.yapimAd} · {b.no}. Bölüm: {b.ad}</option>)}
          </select>
        </label>
      )}
      <label className="block"><span className="a-etiket">Başlık</span>
        <input name="baslik" required maxLength={80} value={d.baslik} onChange={(e) => setD({ ...d, baslik: e.target.value })} className="a-girdi" /></label>
      <label className="block"><span className="a-etiket">Mesaj</span>
        <input name="mesaj" required maxLength={200} value={d.mesaj} onChange={(e) => setD({ ...d, mesaj: e.target.value })} className="a-girdi" /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="a-etiket">Açılacak sayfa</span>
          <input name="url" value={d.url} onChange={(e) => setD({ ...d, url: e.target.value })} className="a-girdi" /></label>
        <label className="block"><span className="a-etiket">Büyük görsel (isteğe bağlı, Android/masaüstü)</span>
          <input name="gorsel" value={d.gorsel} onChange={(e) => setD({ ...d, gorsel: e.target.value })} className="a-girdi" /></label>
      </div>
      {durum?.hata && <p className="text-[14px] font-medium text-[#d70015]">{durum.hata}</p>}
      {durum?.tamam && <p className="text-[14px] font-medium text-[#248a3d]">{durum.tamam}</p>}
      <button disabled={bekliyor} className="a-birincil disabled:opacity-60">{bekliyor ? "Gönderiliyor…" : "Bildirimi gönder"}</button>
    </form>
  );
}
