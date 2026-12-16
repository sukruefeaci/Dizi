import type { KartYapim } from "@/lib/veri";
import { AfisKarti } from "./Kartlar";

export function Izgara({ baslik, alt, yapimlar, bos }: { baslik: string; alt?: string; yapimlar: KartYapim[]; bos?: string }) {
  return (
    <div className="px-[var(--kenar)] pt-24 pb-10 anim-belir">
      <h1 className="baslik-buyuk text-[34px] sm:text-[48px]">{baslik}</h1>
      {alt && <p className="mt-2 text-[16px] text-soluk">{alt}</p>}
      {yapimlar.length ? (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {yapimlar.map((y) => <AfisKarti key={y.id} y={y} genis />)}
        </div>
      ) : (
        <p className="mt-16 text-center text-soluk">{bos ?? "Burada henüz bir şey yok."}</p>
      )}
    </div>
  );
}
