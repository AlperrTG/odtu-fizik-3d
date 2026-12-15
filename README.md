# Fizik Bölümü — 3D Kampüs Gezintisi, Görevler ve Uçuş Simülasyonu

**Tarayıcıdan Hemen Oyna (GitHub Pages):** https://alperrtg.github.io/odtu-fizik-3d/  
**AI-Made:** Bu oyun yapay zekâ (AI) ile geliştirilmiş açık kaynaklı bir 3D projedir.

Three.js ile sıfırdan hazırlanmış, hiçbir harici sunucu veya kurulum gerektirmeyen **tek dosyalık (`index.html`) 3D tarayıcı oyunu ve mimari gezinti simülasyonu**.

> **Önemli bilgilendirme ve sorumluluk reddi**
> - Bu proje **yapay zekâ (AI-Made) ile oluşturulmuş, tamamen kurgusal ve yalnızca eğlence amaçlı** açık kaynaklı bir 3D oyundur.
> - **Gerçek kişi, topluluk veya kurumlarla hiçbir resmi ilgisi, bağlantısı veya temsiliyeti yoktur.**
> - Herhangi bir kişiye, yapıya veya kuruma **zarar verme amacı kesinlikle taşımaz**; oyun içindeki tüm görevler, efektler ve mekanikler yalnızca sanal oyun eğlencesi içindir.

---

## Özellikler

### 1. Canlı 3D Hangar, Görev Seçimi ve Puanla İlerleme
Hangar ekranı **Görevler** ve **Uçak & Modifiye** olmak üzere iki sekmeden oluşur; puanlar (`localStorage` kayıtlı) görev tamamladıkça, hedef vurdukça veya `LAB-21` optik bulmacasını çözdükçe (`+400 puan`) birikir:
- **6 Oynanabilir Görev (Hangar'dan seçilir ve puanla açılır):**
  - **Serbest Devriye** *(Açık)* — Dalga bazlı klasik kampüs çatışması ve dönüşümlü yan hedefler.
  - **Sadi Hoca'yı Koru** *(Açık · `+750 puan`)* — P1 Büyük Amfi'de ders sürerken iki dalga halinde yaklaşan 6 haydut İHA'yı amfi savunması düşmeden indir (dost ateşi korumalı).
  - **MATH 119'un İntikamı** *(Açık · `+850 puan`)* — Matematik Bölümü çatısındaki 3 kalkan kulesini (`ε-δ`) indir, kalkanı kır ve tüm 3D binayı enkaza çökert.
  - **Kütüphane Nöbeti** *(`400 puan` · `+1000 puan`)* — Otomatik kar ve akşam atmosferinde 24/7 açık ODTÜ Kütüphanesi'ne Alle üzerinden yönelen 4 avcı ve 2 konvoyu durdur.
  - **08:40 Ring Eskortu** *(`600 puan` · `+1100 puan`)* — 95 saniye içinde 3 hareketli konvoyu ve 4 uçaksavar/radar barikatını temizleyip Ring hattını aç.
  - **MM Kulesi: Final** *(`850 puan` · `+1500 puan`)* — 10 katlı Merkez Mühendislik Kulesi üzerinde üslenen zırhlı taarruz helikopterini ve 2 eskort avcıyı düşür.
- **Uçak, Boyama ve Modifiyeler:** Başlangıçta **Avcı Uçağı**, **Klasik Kamuflaj** ve **Beyaz Duman** açık gelir. Puanlarla **Bombardıman (3×)**, **Taarruz Helikopteri**, 6 boyama (*ODTÜ Bordo-Beyaz, Türk Yıldızları, SoloTürk Altın, Gece Hayaleti, Neon Siber*), 6 duman rengi ve 4 modifiye (*Süper Turbo, Titanyum Zırh, Çift Namlu, Akrobasi Kanat*) açılabilir.
- **Yalın Mimari Arayüz:** Açılış ekranı, Hangar, uçuş HUD'u ve kat seçicisi tek tip mat koyu antrasit + ODTÜ kırmızısı tasarım diline, tek renk SVG ikonlara ve 3D/2D hedef işaretleyicilerine sahiptir.

| Hangar · Görev Seçimi | Hangar · Uçak & Modifiye |
|---|---|
| ![Hangar Görevler](screenshots/hangar.png) | ![Hangar Uçak](screenshots/hangar_craft.png) |

| Sadi Hoca'yı Koru (P1 Amfi) | MATH 119'un İntikamı (Matematik Bölümü) |
|---|---|
| ![Sadi Hoca Görevi](screenshots/mission_sadi.png) | ![MATH 119 Görevi](screenshots/mission_math119.png) |

### 2. Hava Muharebesi, Sınırlı Cephane & 10 Farklı Mühimmat
- **10 Mühimmat:** `20mm Top`, `Çoklu Kilit Güdümlü Füze (2–4×)`, `Sismik Delici`, `Misket Napalm`, `EMP Şok`, `Kriyo Buz (2× kırılma kombosu)`, `Paraşütlü Varil`, `Topçu İşareti`, **`Kara Delik Bombası`** ve **`Yörünge İyon Lazeri`**.
- **Sınırlı Cephane & `✚ İkmal`:** Her silahın ve ısı fişeğinin cephanesi sınırlıdır; havada beliren yeşil ikmal halkasından geçerek veya dalga temizleyerek cephane ve zırh yenilenir.
- **Zorlu Düşmanlar & Dost Filo:** Yapay zekâlı düşman avcılar, güdümlü SAM füzeleri, hareketli zırhlı konvoy, **Dalga 3+ Taarruz Helikopteri Boss** ve `Y` ile çağırılabilen **Dost Kanat Adamı (AI Wingman)**.
- **Sinematik Yavaş Çekim (`K`) & 3D Kokpit (`C`):** Patlamalarda 2.35:1 yavaş çekim sinema kamerası, hareketli lövyeli 3D kokpit, G-kuvveti efekti, kanat ucu vortex, Mach sonik patlaması ve **`J` ile Paraşütlü Fırlatma Koltuğu**.

![Gece Baskını Projektörleri](screenshots/night_raid.png)

### 3. Fizik Kontrol Paneli, Dinamik Hava ve 3D Kampüs Hortumu
- **Canlı Yerçekimi (`-0.30g` → `2.50g`) & Zaman Akışı (`0.15×` → `2.00×`):** Tek tıkla Dünya, Ay (`0.16g`), Ters Yerçekimi veya Matrix (`0.2×`) ağır çekim!
- **3D Kampüs Hortumu (Tornado):** Kampüste gezinen, yakındaki arabaları, cipi ve **kendi uçağını** içine çekip savuran dev 3D hortum.
- **Dinamik Hava & Optikler:** `N` ile 3D Yağmur/Şimşek, `I` ile **ODTÜ Kışı (Kar Fırtınası)**, `L` ile **FLIR Termal** & **NVG Gece Görüşü**.

![3D Hortum & Fizik Lab](screenshots/tornado.png)

### 4. Tekil 3D Yapraklı Doğa, 660m Hassas Kampüs, İkonik Alle & Kütüphane ve 5 Katlı Fizik İç Mekanı
- **Tek Tek Modellenmiş 3D Bitki Örtüsü (Koni ve Düz Yaprak Kartı Yok!):**
  - **~1.080+ Gerçek Dallı Ağaç & ODTÜ Ormanı Kuşağı:** Kök kabartmalı ve kıvrımlı dallı iskeletler üzerinde **Toros Sediri, Anadolu Karaçamı, Meşe/Çınar/Ihlamur, İğde, Akdeniz Servisi** ve Ankara erken sonbahar altın-kehribar aksanları. Her ana geniş yapraklı ağaç **~2.600–3.100 adet tekil kıvrımlı/V-katlı 3D yaprak** içerir; sedir ve çamlar yatay katmanlı dallar boyunca **binlerce tekil 3D iğne rozetiyle** kaplıdır.
  - **~378.000 Tekil 3D Çim Sapı & Şimşir Çitler:** 9 saplı 3D çim demetleri, kır çiçekleri, dökülmüş kuru yapraklar ve gerçek OSM `barrier=hedge` şimşir çitleri; GPU üzerinde rüzgârda salınım, **arkadan güneş geçişi (subsurface translucency)**, hortum çekimi ve **ODTÜ Kışı** kar birikimi shader'ı. Üst çubuktaki **`🌿 Ultra / Yüksek / Hızlı`** düğmesiyle tek tıkla detay ayarı.
- **Gerçek OSM & SRTM Verileriyle 660m Çapında Hassas Kampüs (`[8] 660m Kampüs`):**
  - **39 Gerçek OSM Binası:** Fizik Bölümü, P Binası, Üçlü Amfi, MM 10 Katlı Kule, ODTÜ Kütüphane, Rektörlük, Kimya, Matematik, Biyoloji + Cam Sera, Kafeterya, Beşeri Bilimler, Bilgisayar Müh., Sosyal Bina ve Let's Coffee — her birinde brüt beton & tuğla dokusu, pencere kayıtları, güneş kırıcı (brise-soleil) kanatlar, parapet duvarları, çakıl membran çatılar, asansör kuleleri, HVAC klimalar, tavan ışıklıkları ve güneş panelleri.
  - **İkonik ODTÜ Alle & Açık Fizik Çimleri (`[6] Alle`):** Dünya koordinatlı tartan wash-beton ve açık beton şeritli 9,6 m genişliğinde Alle bulvarı, 10,2 m teraslı merdivenler, Fizik–Alle pergola örtüsü, yükseltilmiş beton saksılar, banklar, meridyen kafesli ODTÜ küre lambaları, ağaçsız bırakılmış gerçek **Fizik Çimleri**, **11 gerçek OSM bilim insanı büstü** (pirinç isimlikli) ve **Kemal Kurdaş Anıtı**. Bölüm önünden gerçekte A1 kapısında bulunan *Bilim Ağacı* ve bayrak direkleri kaldırıldı; **Atatürk Anıtı (ODTÜ Meşalesi)** Fizik Çimleri doğu kenarındaki gerçek OSM konumuna taşındı.
  - **Özel ODTÜ Merkez Kütüphanesi (`[7] Kütüphane`):** Behruz & Altuğ Çinici (1966–1967) mimarisine uygun geri çekilmiş zemin cam kolonadı, `KÜTÜPHANE · LIBRARY · 24/7` konsol giriş saçağı, 1,28 m derinliğinde düşey brise-soleil kanatlar, yatay kornişler, çörtenler, kuzey ışıklı testere dişi çatı fenerleri, güney MGSB piramit ışıklığı ve `CAMPUS COPYSHOP` tabelası.
  - **298 Yol/Yaya Yolu, 60 Gerçek Merdiven, 21 Otopark & Kent Mobilyaları:** Eğime tam oturan aşınmış asfalt yollar, kesikli şerit çizgileri, beyaz park çizgili 21 otopark, yükseltilmiş granit bordür taşları, Ankara andezit istinat duvarları, yansımalı gölet, **9 ODTÜ Ring otobüs durağı**, piknik masaları, bisiklet parkları, saat kulesi ve çeşme.
  - **Gerçekçi Işık & Gölge:** Tekrar izi bırakmayan çok ölçekli doğrusal renk uzaylı Ankara çim/bozkır/toprak arazi shader'ı, 4096×4096 yumuşak güneş gölgeleri, altın ikindi güneşi, akşam kızıllığı ve **ODTÜ Kışı** kar fırtınası.
- **Yaşayan Kampüs:** 32 animasyonlu kuş (2 sürü), 5. Yol güzergâhında dolaşan sarı-mavi **ODTÜ Ring Otobüsü** ve kuyruk sallayan **4 kampüs köpeği**.
- **Baştan Sona Yürünebilir 5 Katlı ODTÜ Fizik İç Mekanı & `ASANSÖR / KAT` Seçici:**
  - Bina içine girildiğinde sol kenarda açılan **`ASANSÖR / KAT`** panelinden (`P, Z, K, G, A, 1, 2, 3, 4`) veya merdivenlerden tüm katlara anında geçiş. PBR gül-taupe terrazzo zeminler (pirinç genleşme derzli), kalıp izli brüt beton tavanlar, somon tuğla duvarlar, akustik meşe çıtalar ve mobilya altı yumuşak temas gölgeleri.
  - **`G` Ana Giriş Fuayesi (`[2] Ana giriş`):** Danışma bankosu, duyuru panosu, müze vitrini, kahve otomatı, çıtalı banklar, yönlendirme tabelaları ve tekil 3D yapraklı saksı bitkileri.
  - **`K` Bizim Kantin (Fizik Kantini):** Gerçek OSM konumunda; simit/poğaçalı cam vitrin, porselen demlikli pirinç semaver, espresso makinesi, menü kara tahtası, sarkıt lambalar ve yuvarlak bistro masalar.
  - **`P` P1 Büyük Amfi (`[4] P1 Amfi`):** P Binası içinde camlı köprüyle bağlanan çift kat yüksekliğinde 8 kademeli amfi, akustik çıtalı duvar/tavan, tavan ışıklıkları, **`[F]`** ile değişen 4 ders slaytlı kara tahta, projeksiyon perdesi, kürsü ve canlı duvar saati.
  - **`A` Split-Level 5 Katlı Atriyum:** Dairesel brüt beton kolonlar, kalıp izli beton duvarlı ikiz asansör çekirdeği, Zemin ve 1. Kata çıkan bölünmüş merdivenler, U-merdiven boşluğu ve çatı ışıklığı.
  - **`Z` LAB-Z1 (`PHYS 105 / 106`):** 6 epoksi öğrenci deney masası, hava rayları, osiloskoplar ve tabureler.
  - **`1` Erdal İnönü Çalışma & Okuma Salonu (`[5] E. İnönü`):** Arşiv fotoğraflarına dayalı kehribar sütunlu cam masa ve pirinç plaketi, bordo krom ayaklı koltuklar, yeşil banker lambalı çalışma masaları, kitaplıklar, döküm radyatörler, stor perdeler ve **Feza Gürsey, Erdal İnönü, Cavit Erginsoy** anma posterleri.
  - **`2` İnteraktif Optik & Modern Fizik Labı (`LAB-21`):** Delikli pnömatik optik masa, prizma, osiloskop, vakum kriyostatı; **`[G]`** ile dönen aynalı 3D lazer deneyi (hizalayınca **+400 Hangar Puanı!**) ve **`[V]`** ile 250.000V **Van de Graaff Jeneratörü**.
  - **`3` Cavit Erginsoy Seminer Salonu & `4` Astrofizik Galerisi:** Akustik çıtalı seminer salonu (`[F]` tahta slaytı) ve en üst katta dönen **3D Bohr Atom** heykeli ile pirinç ekvatoryal teleskop.

| Fizik Avlusu (Tekil 3D Yaprak & Çim) | Genel Görünüm & Toros Sedirleri |
|---|---|
| ![Fizik Avlusu](screenshots/avlu.png) | ![Genel Görünüm](screenshots/genel.png) |

| İkonik ODTÜ Alle & Bilim İnsanı Büstleri | ODTÜ Merkez Kütüphanesi |
|---|---|
| ![ODTÜ Alle](screenshots/alle.png) | ![ODTÜ Kütüphane](screenshots/kutuphane.png) |

| P1 Büyük Amfi (8 Kademeli, Çift Kat) | 5 Katlı Atriyum & Asansör Çekirdeği |
|---|---|
| ![P1 Büyük Amfi](screenshots/p1_amfi.png) | ![Atriyum](screenshots/atrium.png) |

| 1. Kat · Erdal İnönü Çalışma Salonu | Bizim Kantin (Fizik Kantini) |
|---|---|
| ![Erdal İnönü Salonu](screenshots/erdal_inonu.png) | ![Bizim Kantin](screenshots/kantin.png) |

| 2. Kat · LAB-21 Optik Lazer Labı | 4. Kat · Astrofizik & Gözlem Galerisi |
|---|---|
| ![Optik Lab](screenshots/optics_lab.png) | ![Astrofizik Galerisi](screenshots/astrofizik.png) |

| 660m Hassas Kampüs & Alle | ODTÜ Kışı · Alle |
|---|---|
| ![660m Kampüs](screenshots/campus_500m.png) | ![ODTÜ Kışı](screenshots/winter_v2.png) |

---

## Temel Kontroller

| Tuş | İşlev |
|---|---|
| `Fare` · `W / S` · `A / D` · `Q / E` | Uçuş yönlendirme (Sağ tık sürükle: kamera, Tekerlek: gaz, `Fare` düğmesiyle aç/kapat) / Yürüyüş & Cip |
| `Shift / F` | Gaz artır-azalt (Helikopterde yüksel / alçal) |
| `Boşluk / Sol Tık` | Ateş et / Bomba bırak / Cipte Drift |
| `1 – 9`, `0` · `Tab` | 10 farklı mühimmat seç |
| `B` · `V` · `Y` | Turbo Art Yakıcı · Isı Fişeği · Dost Kanat Adamı |
| `C` · `J` · `O` · `K` | 3D Kokpit · Paraşütle Atla · Fotoğraf Modu · Sinema |
| `L` · `N` · `I` | FLIR/NVG Optik · Yağmur · ODTÜ Kışı (Kar) |
| `R` / `G` / `T` · `H` | Yeni uçak / Pistten / Onar · Arayüzü gizle |

---

## Çalıştırma ve Derleme

### Doğrudan Oynama (Kurulumsuz)
Repo kökündeki `index.html` dosyasını herhangi bir modern tarayıcıda açabilir veya **GitHub Pages** üzerinden tek tıkla yayınlayabilirsin.

### Kaynak Koddan Derleme
```bash
npm install
npm run build
```
Derleme sonrası tüm kaynak kod (`src/`) tek dosya `index.html` olarak paketlenir.

---

## Lisans ve Katkılar
- Proje kaynak kodu **MIT Lisansı** (`LICENSE`) ile açık kaynaklıdır.
- 3D motor: [Three.js](https://threejs.org/) (MIT License — `vendor/THREE_LICENSE.txt`).
- Çevre plan verileri: © [OpenStreetMap](https://www.openstreetmap.org/copyright) katkıcıları.
