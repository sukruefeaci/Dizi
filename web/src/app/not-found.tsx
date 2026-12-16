import Link from "next/link";

export default function Bulunamadi() {
  return (
    <div className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-vurgu-acik">404</p>
        <h1 className="baslik-buyuk mt-2 text-[40px]">Bu sayfa bulunamadı</h1>
        <Link href="/" className="dugme-beyaz mt-6">Ana sayfaya dön</Link>
      </div>
    </div>
  );
}
