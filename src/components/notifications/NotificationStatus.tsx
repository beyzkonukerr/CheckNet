import { useState, useEffect } from 'react';
import { NotificationService } from '../../services/notificationService';
import { NotificationPreferencesService } from '../../services/notificationPreferencesService';
import './NotificationStatus.css';

export function NotificationStatus() {
  const [hasPermission, setHasPermission] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [preferences, setPreferences] = useState<{ enabled: boolean; favoriteISPs: string[]; serviceTypes: string[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check notification support
    setIsSupported(NotificationService.isSupported());
    setHasPermission(NotificationService.hasPermission());

    // Check online status
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Load preferences
    loadPreferences();

    // Listen for storage changes (when preferences are saved)
    const handleStorageChange = () => {
      loadPreferences();
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Also poll for changes (in case storage event doesn't fire in same tab)
    const intervalId = setInterval(() => {
      loadPreferences();
    }, 2000); // Check every 2 seconds

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(intervalId);
    };
  }, []);

  const loadPreferences = async () => {
    try {
      const prefs = await NotificationPreferencesService.loadPreferences();
      const newPrefs = prefs ? {
        enabled: prefs.enabled === true, // Strict check - only true if explicitly true
        favoriteISPs: Array.isArray(prefs.favoriteISPs) ? prefs.favoriteISPs : [],
        serviceTypes: Array.isArray(prefs.serviceTypes) ? prefs.serviceTypes : [],
      } : {
        enabled: false,
        favoriteISPs: [],
        serviceTypes: [],
      };
      
      // Always update to ensure we have the latest state
      setPreferences(newPrefs);
    } catch (error) {
      console.error('Error loading preferences:', error);
      setPreferences({
        enabled: false,
        favoriteISPs: [],
        serviceTypes: [],
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRequestPermission = async () => {
    const permission = await NotificationService.requestPermission();
    setHasPermission(permission === 'granted');
  };

  // Don't show anything while loading
  if (loading) {
    return null;
  }

  if (!isSupported) {
    return (
      <div className="notification-status notification-status-warning">
        ⚠️ Tarayıcınız bildirimleri desteklemiyor
      </div>
    );
  }

  if (!hasPermission) {
    return (
      <div className="notification-status notification-status-info">
        <div className="notification-status-content">
          <span>🔔 Favori ISS bildirimlerini almak için izin verin</span>
          <button 
            className="btn btn-sm btn-primary"
            onClick={handleRequestPermission}
          >
            İzin Ver
          </button>
        </div>
      </div>
    );
  }

  // Check if notifications are actually enabled and configured
  // Strict check: enabled must be explicitly true, not just truthy
  const isFullyConfigured = preferences !== null &&
                            preferences.enabled === true && 
                            Array.isArray(preferences.favoriteISPs) &&
                            preferences.favoriteISPs.length > 0 && 
                            Array.isArray(preferences.serviceTypes) &&
                            preferences.serviceTypes.length > 0;

  // Debug log (remove in production)
  if (process.env.NODE_ENV === 'development') {
    console.log('NotificationStatus Debug:', {
      preferences,
      isFullyConfigured,
      hasPermission,
      isSupported
    });
  }

  if (!isFullyConfigured) {
    return (
      <div className="notification-status notification-status-info">
        💡 Bildirimleri aktif etmek için ayarlardan favori ISS ve hizmet türlerini seçin
      </div>
    );
  }

  // Only show success banner when everything is properly configured
  return (
    <div className="notification-status notification-status-success">
      <div className="notification-status-content">
        <span className="notification-status-icon">
          {isOnline ? '✅' : '📴'}
        </span>
        <div className="notification-status-text">
          <strong>Bildirimler Aktif</strong>
          <small>
            {isOnline 
              ? 'Backend\'den yeni kesintiler kontrol ediliyor' 
              : 'Offline mod: Cached verilerle bildirim gönderiliyor'}
          </small>
        </div>
      </div>
    </div>
  );
}
