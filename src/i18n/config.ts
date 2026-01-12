import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const enableI18n = import.meta.env.VITE_ENABLE_I18N === 'true';

// Translation resources
const resources = {
  tr: {
    translation: {
      // Navigation
      nav: {
        speedTest: 'Hız Testi',
        outageMap: 'Kesinti Haritası',
        ispComparison: 'ISS Karşılaştırma',
        history: 'Geçmiş',
      },
      // Common
      common: {
        loading: 'Yükleniyor...',
        error: 'Hata',
        success: 'Başarılı',
        save: 'Kaydet',
        cancel: 'İptal',
        delete: 'Sil',
        edit: 'Düzenle',
        close: 'Kapat',
        search: 'Ara',
        filter: 'Filtrele',
      },
      // Home Page
      home: {
        title: 'İnternet Kesinti Analiz Platformu',
        subtitle: 'Türkiye genelinde internet kesintilerini analiz eden profesyonel platform',
        getStarted: 'Başlayın',
        learnMore: 'Daha Fazla Bilgi',
      },
      // Speed Test
      speedTest: {
        title: 'İnternet Hız Testi',
        startTest: 'Testi Başlat',
        stopTest: 'Durdur',
        downloadSpeed: 'İndirme Hızı',
        uploadSpeed: 'Yükleme Hızı',
        ping: 'Gecikme',
        jitter: 'Jitter',
        packetLoss: 'Paket Kaybı',
      },
      // Outage Map
      outageMap: {
        title: 'Kesinti Haritası',
        noOutages: 'Kesinti bulunmamaktadır',
        totalOutages: 'Toplam Kesinti',
      },
      // ISP Comparison
      ispComparison: {
        title: 'ISS Karşılaştırma',
        compare: 'Karşılaştır',
        performance: 'Performans',
        reliability: 'Güvenilirlik',
      },
    },
  },
  en: {
    translation: {
      nav: {
        speedTest: 'Speed Test',
        outageMap: 'Outage Map',
        ispComparison: 'ISP Comparison',
        history: 'History',
      },
      common: {
        loading: 'Loading...',
        error: 'Error',
        success: 'Success',
        save: 'Save',
        cancel: 'Cancel',
        delete: 'Delete',
        edit: 'Edit',
        close: 'Close',
        search: 'Search',
        filter: 'Filter',
      },
      home: {
        title: 'Internet Outage Analysis Platform',
        subtitle: 'Professional platform analyzing internet outages across Turkey',
        getStarted: 'Get Started',
        learnMore: 'Learn More',
      },
      speedTest: {
        title: 'Internet Speed Test',
        startTest: 'Start Test',
        stopTest: 'Stop',
        downloadSpeed: 'Download Speed',
        uploadSpeed: 'Upload Speed',
        ping: 'Latency',
        jitter: 'Jitter',
        packetLoss: 'Packet Loss',
      },
      outageMap: {
        title: 'Outage Map',
        noOutages: 'No outages found',
        totalOutages: 'Total Outages',
      },
      ispComparison: {
        title: 'ISP Comparison',
        compare: 'Compare',
        performance: 'Performance',
        reliability: 'Reliability',
      },
    },
  },
};

// Initialize i18n only if enabled
if (enableI18n) {
  i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources,
      fallbackLng: 'tr',
      debug: import.meta.env.DEV,
      interpolation: {
        escapeValue: false, // React already escapes
      },
      detection: {
        order: ['localStorage', 'navigator'],
        caches: ['localStorage'],
      },
    });
} else {
  // Mock i18n for when disabled
  i18n
    .use(initReactI18next)
    .init({
      resources: { tr: { translation: {} } },
      lng: 'tr',
      fallbackLng: 'tr',
      interpolation: {
        escapeValue: false,
      },
    });
}

export default i18n;

