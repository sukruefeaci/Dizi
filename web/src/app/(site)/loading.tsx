export default function Yukleniyor() {
  return (
    <div aria-busy="true" aria-label="Yükleniyor">
      <div className="iskelet mx-2 mt-2 h-[70svh] rounded-[30px] sm:mx-3 sm:mt-3 sm:rounded-[40px]" />
      <div className="mt-12 px-[var(--kenar)]">
        <div className="iskelet h-7 w-56 rounded-full" />
        <div className="mt-5 flex gap-4 overflow-hidden">
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className="iskelet aspect-[9/16] w-[40vw] shrink-0 rounded-[22px] sm:w-[200px]" style={{ animationDelay: `${i * 80}ms` }} />
          ))}
        </div>
      </div>
    </div>
  );
}
