import { db } from '../db/database';
import { UserNotificationPreferences, ISP, OutageReport } from '../types';
import { NotificationService } from './notificationService';
import { OutageService } from './outageService';
import { apiClient } from './apiClient';
import { logger } from '../utils/logger';

const STORAGE_KEY = 'user_notification_preferences';

export class NotificationPreferencesService {
  /**
   * Save user preferences to IndexedDB (with localStorage fallback)
   */
  static async savePreferences(
    preferences: Omit<UserNotificationPreferences, 'id'>
  ): Promise<void> {
    try {
      const prefToSave: UserNotificationPreferences = {
        ...preferences,
        id: 'default',
      };

      await db.userPreferences.put(prefToSave);

      // Fallback to localStorage
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(prefToSave));
      } catch (e) {
        console.warn('localStorage save failed:', e);
      }
    } catch (error) {
      console.error('Error saving preferences:', error);
      throw error;
    }
  }

  /**
   * Load user preferences from IndexedDB (with localStorage fallback)
   */
  static async loadPreferences(): Promise<UserNotificationPreferences | null> {
    try {
      // Try IndexedDB first
      let preferences = await db.userPreferences.get('default');

      // Fallback to localStorage
      if (!preferences) {
        try {
          const stored = localStorage.getItem(STORAGE_KEY);
          if (stored) {
            preferences = JSON.parse(stored);
            // Migrate to IndexedDB
            if (preferences) {
              await db.userPreferences.put(preferences);
            }
          }
        } catch (e) {
          console.warn('localStorage load failed:', e);
        }
      }

      // Ensure serviceTypes and favoriteISPs are always arrays
      // CRITICAL: Force enabled to ALWAYS be false on load - user must explicitly enable it
      if (preferences) {
        // FORCE enabled to false - user must manually check the checkbox
        const normalized = {
          ...preferences,
          serviceTypes: Array.isArray(preferences.serviceTypes) ? preferences.serviceTypes : [],
          favoriteISPs: Array.isArray(preferences.favoriteISPs) ? preferences.favoriteISPs : [],
          enabled: false, // ALWAYS false on load - user must explicitly enable
        };
        
        // If enabled was true, force it to false and save immediately
        // This ensures the database is corrected for future loads
        if (preferences.enabled === true) {
          // Save the corrected version to ensure it's false in database
          try {
            await this.savePreferences(normalized);
          } catch (error) {
            console.warn('Failed to save normalized preferences:', error);
          }
        }
        
        return normalized;
      }

      // Return null if no preferences exist (will default to false in component)
      return null;
    } catch (error) {
      console.error('Error loading preferences:', error);
      return null;
    }
  }

  /**
   * Fetch recent outages from backend (when online)
   * This syncs remote data to local IndexedDB for offline access
   * Strategy: Online olduğunda backend'den çek, offline'da cached veriyi kullan
   */
  private static async fetchRecentOutagesFromBackend(): Promise<void> {
    if (!navigator.onLine) {
      logger.debug('Offline: Using cached data for outage notifications');
      return; // Skip if offline - use cached data instead
    }

    try {
      // Backend'den son 24 saatteki kesintileri çek
      // Bu veriler IndexedDB'ye kaydedilir, böylece offline'da da kullanılabilir
      try {
        const recentOutages = await apiClient.get<OutageReport[]>('/reports/recent', {
          params: { 
            hours: 24,
            limit: 1000 // Son 24 saatteki en fazla 1000 kesinti
          }
        });

        // Backend'den gelen verileri local IndexedDB'ye kaydet (offline erişim için)
        if (recentOutages && Array.isArray(recentOutages)) {
          for (const report of recentOutages) {
            // Sadece yeni/senkronize olmamış raporları ekle
            if (report.id) {
              const existing = await db.outages.get(report.id);
              if (!existing) {
                // Backend'den gelen veriler zaten senkronize olmuş sayılır
                await db.outages.add({
                  ...report,
                  synced: true,
                });
              }
            }
          }
          
          logger.info(`Synced ${recentOutages.length} recent outages from backend`);
        }
      } catch (apiError) {
        // Backend yoksa veya hata varsa, local data ile devam et
        logger.debug('Backend fetch failed, using local data only', {
          error: apiError instanceof Error ? apiError.message : String(apiError)
        });
        // Bu durumda local IndexedDB'deki veriler kullanılacak
      }
    } catch (error) {
      logger.error('Error fetching recent outages from backend:', error as Error);
      // Continue with local data if backend fetch fails
    }
  }

  /**
   * Check for outages matching user preferences and send notifications
   * 
   * ÇALIŞMA PRENSİBİ:
   * 1. Online iken: Backend'den yeni verileri çek → IndexedDB'ye kaydet → Kontrol et
   * 2. Offline iken: IndexedDB'deki cached verileri kullan → Kontrol et
   * 3. İnternet geri geldiğinde: Otomatik sync → Yeni veriler çek → Bildirim gönder
   * 
   * Bu sayede offline iken bile cached verilerle bildirim gönderilebilir.
   * İnternet geri geldiğinde yeni veriler otomatik çekilir ve bildirim gönderilir.
   */
  static async checkAndNotify(): Promise<void> {
    try {
      const preferences = await this.loadPreferences();
      if (!preferences || !preferences.enabled) {
        return;
      }

      if (preferences.serviceTypes.length === 0 || preferences.favoriteISPs.length === 0) {
        return;
      }

      // STRATEGY 1: Online iken backend'den yeni verileri çek ve IndexedDB'ye kaydet
      // Bu veriler offline'da kullanılacak (cache)
      if (navigator.onLine) {
        logger.debug('Online: Fetching recent outages from backend');
        await this.fetchRecentOutagesFromBackend();
      } else {
        logger.debug('Offline: Using cached data from IndexedDB');
      }

      // STRATEGY 2: IndexedDB'den son 24 saatteki kesintileri al
      // Bu hem online hem offline çalışır (offline'da cached veriyi kullanır)
      const now = Date.now();
      const oneDayAgo = now - 24 * 60 * 60 * 1000;

      const allReports = await OutageService.getAllReports();
      const recentReports = allReports.filter(
        report => report.timestamp >= oneDayAgo
      );

      logger.debug(`Found ${recentReports.length} recent reports (${navigator.onLine ? 'online' : 'offline'})`);

      // STRATEGY 3: Kullanıcının favori ISS'leriyle eşleşen kesintileri bul
      const matchingReports = recentReports.filter(report => {
        const matchesISP = preferences.favoriteISPs.includes(report.isp as ISP);
        const matchesServiceType = !report.serviceType || 
          preferences.serviceTypes.includes(report.serviceType);
        return matchesISP && matchesServiceType;
      });

      logger.debug(`Found ${matchingReports.length} matching reports for favorite ISPs`);

      // STRATEGY 4: Son kontrol edildiğinden beri yeni kesintiler var mı?
      const lastChecked = preferences.lastChecked || 0;
      const newReports = matchingReports.filter(
        report => report.timestamp > lastChecked
      );

      if (newReports.length > 0) {
        // BİLDİRİM GÖNDER (Online ve offline iken çalışır)
        // Group by ISP for better notifications
        const ispGroups: Record<string, OutageReport[]> = {};
        newReports.forEach(report => {
          if (!ispGroups[report.isp]) {
            ispGroups[report.isp] = [];
          }
          ispGroups[report.isp].push(report);
        });

        // Send individual notifications for each ISP
        for (const [isp, reports] of Object.entries(ispGroups)) {
          const locations = [...new Set(reports.map(r => `${r.province} - ${r.district}`))];
          const locationText = locations.length <= 2 
            ? locations.join(', ')
            : `${locations[0]} ve ${locations.length - 1} bölge daha`;

          await NotificationService.showNotification(
            `⚠️ ${isp} - Kesinti Bildirildi`,
            {
              body: `${locationText} bölgelerinde ${reports.length} kesinti bildirildi. Detaylar için tıklayın.`,
              tag: `outage-${isp}-${now}`,
              requireInteraction: true,
              icon: '/icon-192x192.png',
              badge: '/icon-192x192.png',
            }
          );

          logger.info(`Sent notification for ${isp}: ${reports.length} outages in ${locations.length} locations`);
        }

        // Son kontrol zamanını güncelle (enabled değerini koru)
        await this.savePreferences({
          ...preferences,
          enabled: preferences.enabled === true, // Ensure enabled stays as is (only true if explicitly true)
          lastChecked: now,
        });
      } else {
        logger.debug('No new outages matching preferences');
      }
    } catch (error) {
      logger.error('Error checking and notifying:', error as Error);
    }
  }

  private static activeIntervalId: NodeJS.Timeout | null = null;
  private static activeOnlineHandler: (() => void) | null = null;

  /**
   * Start periodic checks for outages
   * Works both online and offline:
   * - Online: Fetches from backend + checks local data
   * - Offline: Uses cached local data only
   */
  static startPeriodicChecks(intervalMinutes: number = 30): () => void {
    // Stop existing checks if any
    this.stopPeriodicChecks();

    // Immediate check
    this.checkAndNotify();

    // Periodic checks
    this.activeIntervalId = setInterval(() => {
      this.checkAndNotify();
    }, intervalMinutes * 60 * 1000);

    // Listen for online event to trigger immediate check
    const handleOnline = () => {
      console.log('Connection restored, checking for new outages...');
      // Fetch latest data from backend and check for notifications
      this.checkAndNotify();
    };

    this.activeOnlineHandler = handleOnline;
    window.addEventListener('online', handleOnline);

    logger.info('Periodic notification checks started', { intervalMinutes });

    // Return cleanup function
    return () => {
      this.stopPeriodicChecks();
    };
  }

  /**
   * Stop periodic checks
   */
  static stopPeriodicChecks(): void {
    if (this.activeIntervalId) {
      clearInterval(this.activeIntervalId);
      this.activeIntervalId = null;
    }

    if (this.activeOnlineHandler) {
      window.removeEventListener('online', this.activeOnlineHandler);
      this.activeOnlineHandler = null;
    }

    logger.info('Periodic notification checks stopped');
  }
}

