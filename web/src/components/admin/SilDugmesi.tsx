"use client";

export function SilDugmesi({ islem, alanlar, soru, yazi = "Sil" }: { islem: (f: FormData) => Promise<void>; alanlar: Record<string, string | number>; soru: string; yazi?: string }) {
  return (
    <form action={islem} onSubmit={(e) => { if (!confirm(soru)) e.preventDefault(); }}>
      {Object.entries(alanlar).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <button className="a-tehlike">{yazi}</button>
    </form>
  );
}
