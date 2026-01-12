/**
 * Uygulama Konfigürasyon Dosyası
 * Bu dosyadan tüm özelleştirmeleri yapabilirsiniz
 */

// ==================== RENK PALETİ ====================
export const APP_COLORS = {
  // Ana Renkler
  primary: '#06b6d4',           // Ana turkuaz rengi
  primaryDark: '#0891b2',       // Koyu turkuaz
  primaryLight: '#22d3ee',      // Açık turkuaz
  
  // İkincil Renkler
  secondary: '#7c3aed',         // Mor
  accent: '#ec4899',            // Pembe
  
  // Durum Renkleri
  success: '#10b981',           // Yeşil
  warning: '#f59e0b',           // Sarı
  danger: '#ef4444',            // Kırmızı
  info: '#3b82f6',              // Mavi
  
  // Arka Plan Renkleri (Light Mode)
  bgLight: '#ffffff',
  bgLightSecondary: '#f8fafc',
  bgLightTertiary: '#f1f5f9',
  
  // Arka Plan Renkleri (Dark Mode)
  bgDark: '#0f172a',
  bgDarkSecondary: '#1e293b',
  bgDarkTertiary: '#334155',
  
  // Metin Renkleri (Light Mode)
  textLight: '#0f172a',
  textLightSecondary: '#475569',
  textLightMuted: '#64748b',
  
  // Metin Renkleri (Dark Mode)
  textDark: '#f1f5f9',
  textDarkSecondary: '#cbd5e1',
  textDarkMuted: '#94a3b8',
};

// ==================== UYGULAMA BİLGİLERİ ====================
export const APP_INFO = {
  name: 'CheckNet',
  tagline: 'İnternet Kesinti Analiz Platformu',
  description: 'Türkiye genelinde internet kesintilerini analiz eden, kullanıcı bildirimleriyle bölgesel mi kişisel mi olduğunu istatistiksel olarak gösteren profesyonel bir web uygulaması.',
  version: '1.0.0',
};

// ==================== SAYFA YAPILANDIRMASI ====================
export const PAGE_CONFIG = {
  // Navbar
  navbar: {
    showBrandTagline: false,
    showQuickLinks: false,
    showStatusText: false,
  },
  
  // Footer
  footer: {
    showStats: false,
    showDescription: true,
  },
  
  // HomePage
  homepage: {
    showFeaturesSection: false,  // Footer'da zaten var
    heroBackgroundGradient: true,
  },
  
  // SpeedTest
  speedTest: {
    minTestDuration: 10000,      // Minimum test süresi (ms)
    minTestSize: 25 * 1024 * 1024, // Minimum test boyutu (bytes)
    testTimeout: 90000,          // Test timeout (ms)
  },
};

// ==================== HIZ TESTİ AYARLARI ====================
export const SPEED_TEST_CONFIG = {
  // Test parametreleri
  minTestDuration: 10000,        // 10 saniye
  minTestSize: 25 * 1024 * 1024, // 25 MB
  uploadTestSize: 25 * 1024 * 1024, // 25 MB
  
  // Hız hesaplama
  measurementInterval: 1000,     // 1 saniye
  ignoreInitialBurst: 3000,      // İlk 3 saniye göz ardı
  
  // Endpoints
  downloadUrls: [
    'https://speed.cloudflare.com/__down?bytes=10000000',
    'https://speed.cloudflare.com/__down?bytes=20000000',
  ],
  
  uploadEndpoints: [
    'https://httpbin.org/post',
    'https://httpbin.org/anything',
  ],
};

// ==================== BİLDİRİM AYARLARI ====================
export const NOTIFICATION_CONFIG = {
  checkInterval: 30 * 60 * 1000, // 30 dakika (ms)
  rateLimitMinutes: 5,           // Rate limit (dakika)
  maxNotificationsPerDay: 50,    // Günlük maksimum bildirim
};

// ==================== HIZ TESTİ SKORLARI ====================
export const SPEED_SCORES = {
  excellent: { min: 50, color: '#10b981' },
  good: { min: 25, color: '#22c55e' },
  moderate: { min: 10, color: '#eab308' },
  slow: { min: 5, color: '#f59e0b' },
  verySlow: { min: 1, color: '#f97316' },
  critical: { min: 0, color: '#ef4444' },
};

// ==================== TEMA AYARLARI ====================
export const THEME_CONFIG = {
  defaultTheme: 'dark',          // 'light' | 'dark'
  allowSystemTheme: true,        // Sistem temasını kullan
  transitionDuration: '0.3s',    // Tema geçiş süresi
};

// ==================== GÜVEN SKORU AYARLARI ====================
export const TRUST_SCORE_CONFIG = {
  weights: {
    reliability: 0.4,            // Güvenilirlik ağırlığı
    speed: 0.3,                  // Hız ağırlığı
    stability: 0.3,              // Kararlılık ağırlığı
  },
  timeDecay: {
    recent7Days: 1.0,            // Son 7 gün
    days8to14: 0.7,              // 8-14 gün
    days15to30: 0.5,             // 15-30 gün
    days30Plus: 0.2,             // 30+ gün
  },
};

// ==================== ANALİTİK AYARLARI ====================
export const ANALYTICS_CONFIG = {
  enabled: true,
  trackPageViews: true,
  trackEvents: true,
  trackErrors: true,
};

// ==================== DEPOLAMA AYARLARI ====================
export const STORAGE_CONFIG = {
  dbName: 'CheckNetDB',
  dbVersion: 1,
  maxHistoryItems: 1000,         // Maksimum geçmiş kayıt sayısı
  cacheTTL: 5 * 60 * 1000,       // Cache TTL (5 dakika)
};

// ==================== API AYARLARI ====================
export const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 30000,                // 30 saniye
  retryAttempts: 3,              // Retry denemesi
  retryDelay: 1000,              // Retry gecikmesi (ms)
};

// ==================== CHATBOT AYARLARI ====================
export const CHATBOT_CONFIG = {
  enabled: true,
  defaultPosition: 'bottom-right',
  initialMessage: 'Merhaba! CheckNet platformunda size nasıl yardımcı olabilirim?',
  quickActions: [
    'Kesinti nasıl bildirilir?',
    'Hız testi nasıl yapılır?',
    'Haritada kesintileri nasıl görürüm?',
    'Favori ISS bildirimleri nasıl ayarlanır?',
  ],
};

// ==================== GAMİFİKASYON AYARLARI ====================
export const GAMIFICATION_CONFIG = {
  enabled: true,
  pointsPerReport: 10,           // Bildirim başına puan
  pointsPerSpeedTest: 5,         // Hız testi başına puan
  badgeThresholds: {
    bronze: 50,
    silver: 150,
    gold: 300,
    platinum: 500,
  },
};

// ==================== KESİNTİ TESPİT AYARLARI ====================
export const OUTAGE_DETECTION_CONFIG = {
  crisisThreshold: 10,           // Kriz eşiği (bildirim sayısı)
  spikeWindowMinutes: 30,        // Spike penceresi (dakika)
  minConfidence: 0.6,            // Minimum güven skoru
  regionalThreshold: 5,          // Bölgesel eşik
};

// ==================== IP SERVİS AYARLARI ====================
export const IP_SERVICE_CONFIG = {
  endpoints: [
    'https://ipapi.co/json/',
    'https://api.ipify.org?format=json',
  ],
  timeout: 5000,
  cacheTTL: 60 * 60 * 1000,      // 1 saat
};

// ==================== HARİTA AYARLARI ====================
export const MAP_CONFIG = {
  defaultCenter: [39.9334, 32.8597], // Ankara koordinatları
  defaultZoom: 6,
  tileLayer: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  maxZoom: 18,
  minZoom: 5,
};

// ==================== DİL AYARLARI ====================
export const I18N_CONFIG = {
  defaultLanguage: 'tr',
  fallbackLanguage: 'tr',
  supportedLanguages: ['tr', 'en'],
};
