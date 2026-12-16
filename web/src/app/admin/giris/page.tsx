"use client";
import { useActionState } from "react";
import { girisYap } from "../islemler";
import { SITE } from "@/lib/site";

export default function Giris() {
  const [durum, gonder, bekliyor] = useActionState(girisYap, undefined);
  return (
    <div className="grid min-h-dvh place-items-center px-5">
      <form action={gonder} className="a-kart w-full max-w-sm text-center">
        <img src="/ikon-512.png" alt="" className="mx-auto size-16 rounded-[18px]" />
        <h1 className="mt-4 text-[24px] font-semibold tracking-[-0.02em]">{SITE.ad} Yönetim</h1>
        <p className="mt-1 text-[14px] text-[#6e6e73]">Devam etmek için şifrenizi girin.</p>
        <input name="sifre" type="password" autoFocus required placeholder="Şifre" className="a-girdi mt-6 text-center" autoComplete="current-password" />
        {durum?.hata && <p className="mt-3 text-[14px] text-[#d70015]">{durum.hata}</p>}
        <button disabled={bekliyor} className="a-birincil mt-4 w-full h-11">{bekliyor ? "Giriş yapılıyor…" : "Giriş yap"}</button>
      </form>
    </div>
  );
}
