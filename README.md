# ✈ Fizik Bölümü · 3D Uçuş, Fizik Lab & Kampüs Gezinti Oyunu

**🎮 Tarayıcıdan Hemen Oyna (GitHub Pages):** https://alperrtg.github.io/odtu-fizik-3d/  
**🤖 AI-Made:** Bu oyun yapay zekâ (AI) ile geliştirilmiş açık kaynaklı bir 3D projedir.

Three.js ile sıfırdan hazırlanmış, hiçbir harici sunucu veya kurulum gerektirmeyen **tek dosyalık (`index.html`) 3D tarayıcı oyunu ve mimari gezinti simülasyonu**.

> **⚠ ÖNEMLİ BİLGİLENDİRME & SORUMLULUK REDDİ**
> - Bu proje **yapay zekâ (AI-Made) ile oluşturulmuş, tamamen kurgusal ve yalnızca eğlence amaçlı** açık kaynaklı bir 3D oyundur.
> - **Gerçek kişi, topluluk veya kurumlarla hiçbir resmi ilgisi, bağlantısı veya temsiliyeti yoktur.**
> - Herhangi bir kişiye, yapıya veya kuruma **zarar verme amacı kesinlikle taşımaz**; oyun içindeki tüm efektler ve mekanikler yalnızca sanal oyun eğlencesi içindir.

---

## 🎮 Özellikler

### 1. Canlı 3D Hangar & Puanla İlerleme Ekonomisi
- Başlangıçta **Avcı Uçağı**, **Klasik Kamuflaj** ve **Beyaz Duman** açık gelir.
- Savaşta topladığın puanlarla (`localStorage` kayıtlı) **Bombardıman (3× halı bombardımanı)**, **Taarruz Helikopteri (gerçek hover fiziği)**, **6 farklı boyama** (*ODTÜ Bordo-Beyaz, Türk Yıldızları, SoloTürk Altın, Gece Hayaleti, Neon Siber*), **gökkuşağı dahil 6 duman rengi** ve **4 performans modifiyesi** (*Süper Turbo, Titanyum Zırh, Çift Namlu, Akrobasi Kanat*) açabilirsin.

![3D Hangar Ekranı](screenshots/hangar.png)

### 2. Hava Muharebesi, Sınırlı Cephane & 10 Farklı Mühimmat
- **10 Mühimmat:** `20mm Top`, `Çoklu Kilit Güdümlü Füze (2–4×)`, `Sismik Delici`, `Misket Napalm`, `EMP Şok`, `Kriyo Buz (2× kırılma kombosu)`, `Paraşütlü Varil`, `Topçu İşareti`, **`Kara Delik Bombası`** ve **`Yörünge İyon Lazeri`**.
- **Sınırlı Cephane & `✚ İkmal`:** Her silahın ve ısı fişeğinin cephanesi sınırlıdır; havada beliren yeşil ikmal halkasından geçerek veya dalga temizleyerek cephane ve zırh yenilenir.
- **Zorlu Düşmanlar & Dost Filo:** Yapay zekâlı düşman avcılar, güdümlü SAM füzeleri, hareketli zırhlı konvoy, **Dalga 3+ Taarruz Helikopteri Boss** ve `Y` ile çağırılabilen **Dost Kanat Adamı (AI Wingman)**.
- **Sinematik Yavaş Çekim (`K`) & 3D Kokpit (`C`):** Patlamalarda 2.35:1 yavaş çekim sinema kamerası, hareketli lövyeli 3D kokpit, G-kuvveti efekti, kanat ucu vortex, Mach sonik patlaması ve **`J` ile Paraşütlü Fırlatma Koltuğu**.

![Gece Baskını Projektörleri](screenshots/night_raid.png)

### 3. ⚛ Fizik Lab Kontrol Paneli, Dinamik Hava & 3D Kampüs Hortumu
- **Canlı Yerçekimi (`-0.30g` → `2.50g`) & Zaman Akışı (`0.15×` → `2.00×`):** Tek tıkla Dünya, Ay (`0.16g`), Ters Yerçekimi veya Matrix (`0.2×`) ağır çekim!
- **3D Kampüs Hortumu (Tornado):** Kampüste gezinen, yakındaki arabaları, cipi ve **kendi uçağını** içine çekip savuran dev 3D hortum.
- **Dinamik Hava & Optikler:** `N` ile 3D Yağmur/Şimşek, `I` ile **ODTÜ Kışı (Kar Fırtınası)**, `L` ile **FLIR Termal** & **NVG Gece Görüşü**.

![3D Hortum & Fizik Lab](screenshots/tornado.png)

### 4. Tekil 3D Yapraklı Doğa, 660m Hassas Kampüs, Tam İç Mekan & İnteraktif P1 Amfi Labı
- **Tek Tek Modellenmiş 3D Bitki Örtüsü (Koni ve Düz Yaprak Kartı Yok!):**
  - **~1.080+ Gerçek Dallı Ağaç & ODTÜ Ormanı Kuşağı:** Kök kabartmalı ve kıvrımlı dallı iskeletler üzerinde **Toros Sediri, Anadolu Karaçamı, Meşe/Çınar/Ihlamur, İğde, Akdeniz Servisi** ve Ankara erken sonbahar altın-kehribar aksanları. Her ana geniş yapraklı ağaç **~2.600–3.100 adet tekil kıvrımlı/V-katlı 3D yaprak** içerir; sedir ve çamlar yatay katmanlı dallar boyunca **binlerce tekil 3D iğne rozetiyle** kaplıdır.
  - **~378.000 Tekil 3D Çim Sapı & Şimşir Çitler:** 9 saplı 3D çim demetleri, kır çiçekleri, dökülmüş kuru yapraklar ve gerçek OSM `barrier=hedge` şimşir çitleri; GPU üzerinde rüzgârda salınım, **arkadan güneş geçişi (subsurface translucency)**, hortum çekimi ve **ODTÜ Kışı** kar birikimi shader'ı. Üst çubuktaki **`🌿 Ultra / Yüksek / Hızlı`** düğmesiyle tek tıkla detay ayarı.
- **Gerçek OSM & SRTM Verileriyle 660m Çapında Hassas Kampüs (`[7] 500m Kampüs`):**
  - **39 Gerçek OSM Binası:** Fizik Bölümü, P Binası, Üçlü Amfi, MM 10 Katlı Kule, ODTÜ Kütüphane, Rektörlük, Kimya, Matematik, Biyoloji + Cam Sera, Kafeterya, Beşeri Bilimler, Bilgisayar Müh., Sosyal Bina ve Let's Coffee — her birinde brüt beton & tuğla dokusu, pencere kayıtları, güneş kırıcı (brise-soleil) kanatlar, parapet duvarları, çakıl membran çatılar, asansör kuleleri, HVAC klimalar, tavan ışıklıkları ve güneş panelleri.
  - **298 Yol/Yaya Yolu, 60 Gerçek Merdiven, 21 Otopark & Kent Mobilyaları:** Eğime tam oturan aşınmış asfalt yollar, kesikli şerit çizgileri, beyaz park çizgili 21 otopark, yükseltilmiş granit bordür taşları, kilit taşı Alle, 60 basamaklı merdiven, Ankara andezit istinat duvarları, yansımalı gölet, **9 ODTÜ Ring otobüs durağı**, banklar, piknik masaları, bisiklet parkları, saat kulesi, çeşme, heykeller ve kampüs geneline yayılmış **meridyen kafesli ODTÜ küre lambaları**.
  - **Gerçekçi Işık & Gölge:** Tekrar izi bırakmayan çok ölçekli doğrusal renk uzaylı Ankara çim/bozkır/toprak arazi shader'ı, 4096×4096 yumuşak güneş gölgeleri, altın ikindi güneşi, akşam kızıllığı ve **ODTÜ Kışı** kar fırtınası.
- **Yaşayan Kampüs:** 32 animasyonlu kuş (2 sürü), sarı-mavi **ODTÜ Ring Otobüsü** ve kuyruk sallayan **4 kampüs köpeği**.
- **Baştan Sona Yürünebilir Behruz Çinici Fizik İç Mekanı (44m):**
  - **Ana Giriş Fuayesi (`[2] Ana giriş`):** Brüt beton kirişler, terrazzo yer karoları, yarı saydam cam cepheler, danışma bankosu, duyuru panosu, pirinç teleskoplu müze vitrini, kahve otomatı ve tekil 3D yapraklı saksı bitkileri.
  - **İnteraktif P1 Amfisi & Deney Masası (`[5] P1 Amfi`):** **`[F]`** ile 4 fizik dersi kara tahta slaytı, **`[G]`** ile dönen aynalı parlayan 3D **Optik Lazer Deneyi** (hizalayınca **+400 Hangar Puanı!**), **`[V]`** ile 250.000V **Van de Graaff Jeneratörü** ve canlı çalışan duvar saati.
  - **Kitaplık & Çalışma Salonu (`[6] Kitaplık`):** Farklı boy ve eğimde gerçekçi fizik kitapları, lambalı çalışma masaları, dönen 3D Bohr Atom heykeli, çerçeveli **Feza Gürsey, Erdal İnönü ve Marie Curie** anma posterleri, asansör ve merdiven çekirdeği.

| Fizik Avlusu (Tekil 3D Yaprak & Çim) | Genel Görünüm & Toros Sedirleri |
|---|---|
| ![Fizik Avlusu](screenshots/avlu.png) | ![Genel Görünüm](screenshots/genel.png) |

| İnteraktif P1 Amfi & Sedir Manzarası | Kitaplık, Çalışma Salonu & Posterler |
|---|---|
| ![P1 Amfi ve Lab](screenshots/p1_lab.png) | ![Kitaplık ve Çalışma Salonu](screenshots/library.png) |

| 660m Hassas Kampüs & ODTÜ Ormanı | ODTÜ Kışı (Kar & Tekil Yaprak Örtüsü) |
|---|---|
| ![660m Kampüs](screenshots/campus_500m.png) | ![ODTÜ Kışı](screenshots/winter_v2.png) |

---

## 🕹 Temel Kontroller

| Tuş | İşlev |
|---|---|
| `W / S` · `A / D` · `Q / E` | Uçuş (Yunuslama, Yatış, Dümen) / Yürüyüş & Cip sürüşü |
| `Shift / F` | Gaz artır-azalt (Helikopterde yüksel / alçal) |
| `Boşluk / Sol Tık` | Ateş et / Bomba bırak / Cipte Drift |
| `1 – 9`, `0` · `Tab` | 10 farklı mühimmat seç |
| `B` · `V` · `Y` | Turbo Art Yakıcı · Isı Fişeği · Dost Kanat Adamı |
| `C` · `J` · `O` · `K` | 3D Kokpit · Paraşütle Atla · Fotoğraf Modu · Sinema |
| `L` · `N` · `I` | FLIR/NVG Optik · Yağmur · ODTÜ Kışı (Kar) |
| `R` / `G` / `T` · `H` | Yeni uçak / Pistten / Onar · Arayüzü gizle |

---

## 🚀 Çalıştırma & Derleme

### Doğrudan Oynama (Kurulumsuz)
Repo kökündeki `index.html` dosyasını herhangi bir modern tarayıcıda açabilir veya **GitHub Pages** üzerinden tek tıkla yayınlayabilirsin.

### Kaynak Koddan Derleme
```bash
npm install
npm run build
```
Derleme sonrası tüm kaynak kod (`src/`) tek dosya `index.html` olarak paketlenir.

---

## 📜 Lisans & Katkılar
- Proje kaynak kodu **MIT Lisansı** (`LICENSE`) ile açık kaynaklıdır.
- 3D motor: [Three.js](https://threejs.org/) (MIT License — `vendor/THREE_LICENSE.txt`).
- Çevre plan verileri: © [OpenStreetMap](https://www.openstreetmap.org/copyright) katkıcıları.
