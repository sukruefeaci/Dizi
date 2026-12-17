/** Google'ın sayfayı anlaması için schema.org JSON-LD verisi basar. */
export function YapisalVeri({ veri }: { veri: object | object[] }) {
  const json = JSON.stringify(veri).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
