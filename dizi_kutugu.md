# Yarının Haberi — Dizi Kütüğü

**Tür / ton:** Gizem-gerilim, gündelik dram; dikey (9:16) 2D animasyon. Anlatıcı yok, sadece karakter diyaloğu. Her bölüm ileri sarılmış bir kanca sahnesiyle açılır, cliffhanger ile biter.
**Görsel stil:** Kalın mürekkep kontur, düz renk, ten rengi yüzler, iri gözler. Mekân **3D** (three.js, `sahne3d/`): gece İstanbul sokağı, derinliğe uzanan cadde, toon gölgeli binalar. Karakterler 2D çizim (`karakterler/karakter.js`), 3D dünyada gerçek boyda (1 birim = 1 mm, insan ≈ 1,8 m), önden ve arkadan görünüşlü.
**Kamera dili:** Vinç ile açılış, omuz üstü (OTS) diyaloglar, büfenin içinden ters açı, alan derinliği (odak dışı bulanık), yavaş yaklaşmalar, el kamerası titremesi, gerilimde sarsıntı. Telefon ekranları 2D katman ve elde tutuluyormuş gibi sallanıyor.
**Dünya koordinatları:** Büfe cephesi x=6.5, z≈0; tezgâh x 6.9–7.5; Rıza (8.0, 0.15, 0.25); Mert tezgâhta (5.95, 0.15, -0.55); motosiklet (2.9, 0, -3.4).
**Render:** `node araclar/bolum3d_render.js bolumN` (ses: `python3 araclar/ses_uret.py bolumN`).
**Ses:** ElevenLabs `eleven_v4`, duygu etiketleri ([whispers], [shouting], [sighs]…), stability 0.4, style 0.45.

## Karakterler
| Karakter | Görünüş | Kişilik / konuşma | ElevenLabs sesi |
|---|---|---|---|
| **Mert** (24, kurye) | Kıvırcık kahve saç, turuncu reflektörlü KAPINDA montu, yeşil çanta askıları, sağ yanakta ben, hafif sakal noktaları; kırmızı motosiklet + yeşil teslimat kutusu | Yorgun, iyi kalpli, esprili-söylenen; kısa ve doğal cümleler ("abi", "ya") | Doruk Terzi — `dv1FlExW4kIBpj3BBTOM` |
| **Rıza Abi** (67, büfeci) | Kasket, gri bıyık, gözlük, kahverengi hırka, açık mavi gömlek | Babacan, şakacı; "oğlum", "evladım" der; kırk yıldır piyango bileti satar | Seyfullah Kartal — `mF7tIc9VLrznhGooGjaT` |
| Ayşe (figüran) | Topuzlu, yeşil mont, küpe | Mahalleli | — |
| Hakan (figüran) | Kısa saç, sakal, mavi mont | Mahalleli | — |

**İlişkiler:** Mert'in ailesi yok gibi; Rıza Abi ona baba gibi bakıyor, gece vardiyalarında çay ısmarlıyor.

## Dünya ve mekânlar
- **Büfe 24 sokağı (gece):** Apartmanlar, balkonlar, sokak lambası, kepenkli dükkân, kırmızı-beyaz tenteli "BÜFE 24", kaldırım, asfalt.
- **Büfe içi:** Raflar, tezgâh, PİYANGO bilet standı, gazeteler, çay bardağı.
- **"Yarın Haber" uygulaması:** Kırmızı arayüz; bir günün manşetlerini bir gün önceden gösterir. Mert kurduğunu hatırlamıyor. Haberler, olaylara müdahale edilince "GÜNCELLENDİ" diye değişebiliyor.
- **KAPINDA Kurye uygulaması:** Turuncu sipariş kartı (Reddet / Kabul et).

## Açık hikâye hatları
1. "Yarın Haber" uygulamasını kim, neden Mert'in telefonuna yükledi?
2. Kader değiştirilebilir mi, yoksa sadece kurban mı değişir? (1. bölümde Mert siparişi reddedince manşet Rıza Abi'ye döndü.)
3. Rıza Abi'nin büfesinden çıkan büyük ikramiye (bilet No 427 113): parayı yatırmaya Moda'ya gidiyor; bilet tehlikede.
4. Kanca sahnesi: "Dokuz kırk yedi! Haberde yazan saat bu!" (Mert, farlar üstüne gelirken.) 2. bölümün finaline bağlanacak.

## Bölümler
### 1. Bölüm — "Telefonuma yarının haberleri geldi"
Gece 03:12'de Mert'in telefonuna "Yarın Haber" uygulamasından 13 Aralık manşetleri düşer. Biri Rıza Abi'nin büfesine ikramiye çıkacağını söyler ve ertesi akşam 18:05'te gerçekten çıkar. Diğer manşet turuncu montlu bir kuryenin 21:47'de Moda'da ağır yaralanacağını yazar: Mert'in kendisi. Moda Caddesi'ne 21:45 teslimatlı sipariş gelince Mert reddeder, ama manşet güncellenir: kazazede artık 67 yaşındaki büfe sahibidir.
**Cliffhanger:** Rıza Abi ikramiyeyi yatırmak için Moda'ya yola çıkar; Mert "Abi! Dur!" diye bağırır.
