import { asc, desc } from "drizzle-orm";
import { db, sema } from "@/db";
import { adminGerekli } from "@/lib/oturum";
import { oylamaDurum, oylamaSil } from "@/app/admin/toplulukIslemleri";
import { OylamaFormu } from "@/components/admin/OylamaFormu";
import { SilDugmesi } from "@/components/admin/SilDugmesi";

export const dynamic = "force-dynamic";

export default async function Oylamalar() {
  await adminGerekli();
  const [liste, secenekler] = await Promise.all([
    db.select().from(sema.oylamalar).orderBy(desc(sema.oylamalar.id)),
    db.select().from(sema.oylamaSecenekleri).orderBy(asc(sema.oylamaSecenekleri.sira), asc(sema.oylamaSecenekleri.id)),
  ]);
  return (
    <>
      <h1 className="text-[32px] font-semibold tracking-[-0.025em]">Oylamalar</h1>
      <p className="mt-1 text-[15px] text-soluk">
        “Sıradaki diziyi sen seç”: aktif oylama ana sayfadaki “Parmak’ın köşesi”nde görünür. Aynı anda bir oylama açık olur; her cihaz/ağ bir kez oy verir.
      </p>
      <OylamaFormu />
      <div className="mt-6 space-y-3">
        {liste.map((o) => {
          const s = secenekler.filter((x) => x.oylamaId === o.id);
          const toplam = s.reduce((t, x) => t + x.oy, 0);
          const enCok = Math.max(0, ...s.map((x) => x.oy));
          return (
            <article key={o.id} className={`a-kart ${o.aktif ? "ring-2 ring-vurgu/40" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 text-[17px] font-semibold">
                    {o.baslik}
                    <span className={`a-rozet ${o.aktif ? "bg-[#34c759]/15 text-[#248a3d]" : "bg-yuzey-2 text-soluk"}`}>{o.aktif ? "Yayında" : "Kapalı"}</span>
                  </p>
                  <p className="text-[13px] text-soluk">{toplam.toLocaleString("tr-TR")} oy{o.aciklama ? ` · ${o.aciklama}` : ""}</p>
                </div>
                <div className="flex gap-2">
                  <form action={oylamaDurum}>
                    <input type="hidden" name="id" value={o.id} />
                    <input type="hidden" name="aktif" value={o.aktif ? "0" : "1"} />
                    <button className="a-ikincil">{o.aktif ? "Kapat" : "Yayınla"}</button>
                  </form>
                  <SilDugmesi islem={oylamaSil} alanlar={{ id: o.id }} soru="Oylama ve tüm oyları silinsin mi?" />
                </div>
              </div>
              <ul className="mt-4 space-y-2.5">
                {s.map((x) => {
                  const y = toplam ? Math.round((x.oy / toplam) * 100) : 0;
                  return (
                    <li key={x.id}>
                      <div className="flex justify-between text-[14px]">
                        <span className="font-medium">{x.oy === enCok && x.oy > 0 ? "🏆 " : ""}{x.ad}</span>
                        <span className="tabular-nums text-soluk">{x.oy} oy · %{y}</span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-yuzey-2"><div className="h-full rounded-full bg-vurgu" style={{ width: `${y}%` }} /></div>
                    </li>
                  );
                })}
              </ul>
            </article>
          );
        })}
        {!liste.length && <p className="a-kart py-10 text-center text-[14px] text-soluk">Henüz oylama yok. Yukarıdan ilkini oluşturun.</p>}
      </div>
    </>
  );
}
