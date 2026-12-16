import { tumBolumKartlari, vitrinYapimlari } from "@/lib/veri";
import { AfisKarti, BolumKarti } from "@/components/Kartlar";
import { Ikon } from "@/components/Ikon";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ara" };

const kucult = (s: string) => s.toLocaleLowerCase("tr-TR");

export default async function Ara({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim();
  const [yapimlar, bolumler] = await Promise.all([vitrinYapimlari(), tumBolumKartlari()]);
  const k = kucult(q);
  const y = q ? yapimlar.filter((x) => kucult([x.ad, x.ozet, x.slogan, ...x.turler].join(" ")).includes(k)) : yapimlar;
  const b = q ? bolumler.filter((x) => kucult(`${x.ad} ${x.ozet}`).includes(k)) : [];
  return (
    <div className="px-[var(--kenar)] pt-24 pb-10">
      <form action="/ara" className="relative max-w-2xl">
        <Ikon ad="ara" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-soluk" />
        <input name="q" defaultValue={q} autoFocus placeholder="Dizi, film, bölüm ara"
          className="h-14 w-full rounded-2xl bg-yuzey-2 pl-12 pr-4 text-[17px] outline-none ring-1 ring-cizgi placeholder:text-soluk-2 focus:ring-2 focus:ring-white/40" />
      </form>
      <h2 className="mt-10 text-[21px] font-bold tracking-[-0.02em]">{q ? `“${q}” için yapımlar` : "Tüm yapımlar"}</h2>
      {y.length ? (
        <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {y.map((x) => <AfisKarti key={x.id} y={x} genis />)}
        </div>
      ) : (
        <p className="mt-4 text-soluk">Eşleşen yapım bulunamadı.</p>
      )}
      {b.length > 0 && (
        <>
          <h2 className="mt-12 text-[21px] font-bold tracking-[-0.02em]">Bölümler</h2>
          <div className="mt-5 flex flex-wrap gap-4">{b.map((x) => <BolumKarti key={x.id} b={x} ustYazi={`${x.yapimAd} · ${x.no}. Bölüm`} />)}</div>
        </>
      )}
    </div>
  );
}
