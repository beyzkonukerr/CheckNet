/**
 * Background Sync Service
 * Handles syncing outage data when connection is restored
 * and checking for favorite ISP outages
 */

import { NotificationPreferencesService } from './notificationPreferencesService';
import { OutageService } from './outageService';
import { logger } from '../utils/logger';

export class BackgroundSyncService {
  private static syncTag = 'checknet-sync';
  private static isRegistered = false;

  /**
   * Register background sync for checking outages
   * Works even when app is closed
   */
  static async registerBackgroundSync(): Promise<void> {
    if (!('serviceWorker' in navigator)) {
      console.warn('Service Worker not supported, background sync unavailable');
      return;
    }

    try {
      const registration = await navigator.serviceWorker.ready;

      // Check if background sync is supported
      if (!('sync' in registration)) {
        console.warn('Background Sync API not supported');
        return;
      }

      // Register periodic background sync (if supported)
      if ('periodicSync' in registration) {
        try {
          const permission = await (navigator as any).permissions.query({
            name: 'periodic-background-sync' as PermissionName,
          });

          if (permission.state === 'granted') {
            await (registration as any).periodicSync.register(this.syncTag, {
              minInterval: 30 * 60 * 1000, // 30 minutes minimum
            });
            this.isRegistered = true;
            logger.info('Periodic background sync registered');
          }
        } catch (error) {
          console.warn('Periodic background sync not available:', error);
        }
      }

      // Listen for one-shot background sync events (when connection restored)
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'SYNC_OUTAGES') {
          this.handleBackgroundSync();
        }
      });
    } catch (error) {
      logger.error('Failed to register background sync', error as Error);
    }
  }

  /**
   * Trigger background sync manually
   */
  static async triggerSync(): Promise<void> {
    if (!('serviceWorker' in navigator)) {
      return;
    }

    try {
      const registration = await navigator.serviceWorker.ready;

      if ('sync' in registration) {
        await (registration as any).sync.register(this.syncTag);
        logger.info('Background sync triggered');
      }
    } catch (error) {
      logger.error('Failed to trigger background sync', error as Error);
    }
  }

  /**
   * Handle background sync event
   * This is called by service worker when connection is restored
   */
  private static async handleBackgroundSync(): Promise<void> {
    try {
      logger.info('Background sync: Checking for new outages');

      // Sync unsynced reports to server
      await OutageService.syncReports();

      // Check for favorite ISP outages and send notifications
      await NotificationPreferencesService.checkAndNotify();

      logger.info('Background sync completed successfully');
    } catch (error) {
      logger.error('Background sync failed', error as Error);
      throw error; // Re-throw to retry
    }
  }

  /**
   * Unregister background sync
   */
  static async unregister(): Promise<void> {
    if (!this.isRegistered || !('serviceWorker' in navigator)) {
      return;
    }

    try {
      const registration = await navigator.serviceWorker.ready;

      if ('periodicSync' in registration) {
        await (registration as any).periodicSync.unregister(this.syncTag);
        this.isRegistered = false;
        logger.info('Background sync unregistered');
      }
    } catch (error) {
      logger.error('Failed to unregister background sync', error as Error);
    }
  }
}

// Service Worker event handler (to be added to service worker)
export const backgroundSyncHandler = `
self.addEventListener('sync', (event) => {
  if (event.tag === 'checknet-sync') {
    event.waitUntil(
      (async () => {
        try {
          // Sync reports
          const response = await fetch('/api/reports/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
          });
          
          // Check for favorite outages
          self.clients.matchAll().then(clients => {
            clients.forEach(client => {
              client.postMessage({ type: 'SYNC_OUTAGES' });
            });
          });
        } catch (error) {
          console.error('Background sync failed:', error);
          throw error; // Retry
        }
      })()
    );
  }
});
`;
