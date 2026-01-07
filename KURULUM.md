# CheckNet - Kurulum Talimatları (Türkçe)

## ⚠️ ÖNEMLİ: İlk Adım

Bu hatalar normal! Paketler henüz yüklenmediği için görünüyor. Şu adımları izleyin:

## 📦 1. Bağımlılıkları Yükleyin

Terminal/PowerShell'de proje klasörüne gidin ve şu komutu çalıştırın:

```bash
npm install
```

Bu komut şunları yükleyecek:
- React ve React DOM
- TypeScript
- Vite
- Leaflet (Harita)
- Chart.js (Grafikler)
- Dexie (IndexedDB)
- Diğer tüm bağımlılıklar

**Süre**: 2-5 dakika (internet hızına bağlı)

## 🚀 2. Geliştirme Sunucusunu Başlatın

Bağımlılıklar yüklendikten sonra:

```bash
npm run dev
```

Bu komut:
- Geliştirme sunucusunu başlatır
- Tarayıcıda otomatik olarak `http://localhost:3000` açılır
- Kod değişikliklerinde otomatik yenilenir

## ✅ 3. Kontrol Edin

Tarayıcıda şunları görmelisiniz:
- ✅ Ana sayfa yüklenir
- ✅ Navbar görünür
- ✅ Hata mesajları kaybolur

## 🔧 Sorun Giderme

### "npm: command not found" hatası
- Node.js yüklü değil
- [Node.js'i buradan yükleyin](https://nodejs.org/) (v18 veya üzeri)

### "npm install" çok yavaş
- Normal, ilk kurulum biraz zaman alır
- Sabırla bekleyin

### Port 3000 kullanımda
- Vite otomatik olarak 3001, 3002 gibi başka port kullanır
- Terminal çıktısına bakın

### TypeScript hataları
- `npm install` tamamlandıktan sonra kaybolmalı
- Hala görünüyorsa IDE'yi yeniden başlatın

## 📝 Sonraki Adımlar

Kurulum tamamlandıktan sonra:
1. ✅ Uygulama çalışıyor olmalı
2. ✅ Tüm sayfalar erişilebilir olmalı
3. ✅ Harita ve grafikler çalışmalı

Detaylı kullanım için `QUICKSTART.md` dosyasına bakın.




