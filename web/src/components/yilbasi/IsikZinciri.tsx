/** Hero'nun üst kenarında yanıp sönen yılbaşı ışıkları (yalnızca yılbaşı döneminde görünür).
 *  Ampuller ayrı katmanlarda yalnızca opaklıkla yanıp söner: her karede yeniden çizim yapılmaz. */
const RENK = ["#ff4d4d", "#ffd23f", "#3ddc84", "#4dabff", "#ff7ad9"];

export function IsikZinciri({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`yilbasi-ogesi pointer-events-none flex overflow-hidden ${className}`}>
      {Array.from({ length: 36 }, (_, i) => (
        <span key={i} className="relative h-[44px] w-[80px] shrink-0">
          <svg viewBox="0 0 80 44" className="absolute inset-0 size-full overflow-visible">
            <path d="M0 3 Q40 24 80 3" fill="none" stroke="rgba(20,40,25,0.9)" strokeWidth="2" />
            <rect x="37" y="11" width="6" height="5" rx="1" fill="#2b3a2f" />
          </svg>
          <span className="isik-ampul absolute left-[34.5px] top-[15px] h-4 w-[11px] rounded-[50%]"
            style={{ animationDelay: `${(i % 3) * 0.6 + (i % 2) * 0.25}s`, background: RENK[i % RENK.length], boxShadow: `0 0 8px 1px ${RENK[i % RENK.length]}` }} />
        </span>
      ))}
    </div>
  );
}
