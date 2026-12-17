import Link from "next/link";

export default function Bulunamadi() {
  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-6 text-center">
      <div className="anim-damla pointer-events-none absolute left-[15%] top-[20%] size-80 rounded-full isik [--i:var(--color-vurgu)] opacity-[.20]" />
      <div className="anim-damla pointer-events-none absolute bottom-[15%] right-[15%] size-80 rounded-full isik [--i:var(--color-mor)] opacity-[.20] [animation-delay:-8s]" />
      <div className="relative anim-belir">
        <p className="font-baslik text-[120px] font-extrabold leading-none tracking-[-0.06em] sm:text-[180px]">
          4<span className="inline-block anim-yuzen text-vurgu">0</span>4
        </p>
        <h1 className="baslik-orta mt-2 text-[28px] sm:text-[36px]">Bu bölüm senaryoda yok</h1>
        <p className="mt-3 text-soluk">Aradığın sayfa taşınmış ya da hiç çekilmemiş olabilir.</p>
        <Link href="/" className="dugme-ana mt-8">Ana sayfaya dön</Link>
      </div>
    </div>
  );
}
