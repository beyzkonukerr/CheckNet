import { db } from '../db/database';
import { UserNotificationPreferences, ISP } from '../types';
import { NotificationService } from './notificationService';
import { OutageService } from './outageService';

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

      return preferences || null;
    } catch (error) {
      console.error('Error loading preferences:', error);
      return null;
    }
  }

  /**
   * Check for outages matching user preferences and send notifications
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

      // Get recent outages (last 24 hours)
      const now = Date.now();
      const oneDayAgo = now - 24 * 60 * 60 * 1000;

      const allReports = await OutageService.getAllReports();
      const recentReports = allReports.filter(
        report => report.timestamp >= oneDayAgo
      );

      // Filter reports matching user preferences
      const matchingReports = recentReports.filter(report => {
        const matchesISP = preferences.favoriteISPs.includes(report.isp as ISP);
        const matchesServiceType = !report.serviceType || 
          preferences.serviceTypes.includes(report.serviceType);
        return matchesISP && matchesServiceType;
      });

      // Check if we already notified for these reports
      const lastChecked = preferences.lastChecked || 0;
      const newReports = matchingReports.filter(
        report => report.timestamp > lastChecked
      );

      if (newReports.length > 0) {
        // Send notification
        const ispCounts: Record<string, number> = {};
        newReports.forEach(report => {
          ispCounts[report.isp] = (ispCounts[report.isp] || 0) + 1;
        });

        const ispList = Object.entries(ispCounts)
          .map(([isp, count]) => `${isp}: ${count} bildirim`)
          .join(', ');

        await NotificationService.notifyFavoriteServiceIssue(
          preferences.favoriteISPs.join(', '),
          ispList
        );

        // Update last checked time
        await this.savePreferences({
          ...preferences,
          lastChecked: now,
        });
      }
    } catch (error) {
      console.error('Error checking and notifying:', error);
    }
  }

  /**
   * Start periodic checks for outages
   */
  static startPeriodicChecks(intervalMinutes: number = 30): () => void {
    // Immediate check
    this.checkAndNotify();

    // Periodic checks
    const intervalId = setInterval(() => {
      this.checkAndNotify();
    }, intervalMinutes * 60 * 1000);

    // Return cleanup function
    return () => clearInterval(intervalId);
  }
}

