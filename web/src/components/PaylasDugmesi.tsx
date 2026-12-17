"use client";
import { Ikon } from "./Ikon";
import { bildir } from "./ui/Bildirim";

export function PaylasDugmesi({ baslik }: { baslik: string }) {
  const paylas = async () => {
    const url = location.href;
    if (navigator.share) {
      try { await navigator.share({ title: baslik, url }); } catch {}
      return;
    }
    await navigator.clipboard?.writeText(url);
    bildir("Bağlantı kopyalandı", "paylas");
  };
  return (
    <button onClick={paylas} aria-label="Paylaş" title="Paylaş" className="dugme-yuvarlak">
      <Ikon ad="paylas" />
    </button>
  );
}
