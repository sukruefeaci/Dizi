# Yarının Haberi — Dizi Kütüğü

**Tür / ton:** Gizem-gerilim, gündelik dram; dikey (9:16) 2D animasyon. Anlatıcı yok, sadece karakter diyaloğu. Her bölüm ileri sarılmış bir kanca sahnesiyle açılır, cliffhanger ile biter.
**Görsel stil:** Kalın mürekkep kontur, düz renk, ten rengi yüzler, iri gözler. Mekân **3D** (three.js, `sahne3d/`): gece İstanbul sokağı, derinliğe uzanan cadde, toon gölgeli binalar. Karakterler 2D çizim (`karakterler/karakter.js`), 3D dünyada gerçek boyda (1 birim = 1 mm, insan ≈ 1,8 m), önden ve arkadan görünüşlü.
**Kamera dili:** Vinç ile açılış, omuz üstü (OTS) diyaloglar, büfenin içinden ters açı, alan derinliği (odak dışı bulanık), yavaş yaklaşmalar, el kamerası titremesi, gerilimde sarsıntı. Telefon ekranları 2D katman ve elde tutuluyormuş gibi sallanıyor.
**Dünya koordinatları:** Büfe cephesi x=6.5, z≈0; tezgâh x 6.9–7.5; Rıza (8.0, 0.15, 0.25); Mert tezgâhta (5.95, 0.15, -0.55); motosiklet (2.9, 0, -3.4).
**Render:** `python3 araclar/ses_uret.py bolumN` → `node araclar/bolum3d_render.js bolumN --isci 6 --tarayici 2` (önizleme: `--onizleme 5,12.5 --port 1`, temas tabakası: `python3 araclar/temas.py bolumN/render3d cikti`). Kapak: `node araclar/kapak2.js bolumN`. Sıralı kuyruk: `araclar/kuyruk.sh` (bolumN/HAZIR dosyasını bekler).
**Senaryo biçimi (2. bölümden itibaren):** `senaryo.json` → `sahneler` (oyuncu konumları, `bak` yönü, gündüz/gece/karanlık, sedan/motor/ateş/bidon/far nesneleri), `ekranlar` (telefon: haber/sayac/mesaj/ayar/soru/silindi/bos/not), `akis` (replik planı: `yakin:A>B`, `orta:A`, `omuz:A>B`, `iki:A,B`, `cokyakin:A`, `telefon:A`, `takip:A`, `genis`, `ekran:ID`, `ozel`+`kam`).
**Ek mekânlar:** Moda yaya geçidi (z −27…−33, "MODA CAD." tabelası), Hakan'ın fırını (sol, z −14, "HAKAN FIRIN"), Mert'in çatı katı odası (x=200: yatak, masa, laptop, pencerede şehir).
**Ses:** ElevenLabs `eleven_v4`, duygu etiketleri ([whispers], [shouting], [sighs]…), stability 0.4, style 0.45.

## Karakterler
| Karakter | Görünüş | Kişilik / konuşma | ElevenLabs sesi |
|---|---|---|---|
| **Mert** (24, kurye) | Kıvırcık kahve saç, turuncu reflektörlü KAPINDA montu, yeşil çanta askıları, sağ yanakta ben, hafif sakal noktaları; kırmızı motosiklet + yeşil teslimat kutusu | Yorgun, iyi kalpli, esprili-söylenen; kısa ve doğal cümleler ("abi", "ya") | Doruk Terzi — `dv1FlExW4kIBpj3BBTOM` |
| **Rıza Abi** (67, büfeci) | Kasket, gri bıyık, gözlük, kahverengi hırka, açık mavi gömlek | Babacan, şakacı; "oğlum", "evladım" der; kırk yıldır piyango bileti satar | Seyfullah Kartal — `mF7tIc9VLrznhGooGjaT` |
| **Ayşe** (26, muhabir) | Topuzlu kahve saç, yeşil mont, küpe | Kadıköy Postası muhabiri; şüpheci, keskin, kanıt ister; sonra Mert'in en büyük destekçisi | Gökçe Deniz — `oPC5I9GKjMReiaM29gjY` |
| **Hakan** (45, fırıncı) | Kısa siyah saç, sakal, mavi mont; siyah sedan 34 HK 2147 (ön tampon ezik) | Güler yüzlü mahalle fırıncısı; hasta kızı ve borçları yüzünden bileti saklar; finalde kendini affettirir | Kadir Kayışcı — `j82ax9yhzfYwq9lDvRWL` |

**İlişkiler:** Mert'in ailesi yok gibi; Rıza Abi ona baba gibi bakıyor, gece vardiyalarında çay ısmarlıyor.

## Dünya ve mekânlar
- **Büfe 24 sokağı (gece):** Apartmanlar, balkonlar, sokak lambası, kepenkli dükkân, kırmızı-beyaz tenteli "BÜFE 24", kaldırım, asfalt.
- **Büfe içi:** Raflar, tezgâh, PİYANGO bilet standı, gazeteler, çay bardağı.
- **"Yarın Haber" uygulaması:** Kırmızı arayüz; bir günün manşetlerini bir gün önceden gösterir. Mert kurduğunu hatırlamıyor. Haberler, olaylara müdahale edilince "GÜNCELLENDİ" diye değişebiliyor.
- **KAPINDA Kurye uygulaması:** Turuncu sipariş kartı (Reddet / Kabul et).

## Açık hikâye hatları (final sonrası)
1. Dizinin kuralı: "Her kurtarışın bir bedeli var, manşet birine yazılmak zorunda." Finalde Mert kimseyi feda etmemeyi seçince manşetler boşalır ve uygulama "Yarın henüz yazılmadı" diyerek kendini siler.
2. Uygulamanın geliştiricisi "M.Y." (gelecekteki Mert Yılmaz). Bir yıl sonrasından mesaj attı. Bunu nasıl yaptığı açıklanmadı (2. sezon kancası).
3. Final kancası: Bir hafta sonra "Yarın Haber seni seçti. Yarının haberlerini birine göndermek ister misin? EVET / HAYIR" bildirimi gelir. Mert'in kararı gösterilmedi; seyirciye soruldu.
4. Rıza Abi ikramiyeyle Hakan'ın kızının ameliyatını ödedi; Mert'e yeni motor (ve kask) alındı.

## Bölümler
### 1. Bölüm — "Telefonuma yarının haberleri geldi"
Gece 03:12'de Mert'in telefonuna "Yarın Haber" uygulamasından 13 Aralık manşetleri düşer. Biri Rıza Abi'nin büfesine ikramiye çıkacağını söyler ve ertesi akşam 18:05'te gerçekten çıkar. Diğer manşet turuncu montlu bir kuryenin 21:47'de Moda'da ağır yaralanacağını yazar: Mert'in kendisi. Moda Caddesi'ne 21:45 teslimatlı sipariş gelince Mert reddeder, ama manşet güncellenir: kazazede artık 67 yaşındaki büfe sahibidir.
**Cliffhanger:** Rıza Abi ikramiyeyi yatırmak için Moda'ya yola çıkar; Mert "Abi! Dur!" diye bağırır.

### 2. Bölüm — "21:47"
Rıza Abi telefonunu büfede unutmuştur. Mert kırmızı motoruyla Moda'ya yetişir; yolda manşet "kurye mi, büfeci mi" diye yeniden yazılır. Yaya geçidinde 21:47'de Mert Rıza Abi'yi kenara çeker. Siyah bir sedan motoru ezip kaçar, sadece bir an durur. Rıza Abi'nin piyango bileti kaybolmuştur.
**Cliffhanger:** 14 Aralık manşeti: "Piyango talihlisinin biletini çalan kurye yakalandı", fotoğrafta Mert var.

### 3. Bölüm — "Şüpheli"
Sabah muhabir Ayşe büfeye gelir ve Mert'ten şüphelenir. Uygulama Ayşe'nin ekranında görünmez. Mert ile Ayşe, fırıncı Hakan'ın siyah sedanında ezik tamponu ve 34 HK 2147 plakasını görür; Hakan "kediye çarpmamak için direğe vurdum" der. Saat 10:15'i geçer ama Mert yakalanmaz, haber değişmiştir.
**Cliffhanger:** 15 Aralık manşeti: "Kadıköy'de gece yangını: BÜFE 24 kül oldu" (03:00).

### 4. Bölüm — "Siyah Sedan"
Ayşe kanıt ister. Mert gece yarısı elektrik kesintisini önceden söyler ve elektrikler tam vaktinde kesilince Ayşe ona inanır. Fırında Hakan sorgulanınca "kamera" kelimesiyle paniğe kapılır ve ikiliyi kovar. Sedanın arkasında benzin bidonu vardır: büfedeki güvenlik kamerası Hakan'ın arabasını kaydetmiştir.
**Cliffhanger:** 02:41'de manşet güncellenir: "Yangında iki genç ağır yaralandı (M.Y. ve A.K.)". Sedan farları kapalı yaklaşır: "Şşş… Geliyor."

### 5. Bölüm — "03:00"
Hakan bidonla büfeye gelir; Mert onu durdurur. Hakan her şeyi itiraf eder: hasta kızı, borçları, frenler, yolda bulduğu zarf. Çakmak kayar, ateş yükselir ve Ayşe yangın tüpüyle söndürür. Rıza Abi gelir; bileti geri alırken Hakan'ın kızının ameliyatını sorar.
**Cliffhanger:** 16 Aralık manşeti: "Moda'da kaza: Kurye Mert Y. hayatını kaybetti (21:47)". Mert: "Sıra bende."

### 6. Bölüm — "M.Y."
Mert'in odasında uygulama bilgisi çıkar: Geliştirici M.Y. Mesajlarda "Ben senim. Bir yıl sonrasından. Rıza Abi'yi kurtar. Kendini kurtarmaya çalışma. Her kurtarışın bir bedeli var." yazar. Mert, Rıza Abi'ye ölüm manşetini itiraf eder. Ertesi akşam büfede Rıza Abi'nin notu bulunur: "Bu sefer sıra bende."
**Cliffhanger:** Manşet güncellenir, artık "Büfe sahibi Rıza K." yazmaktadır. Saat 21:32, on beş dakika kalmıştır.

### 7. Bölüm (FİNAL) — "Son Manşet"
Hakan kendini affettirmek için Mert ile Ayşe'yi sedanıyla Moda'ya yetiştirir. Mert yaya geçidinde "Bir manşet için kimseyi feda etmeyeceğim, ne seni ne kendimi" der; ikisi el ele kaldırıma çekilir ve araç teğet geçer. Uygulama "Yarın henüz yazılmadı" diyerek kendini siler. Bir hafta sonra Büfe 24'te herkes mutludur.
**Final sorusu:** Yeni bir bildirim gelir: "Yarının haberlerini birine göndermek ister misin? EVET / HAYIR". Mert kameraya döner: "Sen olsan yarının haberlerini bilmek ister miydin? Yoksa bazı manşetler hiç okunmamalı mı? Cevabını yorumlara yaz."
