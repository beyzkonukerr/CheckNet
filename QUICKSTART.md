# CheckNet - Hızlı Başlangıç

## 🚀 İlk Kurulum (5 Dakika)

### 1. Bağımlılıkları Yükleyin
```bash
npm install
```

### 2. Geliştirme Sunucusunu Başlatın
```bash
npm run dev
```

Tarayıcınızda otomatik olarak `http://localhost:3000` açılacak.

### 3. PWA İkonları (Opsiyonel)
PWA ikonlarını eklemek için:
- 192x192 px PNG oluşturun → `public/pwa-192x192.png`
- 512x512 px PNG oluşturun → `public/pwa-512x512.png`

## 📱 Kullanım

### Kesinti Bildirimi
1. Sağ alt köşedeki "Kesinti Bildir" butonuna tıklayın
2. ISS, İl ve İlçe seçin
3. IP adresi otomatik algılanır
4. Formu gönderin

**Not**: Aynı IP'den 1 saat içinde sadece 1 bildirim yapabilirsiniz.

### Harita Görüntüleme
1. Navbar'dan "Kesinti Haritası"na tıklayın
2. Türkiye haritası üzerinde bildirilen kesintileri görüntüleyin
3. Markerlar üzerine tıklayarak detayları görün

### İstatistikler
1. "Geçmiş" sayfasına gidin
2. Toplam bildirimler, trendler ve grafikleri inceleyin

### ISS Karşılaştırma
1. "ISS Karşılaştırma" sayfasına gidin
2. ISS'lere göre kesinti dağılımını görüntüleyin

## 🔧 Geliştirme

### Build
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Lint
```bash
npm run lint
```

## 🌐 Offline Çalışma

Uygulama offline-first yaklaşımla çalışır:
- İnternet bağlantısı yokken bildirim yapabilirsiniz
- Veriler IndexedDB'de saklanır
- İnternet bağlantısı geldiğinde otomatik senkronize edilir

## 📝 Notlar

- IP adresi algılama için `api.ipify.org` kullanılıyor
- Harita için OpenStreetMap tile server kullanılıyor
- Tüm veriler şu anda local (IndexedDB) saklanıyor
- Production'da backend API entegrasyonu gerekli

## 🐛 Sorun Giderme

### Service Worker Çalışmıyor
- Tarayıcı konsolunu kontrol edin
- HTTPS veya localhost gerektirir

### IP Adresi Alınamıyor
- İnternet bağlantınızı kontrol edin
- Offline iseniz, cache'lenmiş IP kullanılacaktır

### Harita Görünmüyor
- İnternet bağlantısını kontrol edin
- OpenStreetMap servisinin erişilebilir olduğundan emin olun

## 📚 Daha Fazla Bilgi

- `README.md` - Genel bilgiler
- `SETUP.md` - Detaylı kurulum kılavuzu
- `PRODUCT_IMPROVEMENTS.md` - Gelecek özellikler ve öneriler





