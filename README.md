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

### 4. Kampüs Gezintisi, Fizik Amfisi & Yerden Savaş
- **Girilebilir Fizik Lobisi & Amfisi (`[6] Amfi` veya yürüyerek):** Yeşil kara tahtada Schrödinger, Maxwell ve Einstein denklemleri, ahşap amfi sıraları ve kırmızı lazerli optik deney masası.
- **Yerden FPS & 4×4 Sürüş:** Yürüyüş modunda `[2] Stinger` füze, `[3] Lazer İşaretleyici` ile hava saldırısı veya `E` ile **4×4 Servis Cipi** sürüşü ve drift.
- **Akrobasi Parkuru & Fotoğraf Modu (`O`):** Zamana karşı 8 halkalı akrobasi parkuru ve patlamaları havada donduran serbest fotoğraf modu.

| Fizik Amfisi & Optik Lab | ODTÜ Kışı (Kar Modu) |
|---|---|
| ![Fizik Amfisi](screenshots/amfi.png) | ![ODTÜ Kışı](screenshots/winter.png) |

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
