# CheckNet Özelleştirme Rehberi

Bu dosya, CheckNet uygulamasının nasıl özelleştirileceğini açıklar.

## 📋 Hızlı Başlangıç

### 1. Renk Paletini Değiştirme

`src/config/appConfig.ts` dosyasındaki `APP_COLORS` objesini düzenleyin:

```typescript
export const APP_COLORS = {
  primary: '#06b6d4',        // Ana rengi değiştir
  primaryDark: '#0891b2',    // Koyu tonu değiştir
  success: '#10b981',        // Başarı rengi
  // ... diğer renkler
};
```

**Değişikliklerin etkili olması için:**
- `src/App.css` içindeki CSS değişkenlerini güncelleyin
- Veya doğrudan bileşen CSS dosyalarını düzenleyin

### 2. Uygulama Bilgilerini Değiştirme

`src/config/appConfig.ts` dosyasındaki `APP_INFO` objesini düzenleyin:

```typescript
export const APP_INFO = {
  name: 'CheckNet',           // Uygulama adı
  tagline: 'İnternet Kesinti Analiz Platformu',
  description: '...',
  version: '1.0.0',
};
```

**Kullanım yerleri:**
- `src/components/layout/Navbar.tsx` - Logo ve başlık
- `src/components/layout/Footer.tsx` - Footer bilgileri
- `src/components/layout/SEO.tsx` - Meta etiketleri

### 3. ISS Listesini Değiştirme

`src/data/provinces.ts` dosyasını düzenleyin:

```typescript
export const isps = [
  'Türk Telekom',
  'Superonline',
  'Vodafone',
  // Yeni ISS ekleyin veya çıkarın
];
```

### 4. Sayfa Özelliklerini Değiştirme

`src/config/appConfig.ts` dosyasındaki `PAGE_CONFIG` objesini düzenleyin:

```typescript
export const PAGE_CONFIG = {
  navbar: {
    showBrandTagline: false,  // true yaparak tagline göster
    showQuickLinks: false,    // true yaparak hızlı linkler göster
  },
  homepage: {
    showFeaturesSection: false, // true yaparak features section göster
  },
};
```

**Not:** Bu ayarları bileşenlerde kullanmak için `appConfig.ts`'yi import edin.

### 5. Hız Testi Ayarlarını Değiştirme

`src/config/appConfig.ts` dosyasındaki `SPEED_TEST_CONFIG` objesini düzenleyin:

```typescript
export const SPEED_TEST_CONFIG = {
  minTestDuration: 10000,      // Test süresini değiştir (ms)
  minTestSize: 25 * 1024 * 1024, // Test boyutunu değiştir
  // ...
};
```

**Uygulama:** `src/services/speedTestService.ts` dosyasında bu config'i kullanın.

### 6. Tema Renklerini Değiştirme

#### Light Mode Renkleri
- `src/App.css` - `:root` içindeki CSS değişkenleri
- `src/pages/HomePage.css` - Light mode stilleri
- Her bileşenin `.css` dosyasında `[data-theme='light']` blokları

#### Dark Mode Renkleri
- `src/styles/dark-engineering-theme.css` - Dark tema renkleri
- `src/App.css` - `[data-theme='dark']` blokları
- Her bileşenin `.css` dosyasında `[data-theme='dark']` blokları

### 7. Bildirim Ayarlarını Değiştirme

`src/config/appConfig.ts` dosyasındaki `NOTIFICATION_CONFIG` objesini düzenleyin:

```typescript
export const NOTIFICATION_CONFIG = {
  checkInterval: 30 * 60 * 1000,  // Kontrol aralığı
  rateLimitMinutes: 5,            // Rate limit
};
```

### 8. Logo ve İkon Değiştirme

Logo dosyaları:
- `public/icon.svg` - Ana logo
- `public/favicon.png` - Favicon
- `public/apple-touch-icon.png` - iOS ikonu
- `public/pwa-192x192.png` - PWA ikonu (küçük)
- `public/pwa-512x512.png` - PWA ikonu (büyük)

**Yeni logo eklemek:**
1. Logo dosyasını `public/` klasörüne ekleyin
2. `src/components/layout/Navbar.tsx` içindeki logo path'ini güncelleyin
3. `public/manifest.webmanifest` dosyasını güncelleyin

### 9. Metinleri ve Dilleri Değiştirme

#### Manuel Değişiklik
Her bileşenin `.tsx` dosyasındaki string'leri değiştirin:

```tsx
// Örnek: src/pages/HomePage.tsx
<h1>Yeni Başlık</h1>
<p>Yeni açıklama metni</p>
```

#### Çoklu Dil Desteği
`src/i18n/config.ts` dosyasını kullanarak çoklu dil desteği ekleyin.

### 10. Yeni Sayfa Ekleme

1. `src/pages/` klasörüne yeni dosya ekleyin:
   ```tsx
   // YeniSayfa.tsx
   import './YeniSayfa.css';
   
   export function YeniSayfa() {
     return <div className="page-container">...</div>;
   }
   ```

2. `src/App.tsx` içine route ekleyin:
   ```tsx
   <Route path="/yeni-sayfa" element={<YeniSayfa />} />
   ```

3. Navbar'a link ekleyin:
   ```tsx
   // src/components/layout/Navbar.tsx
   { name: 'Yeni Sayfa', path: '/yeni-sayfa' }
   ```

### 11. Yeni Bileşen Ekleme

`src/components/` klasörü altına yeni klasör oluşturun:

```
src/components/
└── yeni-bilesen/
    ├── YeniBilesen.tsx
    └── YeniBilesen.css
```

### 12. Yeni Servis Ekleme

`src/services/` klasörüne yeni dosya ekleyin:

```typescript
// yeniService.ts
export class YeniService {
  static async yeniFonksiyon() {
    // İş mantığı
  }
}
```

## 🎨 Stil Özelleştirme

### CSS Değişkenleri (Global)

`src/App.css` dosyasındaki `:root` içinde:

```css
:root {
  --primary: #06b6d4;
  --primary-dark: #0891b2;
  --accent: #ec4899;
  /* ... */
}
```

### Bileşen Stilleri

Her bileşenin kendi `.css` dosyası var. Örnekler:
- `src/components/layout/Navbar.css` - Navbar stilleri
- `src/pages/HomePage.css` - Ana sayfa stilleri
- `src/components/chat/ChatBot.css` - Chatbot stilleri

### Tema Geçişleri

Dark/Light mode stilleri için:
```css
[data-theme='dark'] .element {
  /* Dark mode stilleri */
}

[data-theme='light'] .element {
  /* Light mode stilleri */
}
```

## ⚙️ Yapılandırma Dosyaları

### Vite Ayarları
- `vite.config.ts` - Build ve dev server ayarları

### TypeScript Ayarları
- `tsconfig.json` - TypeScript derleyici ayarları

### Paket Ayarları
- `package.json` - Bağımlılıklar ve scriptler

## 📝 Önemli Notlar

1. **CSS Değişiklikleri:** Her değişiklikten sonra sayfayı yenileyin
2. **TypeScript:** Type hatalarını kontrol edin (`npm run type-check`)
3. **Build:** Değişiklikleri test etmek için (`npm run build`)
4. **Git:** Önemli değişikliklerden önce commit yapın

## 🔍 Değişiklik Yapılacak Yerler (Öncelik Sırasına Göre)

### Yüksek Öncelik
1. `src/config/appConfig.ts` - Tüm özelleştirmeler burada
2. `src/components/layout/Navbar.tsx/css` - Üst menü
3. `src/components/layout/Footer.tsx/css` - Alt bilgi
4. `src/pages/HomePage.tsx/css` - Ana sayfa

### Orta Öncelik
5. `src/styles/dark-engineering-theme.css` - Dark tema
6. `src/App.css` - Global stiller
7. `src/data/provinces.ts` - ISS ve il verileri

### Düşük Öncelik
8. Servis dosyaları - İş mantığı
9. Utility dosyaları - Yardımcı fonksiyonlar
10. Test dosyaları - Test senaryoları

## 💡 İpuçları

- **Renk değiştirirken:** Hem light hem dark mode'u güncelleyin
- **Metin değiştirirken:** Tüm sayfalarda tutarlı olun
- **Yeni özellik eklerken:** Mevcut yapıyı takip edin
- **Hata ayıklama:** Browser console'u kontrol edin

## 📞 Yardım

Sorun yaşarsanız:
1. Browser console'u kontrol edin
2. `npm run build` çıktısını kontrol edin
3. TypeScript hatalarını kontrol edin (`npm run type-check`)
