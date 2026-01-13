/**
 * Notification Service - Push Notification ve Bildirim Sistemi
 */

export class NotificationService {
  private static permission: NotificationPermission = 'default';

  /**
   * Request notification permission
   */
  static async requestPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return 'denied';
    }

    if (Notification.permission === 'default') {
      this.permission = await Notification.requestPermission();
    } else {
      this.permission = Notification.permission;
    }

    return this.permission;
  }

  /**
   * Check if notifications are supported
   */
  static isSupported(): boolean {
    return 'Notification' in window;
  }

  /**
   * Check if permission is granted
   */
  static hasPermission(): boolean {
    return this.isSupported() && Notification.permission === 'granted';
  }

  /**
   * Save notification to history
   */
  private static saveToHistory(title: string, body: string, type: 'outage' | 'resolved' | 'crisis' | 'network' = 'outage'): void {
    try {
      const historyItem = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title,
        body,
        timestamp: Date.now(),
        read: false,
        type,
      };

      const stored = localStorage.getItem('notificationHistory');
      const history: typeof historyItem[] = stored ? JSON.parse(stored) : [];
      history.unshift(historyItem);
      
      // Keep only last 100 notifications
      const trimmed = history.slice(0, 100);
      localStorage.setItem('notificationHistory', JSON.stringify(trimmed));
    } catch (error) {
      console.warn('Failed to save notification to history:', error);
    }
  }

  /**
   * Show a notification
   */
  static async showNotification(
    title: string,
    options?: NotificationOptions & { type?: 'outage' | 'resolved' | 'crisis' | 'network' }
  ): Promise<Notification | null> {
    if (!this.isSupported()) {
      console.warn('Notifications not supported');
      return null;
    }

    if (!this.hasPermission()) {
      const permission = await this.requestPermission();
      if (permission !== 'granted') {
        console.warn('Notification permission denied');
        return null;
      }
    }

    try {
      const notification = new Notification(title, {
        icon: '/icon-192x192.png',
        badge: '/icon-192x192.png',
        ...options,
      });

      // Save to history
      this.saveToHistory(title, options?.body || '', options?.type || 'outage');

      // Auto-close after 5 seconds
      setTimeout(() => {
        notification.close();
      }, 5000);

      return notification;
    } catch (error) {
      console.error('Error showing notification:', error);
      return null;
    }
  }

  /**
   * Show speed test completion notification
   */
  static async notifySpeedTestComplete(result: {
    downloadSpeed: number;
    uploadSpeed: number;
    ping: number;
  }): Promise<void> {
    await this.showNotification('Hız Testi Tamamlandı! 🎉', {
      body: `İndirme: ${result.downloadSpeed.toFixed(2)} Mbps | Yükleme: ${result.uploadSpeed.toFixed(2)} Mbps | Ping: ${result.ping} ms`,
      tag: 'speed-test-complete',
      requireInteraction: false,
      type: 'outage',
    });
  }

  /**
   * Show badge unlock notification
   */
  static async notifyBadgeUnlocked(badgeName: string, badgeIcon: string): Promise<void> {
    await this.showNotification('Yeni Rozet Kazandınız! 🏆', {
      body: `${badgeIcon} ${badgeName}`,
      tag: 'badge-unlocked',
      requireInteraction: true,
    });
  }

  /**
   * Show outage report notification
   */
  static async notifyOutageReported(province: string, district: string): Promise<void> {
    await this.showNotification('Kesinti Bildirimi Alındı 📝', {
      body: `${province} - ${district} bölgesinde kesinti bildirildi`,
      tag: 'outage-reported',
      requireInteraction: false,
    });
  }

  /**
   * Show network status change notification
   */
  static async notifyNetworkStatusChange(isOnline: boolean): Promise<void> {
    if (isOnline) {
      await this.showNotification('İnternet Bağlantısı Restore Edildi ✅', {
        body: 'Verileriniz senkronize ediliyor...',
        tag: 'network-online',
        requireInteraction: false,
        type: 'network',
      });
    } else {
      await this.showNotification('İnternet Bağlantısı Kesildi ⚠️', {
        body: 'Uygulama offline modda çalışmaya devam edecek',
        tag: 'network-offline',
        requireInteraction: false,
        type: 'network',
      });
    }
  }

  /**
   * Show favorite service issue notification
   * @deprecated Use showNotification directly with better formatting
   */
  static async notifyFavoriteServiceIssue(
    favoriteISPs: string,
    details: string
  ): Promise<void> {
    await this.showNotification('Favori ISS\'lerinizde Kesinti Tespit Edildi ⚠️', {
      body: `${favoriteISPs} - ${details}`,
      tag: 'favorite-service-issue',
      requireInteraction: true,
      icon: '/icon-192x192.png',
      type: 'outage',
    });
  }

  /**
   * Register for push notifications (requires backend)
   */
  static async registerForPushNotifications(): Promise<PushSubscription | null> {
    if (!('serviceWorker' in navigator)) {
      console.warn('Service Worker not supported');
      return null;
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      
      if (!('pushManager' in registration)) {
        console.warn('Push Manager not supported');
        return null;
      }

      // Request notification permission first
      const permission = await this.requestPermission();
      if (permission !== 'granted') {
        console.warn('Notification permission not granted');
        return null;
      }

      // Subscribe to push notifications
      // In a real app, you would send the subscription to your backend
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: null, // In real app, use VAPID public key
      });

      console.log('Push subscription:', subscription);
      return subscription;
    } catch (error) {
      console.error('Error registering for push notifications:', error);
      return null;
    }
  }
}

