/** Hero'nun üst kenarında yanıp sönen yılbaşı ışıkları (yalnızca yılbaşı döneminde görünür). */
const RENK = ["#ff4d4d", "#ffd23f", "#3ddc84", "#4dabff", "#ff7ad9"];

export function IsikZinciri({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`yilbasi-ogesi pointer-events-none flex overflow-hidden ${className}`}>
      {Array.from({ length: 36 }, (_, i) => (
        <svg key={i} viewBox="0 0 80 44" className="h-[44px] w-[80px] shrink-0 overflow-visible">
          <path d="M0 3 Q40 24 80 3" fill="none" stroke="rgba(20,40,25,0.9)" strokeWidth="2" />
          <rect x="37" y="11" width="6" height="5" rx="1" fill="#2b3a2f" />
          <ellipse cx="40" cy="23" rx="5.5" ry="8" fill={RENK[i % RENK.length]} className="isik-ampul"
            style={{ animationDelay: `${(i % 3) * 0.6 + (i % 2) * 0.25}s`, color: RENK[i % RENK.length] }} />
        </svg>
      ))}
    </div>
  );
}
