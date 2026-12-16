import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { sureYaz, yapimGetir } from "@/lib/veri";
import { metaYazi } from "@/components/Vitrin";
import { DevamDugmesi } from "@/components/DevamDugmesi";
import { ListeDugmesi } from "@/components/ListeDugmesi";
import { BolumIlerlemesi } from "@/components/BolumIlerlemesi";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await yapimGetir((await params).slug);
  if (!s) return {};
  return {
    title: s.yapim.ad,
    description: s.yapim.ozet,
    openGraph: { title: s.yapim.ad, description: s.yapim.slogan || s.yapim.ozet, images: [s.yapim.kapakUrl ?? s.yapim.afisUrl ?? ""] },
  };
}

export default async function YapimSayfasi({ params }: Props) {
  const s = await yapimGetir((await params).slug);
  if (!s) notFound();
  const { yapim: y, bolumler } = s;
  const dikey = y.yon === "dikey";
  const sezonlar = [...new Set(bolumler.map((b) => b.sezon))];
  const meta = metaYazi({ ...y, bolumSayisi: bolumler.length });

  return (
    <>
      <section className="relative min-h-[78svh] w-full overflow-hidden">
        <picture>
          {y.kapakUrl && <source media="(min-width: 768px)" srcSet={y.kapakUrl} />}
          <img src={y.afisUrl ?? y.kapakUrl ?? ""} alt="" className="absolute inset-0 size-full object-cover object-top md:object-center" />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/10" />
        <div className="absolute inset-0 hidden md:block bg-gradient-to-r from-black/90 via-black/40 to-transparent" />
        <div className="relative flex min-h-[78svh] flex-col justify-end px-[var(--kenar)] pb-10 pt-28 anim-belir">
          <div className="max-w-2xl">
            <h1 className={`baslik-buyuk text-[44px] sm:text-[64px] lg:text-[76px] ${y.afisUrl ? "sr-only md:not-sr-only md:block" : ""}`}>{y.ad}</h1>
            <p className="mt-3 flex flex-wrap items-center gap-x-2 text-[14px] text-soluk">
              <span className="rounded-[5px] border border-white/40 px-1.5 text-[12px] font-semibold text-white/80">{y.yasSiniri}</span>
              {meta.map((m, i) => (
                <span key={i} className="flex items-center gap-2">{i > 0 && <span className="text-soluk-2">·</span>}{m}</span>
              ))}
            </p>
            {y.slogan && <p className="mt-5 text-[20px] sm:text-[24px] font-semibold tracking-[-0.015em]">{y.slogan}</p>}
            <p className="mt-3 text-[15px] sm:text-[17px] leading-relaxed text-white/80">{y.ozet}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {y.durum === "yakinda" ? (
                <span className="dugme-cam cursor-default">Çok yakında</span>
              ) : (
                <DevamDugmesi slug={y.slug} bolumler={bolumler.map((b) => ({ id: b.id, no: b.no }))} />
              )}
              <ListeDugmesi slug={y.slug} />
            </div>
          </div>
        </div>
      </section>

      {bolumler.length > 0 && y.tur === "dizi" && (
        <section className="px-[var(--kenar)] pt-6">
          {sezonlar.map((sz) => (
            <div key={sz} className="mb-12">
              <h2 className="text-[24px] font-bold tracking-[-0.02em]">
                {sezonlar.length > 1 ? `${sz}. Sezon` : "Bölümler"}
              </h2>
              <div className={dikey
                ? "mt-5 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
                : "mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"}>
                {bolumler.filter((b) => b.sezon === sz).map((b) => (
                  <Link key={b.id} href={`/izle/${y.slug}/${b.id}`} className="group block">
                    <div className={`relative overflow-hidden rounded-2xl bg-yuzey kart-golge ${dikey ? "aspect-[9/16]" : "aspect-video"}`}>
                      {b.kapakUrl && <img src={b.kapakUrl} alt="" loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-[1.04]" />}
                      <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10" />
                      <div className="absolute inset-0 grid place-items-center bg-black/0 transition group-hover:bg-black/30">
                        <span className="grid size-12 place-items-center rounded-full bg-white text-black opacity-0 scale-90 transition group-hover:opacity-100 group-hover:scale-100">
                          <svg viewBox="0 0 24 24" className="size-5 translate-x-[1px]" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.52.85l12.2-7.5a1 1 0 0 0 0-1.7L8.52 3.65A1 1 0 0 0 7 4.5Z" /></svg>
                        </span>
                      </div>
                      <BolumIlerlemesi bolumId={b.id} />
                    </div>
                    <p className="mt-3 text-[12px] font-medium uppercase tracking-wide text-soluk-2">
                      {b.no}. Bölüm {b.sureSn ? `· ${sureYaz(b.sureSn)}` : ""}
                    </p>
                    <p className="mt-0.5 text-[16px] font-semibold leading-snug">{b.ad}</p>
                    <p className="mt-1 line-clamp-3 text-[14px] leading-relaxed text-soluk">{b.ozet}</p>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      <section className="px-[var(--kenar)] pb-8">
        <h2 className="text-[24px] font-bold tracking-[-0.02em]">Hakkında</h2>
        <dl className="mt-4 grid max-w-3xl grid-cols-2 gap-x-8 gap-y-4 text-[14px] sm:grid-cols-4">
          {[
            ["Tür", y.turler.join(", ") || "—"],
            ["Yıl", y.yil ?? "—"],
            ["Yaş sınırı", y.yasSiniri],
            ["Format", dikey ? "Dikey (9:16)" : "Yatay (16:9)"],
          ].map(([k, v]) => (
            <div key={String(k)}>
              <dt className="text-soluk-2">{k}</dt>
              <dd className="mt-0.5 font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
