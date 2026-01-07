# CheckNet - Kurulum ve Kullanım Kılavuzu

## Kurulum

1. Bağımlılıkları yükleyin:
```bash
npm install
```

2. Geliştirme sunucusunu başlatın:
```bash
npm run dev
```

3. Production build için:
```bash
npm run build
npm run preview
```

## Özellikler

### ✅ Tamamlanan Özellikler

- ✅ React + TypeScript + Vite kurulumu
- ✅ PWA (Service Worker) yapılandırması
- ✅ IndexedDB ile offline veri saklama
- ✅ Otomatik IP algılama (API + cache)
- ✅ Rate limiting (1 saat/IP)
- ✅ Kesinti bildirimi formu
- ✅ İnteraktif harita (Leaflet)
- ✅ Dashboard/İstatistik sayfası (Chart.js)
- ✅ ISS karşılaştırma sayfası
- ✅ Hız testi sayfası
- ✅ Responsive tasarım
- ✅ Background sync mantığı

## Proje Yapısı

```
CheckNet/
├── src/
│   ├── components/         # React bileşenleri
│   │   ├── layout/        # Navbar, Footer, Floating Button
│   │   └── report/        # Report Modal
│   ├── pages/             # Sayfa bileşenleri
│   │   ├── HomePage.tsx
│   │   ├── OutageMapPage.tsx
│   │   ├── HistoryPage.tsx
│   │   ├── SpeedTestPage.tsx
│   │   └── ISPComparisonPage.tsx
│   ├── services/          # İş mantığı servisleri
│   │   ├── ipService.ts
│   │   ├── rateLimitService.ts
│   │   └── outageService.ts
│   ├── db/                # IndexedDB yapılandırması
│   │   └── database.ts
│   ├── types/             # TypeScript tipleri
│   │   └── index.ts
│   ├── data/              # Statik veriler
│   │   └── provinces.ts
│   ├── hooks/             # Custom React hooks
│   │   └── useReportModal.ts
│   ├── utils/             # Yardımcı fonksiyonlar
│   │   └── registerSW.ts
│   ├── App.tsx            # Ana uygulama bileşeni
│   ├── App.css            # Global stiller
│   └── main.tsx           # Giriş noktası
├── public/                # Statik dosyalar
│   ├── manifest.webmanifest
│   └── vite.svg
├── package.json
├── vite.config.ts
├── tsconfig.json
└── README.md
```

## API Entegrasyonu

Şu anda uygulama tamamen offline çalışıyor. Gerçek bir backend API'ye entegre etmek için:

1. `src/services/outageService.ts` dosyasındaki `syncReports()` metodunu güncelleyin
2. Backend API endpoint'inizi ekleyin
3. IP algılama için alternatif bir servis kullanabilirsiniz (şu anda ipify.org kullanılıyor)

## PWA İkonları

PWA ikonlarını oluşturmak için:
- 192x192 px ve 512x512 px boyutlarında PNG dosyaları oluşturun
- `public/pwa-192x192.png` ve `public/pwa-512x512.png` olarak kaydedin

## Lisans

MIT





