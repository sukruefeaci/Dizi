# Parmak Dizi: izleme sitesi

Dikey ve yatay animasyon dizileri için izleme sitesi ve yönetim paneli (Next.js).

## Yerelde çalıştırma

```bash
cd web
npm install
npm run db:kur        # tabloları oluşturur (DATABASE_URL yoksa .veri/ klasöründe yerel veritabanı)
npm run db:tohum      # repodaki bolumN/ bölümlerini siteye aktarır
npm run dev           # http://localhost:3000  ·  panel: /admin (yerel şifre: admin)
```

Yerel veritabanını aynı anda tek bir süreç açabilir: `db:*` komutlarını çalıştırırken geliştirme sunucusunu kapatın.

## Yapı

| Yol | İçerik |
|---|---|
| `/` | Ana sayfa: vitrin, izlemeye devam et, yeni bölümler, yakında |
| `/dizi/[slug]` | Dizi/film sayfası ve bölümler |
| `/izle/[slug]/[id]` | Oynatıcı: dikeyde kaydırarak bölüm geçişi, yatayda klasik oynatıcı |
| `/diziler`, `/filmler`, `/ara`, `/listem` | Göz atma, arama, listem |
| `/admin` | Yönetim: diziler/filmler, bölümler (video yükleme), reklamlar |

Video kaynakları: **Bunny Stream** (panelden yükleme), **YouTube**, **Vimeo**, ya da doğrudan **MP4/HLS bağlantısı**.

## Canlıya alma (Vercel)

1. Vercel'de yeni proje → bu repo → **Root Directory: `web`**.
2. Storage → **Neon (Postgres)** ekleyin (`DATABASE_URL` otomatik gelir) ve **Blob** deposu ekleyin (`BLOB_READ_WRITE_TOKEN` otomatik gelir).
3. Environment Variables: `ADMIN_SIFRE`, `OTURUM_GIZLI` (uzun rastgele metin), `SITE_URL`, Bunny için `BUNNY_KUTUPHANE_ID`, `BUNNY_API_ANAHTARI`, `BUNNY_CDN_HOST`. Liste: `.env.example`.
4. Tablolar sunucu açılışında kendiliğinden kurulur. `/admin` panelinde **Hazır içeriği ekle** düğmesi dizileri ve bölüm bilgilerini ekler (bölümler taslak gelir; her birine video ekleyip yayınlayın).
   İsterseniz bilgisayardan bölüm videolarını toplu olarak Bunny'ye de yükleyebilirsiniz (`.env.local` içinde canlı değerlerle):
   ```bash
   npx tsx --env-file=.env.local scripts/tohum.ts          # yerel video adresleriyle bölümleri yazar
   npx tsx --env-file=.env.local scripts/bunny-aktar.ts    # bu videoları Bunny'ye yükler ve kaynakları çevirir
   ```
   Tohum verisi değişirse `npx tsx scripts/tohum-disa-aktar.ts` ile `src/db/tohum-verisi.json` yenilenir.
5. Alan adını Vercel → Domains bölümünden bağlayın.

`scripts/afis-uret.mjs` tohum afişlerini (`public/tohum/`) mevcut kapaklardan yeniden üretir.
