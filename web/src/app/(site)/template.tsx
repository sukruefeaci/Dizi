/** Her sayfa geçişinde içerik yumuşakça belirsin. Saf CSS: içerik JavaScript'in inmesini beklemeden görünür. */
export default function Sablon({ children }: { children: React.ReactNode }) {
  return <div className="anim-sayfa">{children}</div>;
}
