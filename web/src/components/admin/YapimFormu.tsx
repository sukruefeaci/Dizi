"use client";
import { useActionState, useState } from "react";
import type { Yapim } from "@/db/sema";
import { yapimKaydet } from "@/app/admin/islemler";
import { slugYap } from "@/lib/slug";
import { GorselAlani } from "./GorselAlani";

export function YapimFormu({ y }: { y?: Yapim }) {
  const [durum, gonder, bekliyor] = useActionState(yapimKaydet, undefined);
  const [ad, setAd] = useState(y?.ad ?? "");
  const [slug, setSlug] = useState(y?.slug ?? "");
  const [slugElle, setSlugElle] = useState(Boolean(y));
  return (
    <form action={gonder} className="a-kart space-y-5">
      {y && <input type="hidden" name="id" value={y.id} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className="a-etiket">Ad</span>
          <input name="ad" required className="a-girdi" value={ad}
            onChange={(e) => { setAd(e.target.value); if (!slugElle) setSlug(slugYap(e.target.value)); }} />
        </label>
        <label>
          <span className="a-etiket">Tür</span>
          <select name="tur" defaultValue={y?.tur ?? "dizi"} className="a-girdi">
            <option value="dizi">Dizi</option>
            <option value="film">Film</option>
          </select>
        </label>
        <label>
          <span className="a-etiket">Format</span>
          <select name="yon" defaultValue={y?.yon ?? "dikey"} className="a-girdi">
            <option value="dikey">Dikey (9:16): telefonda kaydırarak izlenir</option>
            <option value="yatay">Yatay (16:9): klasik oynatıcı</option>
          </select>
        </label>
        <label className="sm:col-span-2">
          <span className="a-etiket">Slogan</span>
          <input name="slogan" defaultValue={y?.slogan} className="a-girdi" placeholder="Tek cümlelik çarpıcı tanıtım" />
        </label>
        <label className="sm:col-span-2">
          <span className="a-etiket">Özet</span>
          <textarea name="ozet" defaultValue={y?.ozet} rows={4} className="a-girdi" />
        </label>
        <label>
          <span className="a-etiket">Kategoriler (virgülle)</span>
          <input name="turler" defaultValue={y?.turler.join(", ")} className="a-girdi" placeholder="Gizem, Dram" />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label>
            <span className="a-etiket">Yıl</span>
            <input name="yil" type="number" defaultValue={y?.yil ?? new Date().getFullYear()} className="a-girdi" />
          </label>
          <label>
            <span className="a-etiket">Yaş sınırı</span>
            <select name="yasSiniri" defaultValue={y?.yasSiniri ?? "7+"} className="a-girdi">
              {["Genel", "7+", "13+", "16+", "18+"].map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="flex flex-wrap gap-8 border-t border-black/5 pt-5">
        <GorselAlani ad="afis" etiket="Afiş (dikey)" mevcut={y?.afisUrl} oran="dikey" aciklama="Önerilen 1080×1920" />
        <div className="min-w-[240px] flex-1">
          <GorselAlani ad="kapak" etiket="Vitrin görseli (yatay)" mevcut={y?.kapakUrl} oran="yatay" aciklama="Geniş ekranlarda büyük vitrin. Önerilen 1920×1080" />
        </div>
      </div>

      <div className="grid gap-5 border-t border-black/5 pt-5 sm:grid-cols-3">
        <label>
          <span className="a-etiket">Durum</span>
          <select name="durum" defaultValue={y?.durum ?? "taslak"} className="a-girdi">
            <option value="taslak">Taslak: sitede görünmez</option>
            <option value="yakinda">Yakında: tanıtım olarak görünür</option>
            <option value="yayinda">Yayında</option>
          </select>
        </label>
        <label>
          <span className="a-etiket">Sıra</span>
          <input name="sira" type="number" defaultValue={y?.sira ?? 0} className="a-girdi" />
        </label>
        <label>
          <span className="a-etiket">Adres</span>
          <div className="flex items-center rounded-xl border border-black/10 bg-white pl-3 text-[14px] text-[#6e6e73] focus-within:border-[#0071e3]">
            /dizi/
            <input name="slug" value={slug} onChange={(e) => { setSlug(e.target.value); setSlugElle(true); }} className="h-11 min-w-0 flex-1 bg-transparent pr-3 text-[#1d1d1f] outline-none" />
          </div>
        </label>
        <label className="flex items-center gap-3 sm:col-span-3">
          <input type="checkbox" name="oneCikan" defaultChecked={y?.oneCikan} className="size-5 accent-[#0071e3]" />
          <span className="text-[15px]">Ana sayfada öne çıkar <span className="text-[#6e6e73]">(büyük vitrin)</span></span>
        </label>
      </div>

      <div className="flex items-center gap-3 border-t border-black/5 pt-5">
        <button disabled={bekliyor} className="a-birincil">{bekliyor ? "Kaydediliyor…" : y ? "Değişiklikleri kaydet" : "Oluştur"}</button>
        {durum?.hata && <p className="text-[14px] text-[#d70015]">{durum.hata}</p>}
        {durum?.tamam && <p className="text-[14px] text-[#248a3d]">{durum.tamam}</p>}
      </div>
    </form>
  );
}
