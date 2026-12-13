#!/usr/bin/env python3
# Devir Teslim 1. bölüm senaryo.json üreticisi
import json, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'senaryo.json')
A = []
n = [0]
def R(kim, metin, plan, **k):
    n[0] += 1
    d = {'tip': 'replik', 'id': f'L{n[0]:03d}', 'kim': kim, 'plan': plan, 'metin': metin}
    d.update(k); A.append(d); return d
def K(metin, sure, **k): A.append({'tip': 'kart', 'metin': metin, 'sure': sure, **k})
def S(ad, sure, **k): A.append({'tip': 'sfx', 'ad': ad, 'sure': sure, **k})
def M(ad, v=None, **k): A.append({'tip': 'muzik', 'ad': ad, **({'v': v} if v is not None else {}), **k})
def O(ad, v=None, **k): A.append({'tip': 'ortam', 'ad': ad, **({'v': v} if v is not None else {}), **k})
def T(ad, alt, renk=None): return {'ad': ad, 'alt': alt, **({'renk': renk} if renk else {})}

BAL = [-6.0, 6.5, -0.4]           # Nadide balkon
NKAM = {'p': [-3.6, 7.5, 1.0], 'h': [-6.0, 7.35, -0.4], 'p2': [-3.75, 7.45, 0.9], 'fov': 38, 'odak': ['nadide'], 'yakin': True, 'bulanik': 5}
NGEN = {'p': [-0.8, 4.2, 3.6], 'h': [-6.0, 7.0, -0.4], 'p2': [-1.0, 4.4, 3.2], 'fov': 40, 'odak': ['nadide'], 'bulanik': 3}
IKI_RB = {'p': [2.6, 1.75, 2.2], 'h': [7.0, 1.35, -0.1], 'fov': 38, 'odak': ['riza', 'can'], 'bulanik': 1}
C_CAN = {'p': [2.3, 1.25, -0.6], 'h': [3.95, 1.2, 0.35], 'p2': [2.45, 1.25, -0.5], 'fov': 34, 'odak': ['can'], 'bulanik': 6, 'yakin': True}
C_HAK = {'p': [2.3, 1.3, 2.3], 'h': [3.95, 1.3, 1.35], 'p2': [2.45, 1.3, 2.2], 'fov': 34, 'odak': ['hakan'], 'bulanik': 6, 'yakin': True}
CAN_TEZ = {'p': [3.6, 1.75, 1.8], 'h': [8.0, 1.6, 0.25], 'p2': [3.9, 1.72, 1.6], 'fov': 36, 'odak': ['can'], 'bulanik': 4}
BUFE = {'taraf': 1, 'sinir': [-5.8, 8.4], 'genis': {'p': [-1.6, 3.0, 9.0], 'h': [6.2, 1.4, 0.0], 'fov': 44, 'p2': [-1.3, 2.6, 7.6]}}

sahneler = {
  'plaza': {'zaman': 'gunduz', 'gunduz': True, 'taraf': 1, 'sinir': [394.6, 405.4, -3.6, 3.6], 'yon': [1, 0, 0],
            'genis': {'p': [405.0, 2.3, 3.3], 'h': [397.5, 1.0, -0.3], 'fov': 52, 'p2': [404.4, 2.1, 3.0]},
            'oyuncular': {'can': {'p': [395.2, 0, 1.5], 'bak': [400, 0, 0]},
                          'patron': {'p': [401.15, 0, -1.6], 'bak': 'can', 'durum': {'otur': True}},
                          'calisan1': {'p': [398.85, 0, -1.6], 'bak': 'can', 'durum': {'otur': True}},
                          'calisan2': {'p': [401.15, 0, 0.2], 'bak': 'can', 'durum': {'otur': True}}}},
  'yagmur': {'zaman': 'gece', 'yagmur': True, 'taraf': 1, 'sinir': [-5.8, 8.4],
             'genis': {'p': [-2.0, 3.6, 6.0], 'h': [4.0, 1.0, -12.0], 'fov': 46, 'p2': [-1.6, 3.3, 5.0]},
             'oyuncular': {'can': {'p': [5.0, 0.15, -9.0], 'bak': [5.0, 0, 0], 'durum': {'kollar': 'bavul', 'ifade': 'uzgun'}},
                           'nadide': {'p': BAL, 'bak': 'can', 'durum': {'kollar': 'durbun'}}}},
  'jenerik': {'zaman': 'aksam', 'oyuncular': {'riza': {'p': [8.0, 0.15, 0.25], 'bak': [0, 0, 0]}}, 'nesne': {'tabure': {'p': [0, 0, 0]}}},
  'bufe_gece': {**BUFE, 'zaman': 'gece',
                'oyuncular': {'riza': {'p': [8.0, 0.15, 0.25], 'bak': 'can'},
                              'can': {'p': [5.75, 0.15, -0.35], 'bak': 'riza', 'durum': {'kollar': 'bavul'}},
                              'nadide': {'p': BAL, 'bak': 'riza'}}},
  'safak': {**BUFE, 'zaman': 'sabah',
            'oyuncular': {'riza': {'p': [5.2, 0.15, 0.9], 'bak': 'can', 'durum': {'kollar': 'bavul'}},
                          'can': {'p': [6.0, 0.15, -0.45], 'bak': 'riza'},
                          'mert': {'p': [3.4, 0.15, -1.3], 'bak': 'riza'}},
            'nesne': {'motor': {'p': [2.6, 0, -1.6], 'yon': 0}, 'kepenk': {'k': 1}}},
  'kaos': {**BUFE, 'zaman': 'gunduz', 'gunduz': True,
           'oyuncular': {'can': {'p': [8.0, 0.15, 0.25], 'bak': 'necati', 'gizli': True},
                         'necati': {'p': [5.6, 0.15, -0.5], 'bak': 'can'},
                         'ece': {'p': [5.3, 0.15, 1.0], 'bak': 'can', 'gizli': True},
                         'cemal': {'p': [4.6, 0.15, -1.8], 'bak': 'can', 'gizli': True},
                         'hakan': {'p': [4.4, 0.15, 1.9], 'bak': 'can', 'gizli': True, 'durum': {'kollar': 'tut', 'esya': 'simit'}},
                         'nadide': {'p': BAL, 'bak': 'can'}}},
  'bahis': {'zaman': 'gunduz', 'gunduz': True, 'taraf': -1, 'sinir': [-5.8, 8.4],
            'genis': {'p': [0.6, 2.2, 2.6], 'h': [5.2, 1.2, -4.2], 'fov': 46, 'p2': [0.9, 2.0, 2.0]},
            'oyuncular': {'hakan': {'p': [4.3, 0.15, -4.4], 'bak': 'mert', 'durum': {'kollar': 'tut', 'esya': 'simit'}},
                          'mert': {'p': [5.2, 0.15, -3.3], 'bak': 'hakan'},
                          'can': {'p': [8.0, 0.15, 0.25], 'bak': [0, 0, 0]}}},
  'kafe': {'zaman': 'gunduz', 'gunduz': True, 'taraf': -1, 'sinir': [-5.8, 8.4],
           'genis': {'p': [4.4, 2.6, 6.6], 'h': [-4.8, 1.4, -0.6], 'fov': 46, 'p2': [4.0, 2.4, 5.8]},
           'oyuncular': {'selin': {'p': [-4.5, 0.15, 0.55], 'bak': [0, 0, 0], 'durum': {'kollar': 'tut', 'esya': 'tepsi'}},
                         'necati': {'p': [5.6, 0.15, -0.5], 'bak': 'selin'},
                         'cemal': {'p': [4.8, 0.15, -1.6], 'bak': 'selin'},
                         'can': {'p': [8.0, 0.15, 0.25], 'bak': 'selin'},
                         'nadide': {'p': BAL, 'bak': 'selin', 'durum': {'kollar': 'durbun'}}},
           'nesne': {'kafe': {'p': [0, 0, 0]}}},
  'bedava': {**BUFE, 'zaman': 'gunduz', 'gunduz': True,
             'oyuncular': {'can': {'p': [8.0, 0.15, 0.25], 'bak': 'cemal', 'durum': {'kollar': 'tut', 'esya': 'tepsi'}},
                           'cemal': {'p': [5.5, 0.15, -0.9], 'bak': 'can', 'durum': {'kollar': 'cay'}},
                           'necati': {'p': [5.7, 0.15, 0.9], 'bak': 'can', 'durum': {'kollar': 'cay'}},
                           'ece': {'p': [4.7, 0.15, -2.2], 'bak': 'can', 'durum': {'kollar': 'cay'}},
                           'hakan': {'p': [4.1, 0.15, 2.4], 'bak': 'can', 'gizli': True, 'durum': {'kollar': 'tut', 'esya': 'simit'}}},
             'nesne': {'cayTabela': {'p': [0, 0, 0]}, 'kafe': {'p': [0, 0, 0]}}},
  'kaldirim': {'zaman': 'aksam', 'taraf': -1, 'sinir': [-5.8, 8.4],
               'genis': {'p': [0.4, 1.7, 4.2], 'h': [4.2, 0.8, 0.6], 'fov': 44, 'p2': [0.7, 1.5, 3.6]},
               'oyuncular': {'can': {'p': [3.95, 0.15, 0.35], 'bak': [0, 0, 0.4], 'durum': {'otur': True, 'ifade': 'uzgun'}},
                             'hakan': {'p': [3.4, 0.15, 3.2], 'bak': 'can', 'gizli': True, 'durum': {'kollar': 'cay'}}},
               'nesne': {'tabure': {'p': [0, 0, 0]}, 'kepenk': {'k': 0.55}}},
  'limuzin': {**BUFE, 'zaman': 'gece',
              'oyuncular': {'can': {'p': [5.9, 0.15, 0.6], 'bak': [0, 0, -4]},
                            'tunc': {'p': [3.85, 0.15, -1.2], 'bak': 'can', 'gizli': True},
                            'nadide': {'p': BAL, 'bak': 'can', 'durum': {'kollar': 'durbun'}}},
              'nesne': {'kepenk': {'k': 0.55}, 'tabure': {'p': [0, 0, 0]}}},
  'ev': {'zaman': 'gece', 'taraf': 1, 'sinir': [297.8, 302.2, -1.9, 1.9], 'yon': [0, 0, -1],
         'genis': {'p': [302.1, 1.7, 1.9], 'h': [300.4, 0.8, -1.3], 'fov': 52, 'p2': [301.9, 1.6, 1.7]},
         'ekranKam': {'p': [300.9, 1.4, -1.2], 'h': [300.9, 0.9, 0.5]},
         'oyuncular': {'can': {'p': [300.9, 0, -1.45], 'bak': [300.9, 0, 2], 'durum': {'otur': True}}}},
  'balkon': {'zaman': 'gece', 'oyuncular': {'nadide': {'p': BAL, 'bak': [0, 6.5, 0], 'durum': {'kollar': 'telefon'}}}},
}

ekranlar = {
  'DEFTER': {'tip': 'not', 'yOlcek': 1.35, 'yy': 60, 'satirlar': ['VERESİYE — 1987', 'Necati B. · 2 simit, ayran', 'Cemal Usta · 3 su', 'Hakan · çay (40 yıldır)', 'Nadide H. · gazete ✓', 'Ece · poğaça (sınav)', '"Yazana yazılır. — R."']},
  'CIRO': {'tip': 'mesaj', 'saat': '19:42', 'baslik': 'HESAP · BUGÜN', 'kol': ['#cfe3f2', '#b6cfe0'], 'yOlcek': 1.45, 'yy': 110,
           'balonlar': [{'kim': 'Satış', 'metin': '1 ayran · 2 su · 1 sakız', 'gecikme': 0.2}, {'kim': 'Bedava çay', 'metin': '137 bardak', 'gecikme': 0.9}, {'kim': 'TOPLAM', 'metin': '−340 TL', 'gecikme': 1.8}]},
  'KART': {'tip': 'mesaj', 'saat': '22:51', 'baslik': 'TUNÇ GAYRİMENKUL', 'kol': ['#cfe3f2', '#b6cfe0'], 'yOlcek': 1.45, 'yy': 110,
           'balonlar': [{'kim': 'Kartvizitin arkası', 'metin': 'Köşe parsel teklifi:\n12.500.000 TL\nNakit. Bu hafta.', 'gecikme': 0.3}]},
  'BORC': {'tip': 'mesaj', 'saat': '23:58', 'baslik': 'BİLDİRİMLER', 'kol': ['#cfe3f2', '#b6cfe0'], 'yOlcek': 1.45, 'yy': 110,
           'balonlar': [{'kim': 'BANKA', 'metin': 'Kredi kartı borcunuz:\n48.750 TL', 'gecikme': 0.2}, {'kim': 'BANKA', 'metin': 'Son ödeme tarihi: YARIN', 'gecikme': 1.4},
                        {'kim': 'Eski ev sahibi', 'metin': 'Can Bey, eşyalarınız\ndepoya kaldırıldı.\nDepo ücreti sizde.', 'gecikme': 2.8}]},
}

# ---------------- SOĞUK AÇILIŞ: PLAZA ----------------
M('plaza', 0.16); O('ofis', 0.2)
R('CAN', '[confident] Ve böylece... üçüncü çeyrekte sinerjiyi maksimize edip, müşteri deneyimini uçtan uca dijitalleştiriyoruz!', 'ozel', sahne='plaza', ifade='mutlu',
  durum={'can': {'kollar': 'ikianlat'}}, jest=False, kam={'p': [399.2, 1.55, 3.4], 'h': [395.2, 1.25, 1.2], 'p2': [398.4, 1.5, 3.0], 'fov': 44, 'odak': ['can'], 'bulanik': 4})
R('PATRON', '[flat] Çok güzel, Can. Çok... dinamik.', 'yakin:patron>can', ifade='notr')
R('CAN', '[proud] Teşekkürler efendim. Bir sonraki slaytta...', 'orta:can', ifade='mutlu')
R('PATRON', '[sighs] Can, otur bir dakika.', 'yakin:patron>can')
R('CAN', '[nervous laugh] Ayakta daha rahatım aslında efendim.', 'yakin:can>patron', ifade='mutlu')
R('PATRON', 'Şirket yeniden yapılanmaya gidiyor. Bazı pozisyonlar... sadeleşiyor.', 'omuz:can>patron')
R('CAN', '[relieved] Harika! Ben sadeliğe bayılırım. Hangi departmana geçiyorum?', 'yakin:can>patron', ifade='mutlu')
R('PATRON', '[deadpan] Hiçbirine, Can. Sen... taşınıyorsun.', 'yakin:patron>can')
R('CAN', '[confused] Taşınıyorum? Hangi kata?', 'yakin:can>patron', ifade='saskin')
R('PATRON', '[pause] Binadan, Can. Binadan.', 'cokyakin:patron>can', sfx_ek=[{'ad': 'vurus', 't': 1.6, 'v': 0.5}])
S('whoosh', 0.9, plan='ozel', sahne='plaza', kam={'p': [396.6, 1.52, 2.6], 'h': [395.2, 1.42, 1.5], 'fov': 36, 'odak': ['can'], 'bulanik': 8, 'yakin': True},
  durum={'can': {'ifade': 'saskin', 'goz': 0}})

# ---------------- YAĞMUR ----------------
M('duygusal', 0.22, fin=2.0); O('yagmur', 0.38)
S('gok', 2.6, plan='genis', sahne='yagmur', flas=True)
R('CAN', '[sighs] Yirmi sekiz yaşında. İşsiz, evsiz...', 'ozel', ifade='uzgun',
  oyuncu={'can': {'p': [5.0, 0.15, -11.0], 'p2': [5.0, 0.15, -7.2], 'yuru': True}},
  kam={'p': [4.2, 1.45, -3.6], 'h': [5.0, 1.3, -10.0], 'p2': [4.25, 1.45, -3.8], 'fov': 34, 'odak': ['can'], 'bulanik': 6})
R('CAN', '[deadpan] ...ve ıslak.', 'yakin:can', ifade='uzgun', bosluk=0.6)
R('CAN', '[tired] Neyse ki gidecek bir yerim var. Dedemin büfesi. Daha doğrusu... dedemin kanepesi.', 'ozel', ifade='notr',
  oyuncu={'can': {'p': [5.0, 0.15, -7.2], 'p2': [5.0, 0.15, -3.6], 'yuru': True, 'arka': True}},
  kam={'p': [5.4, 1.7, -12.5], 'h': [5.6, 1.2, -1.0], 'p2': [5.3, 1.7, -10.8], 'fov': 44, 'odak': ['can'], 'bulanik': 2})
R('NADIDE', '[curious] Bu kim ola? Gece gece, elinde bavul...', 'ozel', ifade='saskin', kam=NGEN, tanit=T('NADİDE TEYZE', 'Sokağın kamerası', '#9b59b6'),
  oyuncu={'can': {'p': [5.0, 0.15, -3.0]}})
R('NADIDE', '[gasps] Rıza\'nın büfesine gidiyor! Hah... işte bu haber!', 'ozel', ifade='mutlu', kam=NKAM, durum={'nadide': {'kollar': 'havada'}})

# ---------------- JENERİK ----------------
M('tema', 0.55, fin=0.4, fout=1.2)
O(None)
S(None, 11.5, plan='ozel', sahne='jenerik', gecis='kesme', jest=False,
  kam={'p': [-3.0, 11.0, 22.0], 'h': [2.0, 1.0, -6.0], 'p2': [-0.6, 4.2, 9.5], 'h2': [5.4, 1.6, -0.4], 'fov': 50, 'fov2': 46, 'bulanik': 0},
  baslik={'metin': 'DEVİR TESLİM', 'alt': '1. BÖLÜM · ANAHTAR', 'bas': 2.0, 'bit': 10.4})

# ---------------- BÜFE GECE ----------------
M('komik', 0.15, fin=2.0); O('gece', 0.22)
R('RIZA', '[warm] Geldin mi evlat? Ooo, sırılsıklam olmuşsun!', 'orta:riza>can', sahne='bufe_gece', ifade='mutlu', tanit=T('RIZA ABİ', 'Büfe 24 · kırk yıldır'))
R('CAN', 'Selam dede. Kısa bir... kariyer molası.', 'yakin:can>riza', ifade='mutlu', tanit=T('CAN', 'Rıza Abi\'nin torunu', '#3e8ed0'))
R('RIZA', '[knowing] Kovuldun yani.', 'yakin:riza>can', ifade='notr')
R('CAN', '[defensive] Yeniden yapılandırıldım dede. Bu farklı bir şey.', 'yakin:can>riza', ifade='sinirli')
R('RIZA', '[laughs] Tamam, tamam. Al, iç şu çayı, ısın biraz.', 'ozel', kam=IKI_RB, ifade='mutlu', sfx_once='cay', durum={'riza': {'kollar': 'cay'}})
R('CAN', 'Dede, burada birkaç gün kalabilirim, değil mi? Kendimi toparlayana kadar.', 'omuz:riza>can', oyuncu={'can': {'durum': {'kollar': 'cay'}}})
R('RIZA', '[serious] Birkaç gün değil. Bir ay kalacaksın.', 'yakin:riza>can')
R('CAN', '[surprised] Bir ay mı?', 'yakin:can>riza', ifade='saskin')
R('RIZA', 'Ben yarın sabah köye gidiyorum. Kardeşim hasta. Büfe sana emanet.', 'omuz:can>riza', ifade='uzgun')
R('CAN', '[panicked] Bana mı? Dede, ben büfe işletmeyi bilmem ki!', 'yakin:can>riza', ifade='korkmus')
R('RIZA', '[calm] Bilirsin. Koca üniversite bitirdin. Bir kasa mı zor gelecek?', 'orta:riza>can', ifade='mutlu')
R('CAN', '[thinking] Aslında... bu bir startup gibi. Düşük maliyet, sadık müşteri kitlesi, yüksek potansiyel...', 'yakin:can>riza', ifade='mutlu', oyuncu={'can': {'durum': {'kollar': 'yanda'}}})
R('RIZA', '[sighs] Başladık. Dinle beni. Üç kural var.', 'orta:riza>can', durum={'riza': {'kollar': 'anlat'}})
R('RIZA', 'Bir: Büfe sabah altıda açılır. Altıyı beş geçe değil. Altı.', 'yakin:riza>can', durum={'riza': {'kollar': 'anlat'}})
R('CAN', 'Altı. Tamam. Erken kalkarım.', 'yakin:can>riza')
R('RIZA', 'İki: Hakan\'ın çayı her sabah hazır olur. Sormaz, beklemez. İçer, gider.', 'omuz:can>riza', durum={'riza': {'kollar': 'ikianlat'}})
R('RIZA', '[ominous] Üç: Nadide Hanım\'ın gazetesi ayrılır. Ayrılmazsa... Allah yardımcın olsun.', 'cokyakin:riza>can')
R('NADIDE', '[shouting] Duydum Rıza!', 'ozel', ifade='sinirli', kam=NKAM, flas=False)
R('RIZA', '[shouting] İyi geceler, Nadide Hanım!', 'orta:riza>can', ifade='mutlu', durum={'riza': {'kollar': 'elsalla', 'sallama': 'el'}})
R('CAN', '[whispers] Bu kadın her şeyi duyuyor mu?', 'yakin:can>riza', ifade='korkmus')
R('RIZA', '[whispers] Her şeyi. Bu sokağın kamerası o.', 'yakin:riza>can')
R('RIZA', '[solemn] Al bakalım. Dükkânın anahtarı.', 'ozel', kam=IKI_RB, durum={'riza': {'kollar': 'tut', 'esya': 'anahtar'}}, sfx_ek=[{'ad': 'anahtar', 't': 0.4}])
R('RIZA', 'Bu da veresiye defteri. Buna dokunmayacaksın. Yazana yazarsın, silmezsin.', 'orta:riza>can', durum={'riza': {'kollar': 'tut', 'esya': 'defter'}},
  oyuncu={'can': {'durum': {'kollar': 'tut', 'esya': 'anahtar'}}})
S('sayfa', 3.0, plan='ekran:DEFTER')
R('CAN', '[excited] Dede, bunu Excel\'e aktarsak... bir de bulut yedekleme...', 'yakin:can>riza', ifade='mutlu', oyuncu={'can': {'durum': {'kollar': 'tut', 'esya': 'defter'}}})
R('RIZA', '[firm] Can.', 'cokyakin:riza>can', ifade='sinirli', bosluk=0.5)
R('CAN', '[small voice] Dokunmuyorum.', 'yakin:can>riza', ifade='uzgun', bosluk=0.5)

# ---------------- ŞAFAK VEDA ----------------
M('duygusal', 0.24, fin=2.5); O('sabah', 0.22)
S('motor', 2.2, plan='genis', sahne='safak', oyuncu={'mert': {'motorda': True}},
  nesne={'motor': {'p': [2.6, 0, -24], 'p2': [2.6, 0, -1.6], 'yon': 0, 'sure': 2.0}, 'kepenk': {'k': 1}})
R('MERT', '[cheerful] Günaydın Rıza Abi! Otogara taksi yok, ben varım!', 'orta:mert>riza', ifade='mutlu', tanit=T('MERT', 'Mahallenin kuryesi', '#e8732a'))
R('RIZA', '[laughs] Sağ ol Mert\'im. Bu da torunum Can. Göz kulak ol ona.', 'iki:riza,can', ifade='mutlu')
R('MERT', 'Hoş geldin abi! Büfe sende yani? Hayırlı olsun, patron!', 'yakin:mert>can', ifade='mutlu')
R('CAN', '[sleepy] Patron... Kulağa hoş geliyor aslında.', 'yakin:can>mert', ifade='mutlu')
R('RIZA', '[emotional] Kırk yıl, evlat. Kırk yıl bu tezgâhın arkasında durdum.', 'yakin:riza>can', ifade='uzgun')
R('RIZA', '[softly] Sana bir şey söyleyeyim mi? Büfe kasa işi değil. İnsan işi.', 'cokyakin:riza>can', ifade='notr')
R('CAN', '[unsure] Anladım dede.', 'yakin:can>riza')
R('RIZA', '[smiles] Anlamadın. Ama anlayacaksın.', 'yakin:riza>can', ifade='mutlu', bosluk=0.6)
S('motor', 3.4, plan='ozel', sahne='safak', kam={'p': [5.0, 1.6, 3.8], 'h': [2.6, 1.0, -9.0], 'fov': 44, 'odak': ['can'], 'bulanik': 2},
  oyuncu={'mert': {'motorda': True}, 'riza': {'p': [2.6, 0.1, -2.1], 'p2': [2.6, 0.1, -30.0], 'hsure': 3.2}, 'can': {'durum': {'kollar': 'elsalla', 'sallama': 'el'}, 'bak': [2.6, 0, -20]}},
  nesne={'motor': {'p': [2.6, 0, -1.6], 'p2': [2.6, 0, -29.5], 'yon': 3.1416, 'sure': 3.2}, 'kepenk': {'k': 1}})
R('CAN', '[yawns] Saat beş buçuk. Yarım saat kestireyim... Ne olacak ki?', 'orta:can', ifade='mutlu', oyuncu={'riza': {'gizli': True}, 'mert': {'gizli': True, 'motorda': False}, 'can': {'durum': {'kollar': 'yanda'}}},
  nesne={'kepenk': {'k': 1}}, bosluk=0.4)
K('08:14', 2.4, alt='İKİ SAAT SONRA', sfx='alarm')

# ---------------- SABAH KAOSU ----------------
M('komik', 0.3, fin=0.5); O('sabah', 0.24)
R('NECATI', '[angry] [shouting] Rıza! Rıza! Saat sekizi geçti, kepenk hâlâ kapalı!', 'ozel', kam={'p': [2.4, 1.6, 1.8], 'h': [6.0, 1.35, -0.6], 'p2': [2.6, 1.6, 1.6], 'fov': 40, 'odak': ['necati'], 'bulanik': 3}, sahne='kaos', ifade='sinirli', sfx_once='kepenk_vur', once_sure=1.2,
  nesne={'kepenk': {'k': 1}}, tanit=T('NECATİ AMCA', 'Kırk yıllık müşteri', '#5cb85c'), oyuncu={'necati': {'bak': [8, 0, 0]}}, durum={'necati': {'kollar': 'havada'}})
S('kepenk', 1.8, plan='genis', nesne={'kepenk': {'k': 1, 'k2': 0, 'sure': 1.6}}, oyuncu={'can': {'gizli': False}})
R('CAN', '[groggy] Geldim, geldim! Günaydın efendim, Büfe Yirmi Dört\'e hoş geldiniz!', 'ozel', kam=CAN_TEZ, ifade='mutlu', durum={'can': {'goz': 0.5}})
R('NECATI', '[angry] Ne hoş geldin? Kırk yıldır bu büfe altıda açılır! Altıda!', 'yakin:necati>can', ifade='sinirli')
R('CAN', 'Haklısınız. Ama bakın, yeni yönetim olarak müşteri deneyimi akışını optimize ediyoruz.', 'omuz:necati>can', ifade='mutlu', durum={'can': {'kollar': 'ikianlat'}})
R('NECATI', '[confused] Ne akışı? Ekmek akışı mı?', 'cokyakin:necati>can', ifade='saskin')
R('CAN', 'Dedem köye gitti. Bir ay boyunca muhatabınız benim.', 'yakin:can>necati')
R('NECATI', '[sighs heavily] Allah sabır versin. Gazete, simit, bir de ayran.', 'yakin:necati>can', ifade='uzgun')
R('ECE', '[rushed] Abi sınavım var, on dakikam var! Poğaça, su, hızlı!', 'orta:ece>can', ifade='korkmus', oyuncu={'ece': {'gizli': False, 'p': [5.4, 0.15, 3.2], 'p2': [5.3, 0.15, 1.0]}},
  tanit=T('ECE', 'Üniversiteli · hep geç', '#f0ad4e'))
R('CAN', 'Tabii! Sırayla alalım ama, beyefendi önce geldi...', 'yakin:can>ece', durum={'can': {'kollar': 'anlat'}})
R('NECATI', '[gruff] Kız acele ediyor, ver sen ona.', 'yakin:necati>ece', ifade='notr')
R('CEMAL', 'Usta, iki su, bir sakız. Kartla olur mu?', 'orta:cemal>can', oyuncu={'cemal': {'gizli': False, 'p': [3.6, 0.15, -3.4], 'p2': [4.6, 0.15, -1.8]}},
  tanit=T('CEMAL USTA', 'Az konuşur · çok çalışır', '#7f8c8d'), durum={'cemal': {'kollar': 'tut', 'esya': 'kart'}})
R('CAN', '[confident] Elbette! Temassız ödeme, yeni nesil müşteri...', 'yakin:can>cemal', ifade='mutlu', sfx_ek=[{'ad': 'kart_hata', 't': 2.6}])
R('CAN', '[nervous] ...Bir daha deneyelim.', 'cokyakin:can>cemal', ifade='korkmus', sfx_ek=[{'ad': 'kart_hata', 't': 1.0}])
R('CAN', 'Kasa... Bu kasa neden açılmıyor?', 'orta:can>necati', ifade='sinirli', sfx_ek=[{'ad': 'kasa_hata', 't': 0.3}, {'ad': 'kasa_hata', 't': 1.4}])
R('NECATI', '[annoyed] Rıza ona vururdu. Yandan. İki kere.', 'yakin:necati>can', ifade='notr')
S('vurus_masa', 1.4, plan='cokyakin:can>necati', durum={'can': {'kollar': 'havada', 'ifade': 'sinirli'}})
R('CAN', '[surprised] Açıldı! Bu bir... yöntem mi?', 'yakin:can>necati', ifade='saskin', sfx_once='kasa', once_sure=0.7)
R('NECATI', '[proud] Kırk yıllık yöntem.', 'yakin:necati>can', ifade='mutlu')
R('NADIDE', '[shouting] Gazetem nerede, Rıza\'nın torunu? Kural üç!', 'ozel', ifade='sinirli', kam=NKAM)
R('CAN', '[panicked] Geliyor Nadide Hanım! Hemen ayırıyorum!', 'orta:can>necati', ifade='korkmus', durum={'can': {'kollar': 'havada'}})
R('HAKAN', '[expectant] Çayım?', 'yakin:hakan>can', oyuncu={'hakan': {'gizli': False}}, tanit=T('HAKAN', 'Simitçi · çay müdavimi', '#d9534f'))
R('CAN', '[guilty] Çay... Çay daha demlenmedi.', 'yakin:can>hakan', ifade='korkmus')
R('HAKAN', '[shocked] Demlenmedi mi? Kırk yıldır bu büfede çaysız sabah görmedim ben!', 'cokyakin:hakan>can', ifade='saskin')
R('ECE', '[desperate] Abi poğaça!', 'yakin:ece>can', ifade='sinirli')
R('CAN', '[overwhelmed] Bir dakika! Herkes bir dakika! Bir sistem kuralım, sıra numarası alalım...', 'ozel', ifade='korkmus', durum={'can': {'kollar': 'havada'}},
  kam={'p': [2.0, 2.8, 4.2], 'h': [6.6, 0.9, -0.3], 'p2': [2.3, 2.6, 3.8], 'fov': 52, 'odak': ['can', 'necati', 'ece', 'cemal', 'hakan'], 'bulanik': 0})
R('ECE', '[rushed] Para tezgâhta abi, kaçtım! Sınav başladı!', 'orta:ece>can', ifade='mutlu', oyuncu={'ece': {'p': [5.3, 0.15, 1.0], 'p2': [5.0, 0.15, 6.0], 'yuru': True, 'hsure': 2.6}})
R('CEMAL', '[laughs] Nakit buldum usta, üstü kalsın. Kolay gelsin, yeni yönetim.', 'orta:cemal>can', ifade='mutlu', oyuncu={'ece': {'gizli': True}})
R('NECATI', '[grumbling] Ayranım hâlâ gelmedi.', 'yakin:necati>can', ifade='sinirli', oyuncu={'cemal': {'gizli': True}})
R('CAN', '[exhausted] Saat daha sekiz buçuk...', 'cokyakin:can>necati', ifade='uzgun', bosluk=0.5)

# ---------------- BAHİS ----------------
R('MERT', 'Ee Hakan abi, ne diyorsun? Yeni patron kaç gün dayanır?', 'iki:mert,hakan', sahne='bahis', ifade='mutlu', jest=True)
R('HAKAN', '[confident] Üç gün. En fazla üç gün. Plaza çocuğu bu, ilk yağmurda kaçar.', 'yakin:hakan>mert', ifade='mutlu')
R('MERT', 'Bence bir hafta. Çocuk inatçı, dedesine çekmiş.', 'yakin:mert>hakan')
R('HAKAN', 'İddiaya var mısın? Kaybeden bir ay simit ısmarlar.', 'omuz:mert>hakan', ifade='mutlu')
R('MERT', '[laughs] Simitçiye simit mi ısmarlayacağım abi?', 'yakin:mert>hakan', ifade='mutlu')
R('HAKAN', '[deadpan] Kendi simidimi yemem ben. Var mısın, yok musun?', 'cokyakin:hakan>mert')
R('MERT', '[laughs] Varım!', 'iki:mert,hakan', ifade='mutlu', durum={'mert': {'kollar': 'uzan'}}, bosluk=0.5)

# ---------------- KAFE ----------------
M('kafe', 0.26, fin=1.0)
S('zil', 1.4, plan='genis', sahne='kafe')
R('SELIN', '[cheerful] Günaydın komşular! Fincan açıldı! Bugün bütün kahveler bedava tadım!', 'orta:selin', ifade='mutlu', tanit=T('SELİN', 'Fincan\'ın sahibi', '#2f8a6a'))
R('NECATI', '[interested] Bedava mı? Ver bakalım bir tane, kızım.', 'ozel', ifade='mutlu',
  oyuncu={'necati': {'p': [5.6, 0.15, -0.5], 'p2': [-3.7, 0.15, 1.5], 'yuru': True}, 'cemal': {'p': [4.8, 0.15, -1.6], 'p2': [-3.6, 0.15, -1.3], 'yuru': True}},
  kam={'p': [1.0, 1.9, 7.5], 'h': [0.0, 1.1, 0.0], 'p2': [0.6, 1.9, 7.0], 'h2': [-2.6, 1.1, 0.2], 'fov': 48, 'odak': ['necati', 'cemal'], 'bulanik': 0})
R('CAN', '[shocked] Necati Bey? Ayranınız!', 'orta:can', ifade='saskin', durum={'can': {'kollar': 'uzan'}})
R('NECATI', '[dismissive] Sonra evlat, sonra.', 'yakin:necati>selin', ifade='mutlu', oyuncu={'necati': {'durum': {'kollar': 'cay'}}})
R('CAN', '[forced smile] Merhaba komşu. Sokağa hoş geldiniz. Ben Can, karşıdaki büfenin... yeni yöneticisi.', 'iki:can,selin', ifade='mutlu',
  oyuncu={'can': {'p': [-3.3, 0.15, -0.3]}, 'cemal': {'durum': {'kollar': 'cay'}}})
R('SELIN', '[amused] Yöneticisi! Ben de Selin. Kafenin... sahibi.', 'yakin:selin>can', ifade='mutlu')
R('SELIN', '[teasing] Gömleğiniz çok ütülü. Büfe için biraz fazla değil mi?', 'omuz:can>selin', ifade='mutlu')
R('CAN', '[stiff] Profesyonellik her yerde gerekir.', 'yakin:can>selin', ifade='notr', durum={'can': {'kollar': 'kollu'}})
R('SELIN', '[playful] Bir kahve? Filtre kahvemizi denemelisiniz. İlk gün ücretsiz.', 'yakin:selin>can', ifade='mutlu')
R('CAN', '[proud] Teşekkürler. Ben çay içerim. Büfe kültürü.', 'yakin:can>selin', ifade='mutlu', durum={'can': {'kollar': 'kollu'}})
R('SELIN', '[laughs] Nasıl isterseniz. Rekabet güzeldir, Can Bey.', 'cokyakin:selin>can', ifade='mutlu')
R('CAN', '[confident] Rekabet mi? Bakalım, Selin Hanım.', 'cokyakin:can>selin', ifade='sinirli')
R('NADIDE', '[giggles] Ayy! Kıvılcım var bunda, kıvılcım!', 'ozel', ifade='mutlu', kam=NKAM, bosluk=0.5)

# ---------------- BEDAVA ÇAY ----------------
S('whoosh', 0.8, plan='genis', sahne='bedava')
R('CAN', '[determined] Madem bedava, biz de bedava! Büfe Yirmi Dört\'ten herkese bedava çay!', 'ozel', kam={'p': [4.4, 2.3, -2.6], 'h': [8.0, 1.5, 0.4], 'p2': [4.6, 2.25, -2.4], 'fov': 38, 'odak': ['can'], 'bulanik': 3}, ifade='mutlu', sfx_ek=[{'ad': 'cay', 't': 2.0}])
R('CEMAL', '[happy] Eyvallah usta, çay güzel olmuş!', 'yakin:cemal>can', ifade='mutlu')
R('CAN', 'Bir simit de alır mısınız? Ya da bir gazete?', 'yakin:can>necati', ifade='mutlu')
R('CEMAL', 'Yok usta, sağ ol. Ben sadece çaya gelmiştim.', 'yakin:cemal>can')
R('NECATI', 'Bir çay daha evlat. Bedava ya.', 'orta:necati>can', ifade='mutlu', sfx_ek=[{'ad': 'cay', 't': 1.2}])
R('CAN', '[hopeful] Necati Bey, yanına bir simit?', 'yakin:can>necati', ifade='mutlu')
R('NECATI', '[matter-of-fact] Simit Hakan\'da daha taze.', 'yakin:necati>can')
R('HAKAN', '[proud] Doğru söze ne denir!', 'orta:hakan>can', ifade='mutlu', oyuncu={'hakan': {'gizli': False}}, bosluk=0.5)
S('kasa', 1.0, plan='cokyakin:can>necati', durum={'can': {'ifade': 'uzgun', 'kollar': 'yanda'}})

# ---------------- AKŞAM KALDIRIM ----------------
M('duygusal', 0.26, fin=2.5); O('gece', 0.18)
S(None, 2.2, plan='genis', sahne='kaldirim', kam=None)
R('CAN', '[defeated] Bugünkü ciro... eksi üç yüz kırk lira.', 'yakin:can', ifade='uzgun', durum={'can': {'kollar': 'telefon'}})
S('bildirim', 3.2, plan='ekran:CIRO')
R('CAN', '[bitter laugh] Satış yapmayan bir büfe. Harvard\'da vaka analizi diye okuturlar bunu.', 'orta:can', ifade='uzgun')
R('HAKAN', '[gentle] Al. Bu benden. Bedava değil... ikram.', 'iki:hakan,can', ifade='mutlu',
  oyuncu={'hakan': {'gizli': False, 'p': [3.4, 0.15, 3.0], 'p2': [3.95, 0.15, 1.35], 'yuru': True, 'hsure': 1.6}})
R('CAN', 'Sağ ol Hakan abi... Anlamıyorum. Her şeyi doğru yaptım. Kampanya, indirim, müşteri odaklılık...', 'ozel', kam=C_CAN, ifade='uzgun',
  oyuncu={'hakan': {'p': [3.95, 0.15, 1.35], 'bak': [2.0, 0, 1.6], 'durum': {'otur': True, 'kollar': 'cay'}}, 'can': {'durum': {'kollar': 'cay'}}})
R('HAKAN', '[chuckles] Rıza abi hiç kampanya yapmadı ki.', 'ozel', kam=C_HAK, ifade='mutlu')
R('HAKAN', 'Rıza abi büfeyi yönetmezdi. İnsanları tanırdı.', 'ozel', kam=C_HAK)
R('HAKAN', '[warmly] Necati abi ayranı soğuk değil, serin sever. Cemal usta sabahları hiç konuşmaz, başını sallar, o kadar.', 'ozel', kam=C_HAK, ifade='mutlu')
R('HAKAN', '[softly] Nadide Hanım\'ın gazetesi de bahane. Kızı Almanya\'da, pek aramıyor. Biriyle iki laf etmek istiyor, o kadar.', 'cokyakin:hakan>can', ifade='uzgun')
R('CAN', '[quiet] Bunları... nereden bilecektim?', 'ozel', kam=C_CAN, ifade='uzgun')
R('HAKAN', 'Sormadın ki. Büfe kasa işi değil evlat. İnsan işi.', 'ozel', kam=C_HAK)
R('CAN', '[small laugh] Dedem de aynısını söyledi.', 'ozel', kam=C_CAN, ifade='mutlu')
R('HAKAN', 'Çünkü doğru. Neyse, ben kalkayım. Sabah altıda çayım hazır olsun, patron.', 'iki:hakan,can', ifade='mutlu',
  oyuncu={'hakan': {'durum': {'otur': False, 'kollar': 'yanda'}, 'p': [4.1, 0.15, 1.6]}})
R('HAKAN', '[whispers] Hmm... belki dört gün dayanır.', 'ozel', ifade='mutlu', bosluk=0.6,
  oyuncu={'hakan': {'p': [4.1, 0.15, 1.6], 'p2': [4.3, 0.15, 4.6], 'yuru': True, 'bak': 'kamera'}},
  kam={'p': [2.2, 1.55, 6.4], 'h': [4.2, 1.35, 3.2], 'p2': [2.3, 1.55, 6.6], 'fov': 34, 'odak': ['hakan'], 'bulanik': 7, 'yakin': True})

# ---------------- LİMUZİN ----------------
M('gerilim', 0.3, fin=2.0)
S('araba_gel', 3.6, plan='ozel', sahne='limuzin', nesne={'limuzin': {'p': [2.0, 0, -34.0], 'p2': [2.2, 0, -1.6], 'yon': 0, 'sure': 3.4}, 'kepenk': {'k': 0.55}, 'tabure': {'p': [0, 0, 0]}},
  kam={'p': [4.4, 1.3, 4.6], 'h': [2.2, 0.9, -8.0], 'fov': 46, 'odak': ['can'], 'bulanik': 0})
R('CAN', '[squinting] Bu saatte kim...', 'yakin:can', ifade='saskin', nesne={'limuzin': {'p': [2.2, 0, -1.6], 'yon': 0}, 'kepenk': {'k': 0.55}, 'tabure': {'p': [0, 0, 0]}}, sfx_ek=[{'ad': 'araba_kapi', 't': 1.4}])
R('TUNC', '[smooth] İyi akşamlar. Siz Rıza Bey\'in torunu olmalısınız. Can, değil mi?', 'orta:tunc>can', ifade='mutlu',
  oyuncu={'tunc': {'gizli': False, 'p': [3.0, 0.15, -1.0], 'p2': [4.2, 0.15, -0.6], 'yuru': True, 'hsure': 1.4}}, tanit=T('BAY TUNÇ', 'Gayrimenkul · çok gülümser', '#c0392b'))
R('CAN', 'Büfe kapandı ama... bir şey mi lazımdı?', 'yakin:can>tunc')
R('TUNC', '[smiles] Bana değil. Size bir şey lazım, Can Bey. Gelecek.', 'cokyakin:tunc>can', ifade='mutlu')
R('TUNC', 'Bu köşe, bu sokağın en değerli noktası. Dedenizle anlaşamadık. Eski kafalı... bilirsiniz.', 'yakin:tunc>can', durum={'tunc': {'kollar': 'anlat'}})
R('TUNC', 'Ama siz... Siz plaza görmüş birisiniz. Rakamlardan anlarsınız.', 'yakin:tunc>can', ifade='mutlu')
R('TUNC', 'Kartım. Arkasında bir rakam var. Düşünün.', 'iki:tunc,can', durum={'tunc': {'kollar': 'tut', 'esya': 'kart'}})
S('sayfa', 3.2, plan='ekran:KART', oyuncu={'can': {'durum': {'kollar': 'tut', 'esya': 'kart'}}})
R('CAN', '[stunned] Bu... kaç sıfır?', 'cokyakin:can>tunc', ifade='saskin')
R('TUNC', '[leaving] Yeterince. İyi geceler, Can Bey.', 'yakin:tunc>can', ifade='mutlu', sfx_ek=[{'ad': 'araba_kapi', 't': 2.6}])
S('araba_gel', 3.0, plan='ozel', oyuncu={'tunc': {'gizli': True}},
  nesne={'limuzin': {'p': [2.2, 0, -1.6], 'p2': [1.8, 0, 32.0], 'yon': 0, 'sure': 3.0, 'dogrusal': False}, 'kepenk': {'k': 0.55}, 'tabure': {'p': [0, 0, 0]}},
  kam={'p': [7.2, 1.45, -2.4], 'h': [2.0, 1.0, 6.0], 'fov': 46, 'odak': ['can'], 'bulanik': 0})
R('NADIDE', '[suspicious] [whispers] Hıh. Bu işte bir bit yeniği var.', 'ozel', ifade='sinirli', kam=NKAM, bosluk=0.6)

# ---------------- RIZA'NIN EVİ ----------------
O('gece', 0.12)
R('CAN', '[sighs] Kredi kartı, eski ev, depo...', 'ekran:BORC', sahne='ev', sfx_once='titresim', once_sure=1.0)
R('CAN', '[whispers] Tek bir imza... Herkes kurtulur.', 'ozel', ifade='uzgun',
  kam={'p': [300.9, 1.05, 0.9], 'h': [300.9, 1.0, -1.45], 'p2': [300.9, 1.05, 0.5], 'fov': 40, 'odak': ['can'], 'bulanik': 6, 'yakin': True}, durum={'can': {'kollar': 'tut', 'esya': 'kart'}})
R('CAN', '[convincing himself] Dedem dinlenir. Ben borçtan kurtulurum. Mantıklı olan bu.', 'ozel', kam={'p': [301.9, 1.25, 0.6], 'h': [300.9, 1.0, -1.45], 'p2': [301.8, 1.25, 0.4], 'fov': 40, 'odak': ['can'], 'bulanik': 5}, ifade='notr', durum={'can': {'kollar': 'tut', 'esya': 'kart'}})
R('CAN', '[hesitant] Alo... Tunç Bey? Benim, Can.', 'ozel', kam={'p': [300.6, 1.15, 0.2], 'h': [300.9, 1.12, -1.45], 'p2': [300.62, 1.15, 0.05], 'fov': 36, 'odak': ['can'], 'bulanik': 7, 'yakin': True}, ifade='korkmus', sfx_once='tuslar', once_sure=1.6, durum={'can': {'kollar': 'telefon'}})
R('CAN', '[decided] Teklifinizi... konuşalım.', 'ozel', kam={'p': [300.95, 1.17, -0.4], 'h': [300.9, 1.14, -1.45], 'p2': [300.95, 1.17, -0.5], 'fov': 34, 'odak': ['can'], 'bulanik': 9, 'yakin': True}, ifade='notr', durum={'can': {'kollar': 'telefon'}}, bosluk=0.5)
M('gerilim', 0.34)
R('NADIDE', '[gasps] [whispers urgently] Alo, Rıza? Rıza, uyuyor musun? Kalk, kalk!', 'ozel', sahne='balkon', ifade='korkmus', kam=NKAM)
R('NADIDE', '[dramatic] Torunun... büfeyi satıyor!', 'ozel', ifade='saskin', bosluk=0.3,
  kam={'p': [-4.7, 8.0, 0.35], 'h': [-6.0, 7.97, -0.4], 'p2': [-4.9, 7.98, 0.22], 'fov': 36, 'odak': ['nadide'], 'bulanik': 8, 'yakin': True}, sfx_ek=[{'ad': 'vurus', 't': 1.5}])
M('tema', 0.5, fin=0.3)
K('DEVAM EDECEK', 4.5, alt='DEVİR TESLİM', alt2='2. BÖLÜM: QR MENÜ', sfx='vurus')
S(None, 0.6)

# boş ses/plan temizlikleri
for a in A:
    for k in [k for k, v in a.items() if v is None]: del a[k]

sen = {
  'dizi': 'Devir Teslim', 'bolum': 1, 'baslik': 'Anahtar', 'yatay': True, 'filigran': '@parmakdizi',
  'sesler': {'CAN': 'Q5n6GDIjpN0pLOlycRFT', 'SELIN': 'A2XgcJ6lQVEFeIaIUyrc', 'NADIDE': '5Sv4oz4UmgctrUXTqWne', 'TUNC': 'lV90UmdRoVFQHzkxUPeu',
             'PATRON': 'Q2IX97JeHBY3vNGzgM5s', 'NECATI': 'QAABwpMjK3YR9pYW5FDO', 'ECE': 'dOQlT8TikdF47jfPQXpe', 'CEMAL': 'qUGjOGoUuQBTUqwY8n0e',
             'RIZA': 'mF7tIc9VLrznhGooGjaT', 'MERT': 'dv1FlExW4kIBpj3BBTOM', 'HAKAN': 'j82ax9yhzfYwq9lDvRWL'},
  'sfx_tanim': {
    'gok': ['Loud thunder crack and rolling thunder rumble during heavy rain at night', 3.0],
    'kepenk': ['Metal roller shutter of a small shop being pulled up, rattling loudly', 2.0],
    'kepenk_vur': ['Fist banging repeatedly on a metal roller shutter, rattling', 1.5],
    'kasa_hata': ['Old cash register drawer stuck, mechanical clunk and an error beep', 1.0],
    'kasa': ['Old cash register cha-ching bell and drawer sliding open', 1.2],
    'vurus_masa': ['Two hard fist thumps on the side of a metal cash register', 1.0],
    'kart_hata': ['Card payment terminal error beep, three short low beeps', 1.0],
    'zil': ['Small brass shop door bell jingling as door opens', 1.2],
    'araba_gel': ['Luxury car slowly approaching and stopping on a quiet street at night, smooth engine, tires on asphalt', 3.6],
    'araba_kapi': ['Heavy luxury car door closing with a solid thud', 1.0],
    'titresim': ['Smartphone vibrating on a wooden table, three short buzzes', 1.2],
    'alarm': ['Old mechanical alarm clock ringing loudly', 2.4],
    'anahtar': ['Bunch of metal keys jingling as they are handed over', 1.0],
    'sayfa': ['Paper notebook pages turning', 1.5],
    'tuslar': ['Phone dialing beeps, a few quick touch tones', 1.6],
  },
  'sfx_ses': {'gok': 0.7, 'kepenk': 0.6, 'kepenk_vur': 0.7, 'kasa_hata': 0.6, 'kasa': 0.6, 'vurus_masa': 0.7, 'kart_hata': 0.5, 'zil': 0.6,
              'araba_gel': 0.55, 'araba_kapi': 0.6, 'titresim': 0.6, 'alarm': 0.45, 'anahtar': 0.6, 'sayfa': 0.6, 'tuslar': 0.5},
  'muzik_tanim': {
    'tema': ['Warm upbeat Turkish neighborhood sitcom theme song, playful clarinet melody, baglama strums, light darbuka groove, hand claps, bright and nostalgic, instrumental, no vocals', 32000],
    'komik': ['Light quirky comedy underscore, pizzicato strings, playful clarinet, bassoon staccato, soft hand percussion, bouncy, instrumental, no vocals', 90000],
    'duygusal': ['Gentle emotional underscore, soft solo piano with warm strings, slow and tender, hopeful melancholy, instrumental, no vocals', 90000],
    'gerilim': ['Subtle suspense underscore, low sustained strings, soft pulsing bass, sparse piano notes, mysterious, slow build, instrumental, no vocals', 75000],
    'plaza': ['Bland corporate office background music, soft synth pads, light electric piano, generic motivational muzak, instrumental, no vocals', 60000],
    'kafe': ['Cozy acoustic bossa nova cafe music, nylon guitar, soft brushed drums, upright bass, cheerful morning vibe, instrumental, no vocals', 75000],
  },
  'ortam_tanim': {
    'ofis': ['Quiet open-plan office ambience, air conditioning hum, distant keyboard typing, faint murmurs', 20.0],
    'yagmur': ['Heavy rain falling on a city street at night, rain on pavement and awnings, distant traffic', 20.0],
    'sabah': ['Early morning neighborhood street ambience, birds chirping, distant seagulls, occasional far car passing', 20.0],
    'gece': ['Quiet city street at night ambience, crickets, distant traffic, faint wind', 20.0],
  },
  'sahneler': sahneler, 'ekranlar': ekranlar, 'akis': A,
}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(sen, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('replik', sum(1 for a in A if a['tip'] == 'replik'), 'karakter', sum(len(a['metin']) for a in A if a['tip'] == 'replik'))
