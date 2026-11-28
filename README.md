# Kalistenik: PWA ve Android (APK) paketi

## En kolay yol: bilgisayara hiçbir şey kurmadan (GitHub + Firebase)
APK'yı GitHub'ın sunucuları senin yerine derler, Android Studio gerekmez.

**A) Firebase (giriş, arkadaş, sohbet)**
1. console.firebase.google.com > Proje ekle.
2. Authentication > Sign-in method: **E-posta/Şifre** ve **Google**'ı aç.
3. Firestore Database > Veritabanı oluştur. Rules sekmesine `firestore.rules` içeriğini yapıştır, Yayınla.
4. Proje ayarları > Web uygulaması ekle (</>). Çıkan değerleri `www/js/firebase-config.js` içine yapıştır.

**B) GitHub**
1. github.com > New repository (adı: kalistenik, Private olabilir).
2. "uploading an existing file" ile bu klasörün **içindekileri** sürükle bırak (`.github` klasörü dahil, gizli klasör görünmezse zip'i bilgisayarda açıp seç).
3. Yükleme bitince **Actions** sekmesi > "Android APK derle" otomatik çalışır (5-10 dk).
4. Bitince çalıştırmaya tıkla, en alttaki **Artifacts** bölümünden `kalistenik-apk` dosyasını indir, içinden `app-debug.apk` çıkar. Telefona atıp kur ("bilinmeyen kaynaklardan yüklemeye izin ver" gerekir).
5. Her değişiklikte (firebase-config.js düzenlemek dahil) APK kendiliğinden yeniden derlenir.
Not: Paket adını (`com.senin.kalistenik`) `capacitor.config.json` içinde ilk derlemeden önce kendine göre değiştir.
Bu APK "debug" sürümüdür. Google Play için imzalı AAB gerekir (aşağıda).

**C) İstersen web sürümü (HTTPS PWA)**
```
npm install -g firebase-tools
firebase login
# .firebaserc içindeki YOUR_PROJECT_ID'yi kendi proje kimliğinle değiştir
npm run deploy:firebase
```
Uygulama https://PROJEKIMLIGI.web.app adresinde yayınlanır, telefondan "Ana ekrana ekle" ile kurulur. Kurallar da aynı komutla yüklenir.

## Bilgisayarında kurmak istersen
Mac/Linux: `bash setup.sh`  |  Windows (PowerShell): `.\setup.ps1`
Bu betik bağımlılıkları kurar, Android projesini oluşturur, ikonları üretir ve dosyaları senkronlar. Sonra `npm run android` ile Android Studio açılır.
Git ile yüklemek için:
```
git init
git add .
git commit -m "ilk sürüm"
git branch -M main
git remote add origin https://github.com/KULLANICI/kalistenik.git
git push -u origin main
```

## Klasör yapısı
```
kalistenik-app/
├── README.md                  bu rehber
├── package.json               komutlar ve bağımlılıklar
├── capacitor.config.json      Android uygulama adı, paket adı (appId)
├── firestore.rules            Firebase veritabanı güvenlik kuralları
├── firebase.json, .firebaserc, firestore.indexes.json   Firebase komut satırı ayarları
├── setup.sh, setup.ps1        bilgisayarda tek komutla kurulum
├── .gitignore
├── .github/workflows/build-apk.yml   GitHub'da otomatik APK derleme
├── assets/                    Android ikon ve açılış ekranı kaynakları
│   ├── icon-only.png          1024x1024 ikon
│   ├── icon-foreground.png    adaptif ikon ön katman (şeffaf)
│   ├── icon-background.png    adaptif ikon arka plan
│   ├── splash.png             2732x2732 açılış ekranı
│   └── splash-dark.png
└── www/                       uygulamanın kendisi (web klasörü)
    ├── index.html             ana sayfa (meta etiketleri, manifest bağlantısı)
    ├── manifest.json          PWA bilgileri: ad, ikonlar, renkler
    ├── service-worker.js      internetsiz çalışma ve önbellek
    ├── css/style.css          tüm stiller
    ├── js/
    │   ├── app.js             uygulama mantığı (antrenman, plan, gelişim, sosyal)
    │   ├── firebase.js        Firebase giriş ve veritabanı bağlantısı
    │   ├── firebase-config.js Firebase ayarların (BURAYI DOLDUR)
    │   └── pwa.js             service worker kaydı
    └── icons/                 PWA ve tarayıcı ikonları (192, 512, maskable, apple, favicon, svg)
```

## 1) Bilgisayarda dene (PWA)
```
npm install
npm run serve
```
Chrome'da açılan adresi aç.
- F12 > **Application** > Manifest: ad ve ikonlar görünmeli. Service Workers: "activated" yazmalı.
- Network sekmesinde **Offline**'ı işaretleyip sayfayı yenile: uygulama açılmalı, antrenman bölümleri çalışmalı.
- Telefonda Chrome ile (HTTPS bir adrese yüklersen) menüden "Ana ekrana ekle / Uygulamayı yükle" ile PWA olarak da kurulabilir.

## 2) Firebase (giriş, arkadaş, sohbet için)
1. console.firebase.google.com: yeni proje aç.
2. Authentication > Sign-in method: **E-posta/Şifre** ve **Google**'ı etkinleştir.
3. Firestore Database oluştur, Rules sekmesine `firestore.rules` içeriğini yapıştırıp yayınla.
4. Proje ayarları > Web uygulaması ekle, çıkan değerleri `www/js/firebase-config.js` içine yapıştır.
Firebase ayarını yapmazsan uygulama yine açılır, antrenman bölümleri çalışır. Sadece Sosyal'de "Firebase ayarı yapılmamış" der.

## 3) Android APK / AAB
Gerekenler: Node.js ve Android Studio.
```
npm install
npm run add:android      # android/ klasörünü oluşturur (bir kez)
npm run assets           # ikon ve açılış ekranlarını tüm boyutlarda üretir
npm run sync             # www/ dosyalarını Android projesine kopyalar
npm run android          # Android Studio'yu açar, Run ile telefonda dene
```
- `capacitor.config.json` içindeki `appId` sana özel olmalı (örn. `com.adinsoyadin.kalistenik`), sonradan değiştirmesi zordur.
- Uygulama adını değiştirmek için: `capacitor.config.json` (appName), `www/manifest.json` (name, short_name) ve `www/index.html` (title).
- `www/` içinde bir şeyi değiştirince `npm run sync` çalıştır. Web (PWA) sürümü yayınlıyorsan ayrıca `service-worker.js` içindeki `VERSION` değerini artır.
- Android uygulamasında dosyalar cihaza gömülür, service worker kaydedilmez ve uygulama internetsiz açılır.

### Google ile giriş (APK)
Telefonda Google penceresi (popup) çalışmaz, `@capacitor-firebase/authentication` eklentisi kullanılır (kod hazır). Firebase'de Android uygulaması ekle (paket adı = appId), SHA-1 ve SHA-256 anahtarlarını gir, `google-services.json` dosyasını `android/app/` içine koy, `npm run sync`. E-posta/şifre girişi bu adımlar olmadan çalışır.

## 4) Google Play
- Play Console geliştirici hesabı (tek seferlik 25 dolar).
- Android Studio > Build > Generate Signed Bundle (AAB). İmza anahtarını (keystore) kaybetme.
- Gizlilik politikası ve Veri güvenliği formu zorunlu (e-posta ve ad topluyorsun). KVKK yükümlülüklerin var.
- Play, hesap açan uygulamalarda hesabı silme yolu ister (şimdilik Firebase konsolundan elle silinir).

## Internetsiz neler çalışır?
Çalışır: antrenman planı, set takibi, kas haritası, gelişim, rekorlar, kronometre, ısınma/soğuma, su takibi (veriler telefonda tutulur).
İnternet ister: giriş/kayıt, arkadaşlar, sohbet, plan paylaşımı. Yazı tipleri ilk açılışta internetten alınır ve önbelleğe girer, internet hiç yoksa yedek yazı tipi görünür.

## Google Play için imzalı sürüm
Debug APK Play'e yüklenmez. Android Studio > Build > Generate Signed Bundle (AAB) ile imzalı paket üret. Keystore dosyasını ve şifresini güvenli sakla, kaybedersen uygulamayı güncelleyemezsin. İstersen GitHub'da imzalı AAB üreten bir iş akışı da ekleriz.
