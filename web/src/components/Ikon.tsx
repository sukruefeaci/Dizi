import type { SVGProps } from "react";

const yollar: Record<string, string> = {
  oynat: "M7 4.5v15a1 1 0 0 0 1.52.85l12.2-7.5a1 1 0 0 0 0-1.7L8.52 3.65A1 1 0 0 0 7 4.5Z",
  duraklat: "M6.5 4h3.5v16H6.5zM14 4h3.5v16H14z",
  arti: "M12 5v14M5 12h14",
  tik: "M5 12.5l4.5 4.5L19 7.5",
  ara: "M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Zm5.3-2.2L21 21",
  kapat: "M6 6l12 12M18 6L6 18",
  geri: "M15 5l-7 7 7 7",
  ileri: "M9 5l7 7-7 7",
  yukari: "M5 15l7-7 7 7",
  asagi: "M5 9l7 7 7-7",
  liste: "M4 6h16M4 12h16M4 18h16",
  ses: "M4 9.5v5h4l5 4v-13l-5 4H4Zm12.5-1.5a5 5 0 0 1 0 8M19 5.5a8.5 8.5 0 0 1 0 13",
  sessiz: "M4 9.5v5h4l5 4v-13l-5 4H4Zm12 0 5 5m0-5-5 5",
  tamekran: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
  paylas: "M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7",
  geri10: "M3.5 12a8.5 8.5 0 1 0 2.5-6M3.5 4v4.5H8",
  ileri10: "M20.5 12a8.5 8.5 0 1 1-2.5-6M20.5 4v4.5H16",
  sonraki: "M6 5v14l9-7-9-7Zm12 0v14",
  bilgi: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-11v6m0-9.5v.5",
  ev: "M3 11l9-7.5L21 11v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9Z",
  cop: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  yukle: "M12 16V4M7 9l5-5 5 5M5 16v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3",
};

export function Ikon({ ad, dolu, ...p }: { ad: keyof typeof yollar | string; dolu?: boolean } & SVGProps<SVGSVGElement>) {
  const d = yollar[ad] ?? "";
  const dolgulu = dolu ?? (ad === "oynat" || ad === "duraklat" || ad === "sonraki");
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" {...p}
      fill={dolgulu ? "currentColor" : "none"} stroke={dolgulu ? "none" : "currentColor"}
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
