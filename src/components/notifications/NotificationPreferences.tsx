import { useState, useEffect } from 'react';
import { ServiceType, ISP } from '../../types';
import { NotificationPreferencesService } from '../../services/notificationPreferencesService';
import { NotificationService } from '../../services/notificationService';
import { OutageService } from '../../services/outageService';
import { useToastContext } from '../../contexts/ToastContext';
import './NotificationPreferences.css';

const AVAILABLE_SERVICE_TYPES: { value: ServiceType; label: string }[] = [
  { value: 'mobile', label: '📱 Mobil İnternet' },
  { value: 'wifi', label: '📶 Wi-Fi' },
  { value: 'fixed', label: '🏠 Sabit İnternet' },
];

const AVAILABLE_ISPS: ISP[] = [
  'Türk Telekom',
  'Superonline',
  'Vodafone',
  'D-Smart',
  'Turkcell Superbox',
  'Uydunet',
  'Millenicom',
  'Diğer',
];

interface NotificationExample {
  id: string;
  title: string;
  body: string;
  time: string;
  type: 'outage' | 'resolved' | 'crisis';
}

export function NotificationPreferences() {
  const toast = useToastContext();
  const [enabled, setEnabled] = useState(false);
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [favoriteISPs, setFavoriteISPs] = useState<ISP[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [notificationExamples, setNotificationExamples] = useState<NotificationExample[]>([]);

  useEffect(() => {
    // Ensure enabled starts as false, then load preferences
    setEnabled(false);
    loadPreferences();
    checkPermission();
    loadNotificationExamples();
  }, []);

  const checkPermission = () => {
    setHasPermission(NotificationService.hasPermission());
  };

  const loadNotificationExamples = async () => {
    try {
      // Get recent outages to create realistic examples
      const allReports = await OutageService.getAllReports();
      const recentReports = allReports
        .filter(r => r.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000)
        .slice(0, 3);

      const examples: NotificationExample[] = recentReports.map((report, index) => ({
        id: `example-${index}`,
        title: `${report.isp} - Kesinti Bildirildi`,
        body: `${report.province} - ${report.district} bölgesinde kesinti tespit edildi`,
        time: new Date(report.timestamp).toLocaleString('tr-TR', {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        }),
        type: 'outage' as const,
      }));

      // Add example resolved notification
      if (examples.length > 0) {
        examples.push({
          id: 'example-resolved',
          title: 'Kesinti Çözüldü ✅',
          body: `${examples[0].body.split(' - ')[0]} bölgesindeki kesinti çözüldü`,
          time: '2 saat önce',
          type: 'resolved',
        });
      }

      setNotificationExamples(examples);
    } catch (error) {
      console.error('Error loading notification examples:', error);
    }
  };

  const loadPreferences = async () => {
    try {
      const preferences = await NotificationPreferencesService.loadPreferences();
      // CRITICAL: Always set enabled to false on load - user must manually check the checkbox
      // This ensures checkbox is never pre-selected
      setEnabled(false);
      
      if (preferences) {
        setServiceTypes(Array.isArray(preferences.serviceTypes) ? preferences.serviceTypes : []);
        setFavoriteISPs(Array.isArray(preferences.favoriteISPs) ? preferences.favoriteISPs : []);
      } else {
        setServiceTypes([]);
        setFavoriteISPs([]);
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
      // On error, ensure everything is false/empty
      setEnabled(false);
      setServiceTypes([]);
      setFavoriteISPs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    // Validate inputs
    if (!enabled) {
      const errorMsg = 'Bildirimleri etkinleştirmek için önce "Bildirimleri Etkinleştir" seçeneğini işaretleyin.';
      setSaveMessage({
        type: 'error',
        text: errorMsg,
      });
      toast.error(errorMsg);
      setTimeout(() => setSaveMessage(null), 4000);
      return;
    }

    if (!hasPermission) {
      const errorMsg = 'Bildirim izni verilmedi. Lütfen önce "İzin İste" butonuna tıklayın.';
      setSaveMessage({
        type: 'error',
        text: errorMsg,
      });
      toast.error(errorMsg);
      setTimeout(() => setSaveMessage(null), 4000);
      return;
    }

    if (serviceTypes.length === 0 || favoriteISPs.length === 0) {
      const errorMsg = 'Lütfen en az bir hizmet türü ve bir ISS seçin.';
      setSaveMessage({
        type: 'error',
        text: errorMsg,
      });
      toast.error(errorMsg);
      setTimeout(() => setSaveMessage(null), 4000);
      return;
    }

    setSaving(true);
    setSaveMessage(null);

    try {
      // Save preferences with strict enabled check
      await NotificationPreferencesService.savePreferences({
        enabled: enabled === true, // Ensure boolean
        serviceTypes,
        favoriteISPs,
      });

      // Only start notification system if truly enabled
      if (enabled === true && hasPermission && serviceTypes.length > 0 && favoriteISPs.length > 0) {
        // Stop any existing checks first
        NotificationPreferencesService.stopPeriodicChecks();
        // Start new checks
        NotificationPreferencesService.startPeriodicChecks(30);
        
        // Trigger immediate check to show user it's working
        setTimeout(() => {
          NotificationPreferencesService.checkAndNotify();
        }, 1000);

        const successMsg = `✅ Bildirimler aktif! ${favoriteISPs.length} ISS için kesinti bildirimleri alacaksınız.`;
        setSaveMessage({
          type: 'success',
          text: successMsg,
        });
        toast.success(successMsg);
      } else {
        // Stop checks if not fully configured
        NotificationPreferencesService.stopPeriodicChecks();
        const successMsg = 'Tercihler kaydedildi, ancak bildirimler pasif. Aktifleştirmek için tüm ayarları tamamlayın.';
        setSaveMessage({
          type: 'success',
          text: successMsg,
        });
        toast.info(successMsg);
      }

      // Trigger storage event to notify other components
      window.dispatchEvent(new Event('storage'));

      // Reload preferences to ensure state is in sync
      await loadPreferences();

      setTimeout(() => setSaveMessage(null), 5000);
    } catch (error) {
      console.error('Error saving preferences:', error);
      const errorMsg = 'Tercihler kaydedilirken bir hata oluştu. Lütfen tekrar deneyin.';
      setSaveMessage({
        type: 'error',
        text: errorMsg,
      });
      toast.error(errorMsg);
      setTimeout(() => setSaveMessage(null), 4000);
    } finally {
      setSaving(false);
    }
  };

  const toggleServiceType = (type: ServiceType) => {
    setServiceTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const toggleISP = (isp: ISP) => {
    setFavoriteISPs(prev =>
      prev.includes(isp)
        ? prev.filter(i => i !== isp)
        : [...prev, isp]
    );
  };

  const handleTestNotification = async () => {
    // Check permission first
    if (!hasPermission) {
      const permission = await NotificationService.requestPermission();
      setHasPermission(permission === 'granted');
      if (permission !== 'granted') {
        const errorMsg = 'Bildirim izni verilmedi. Lütfen tarayıcı ayarlarından izin verin.';
        setSaveMessage({
          type: 'error',
          text: errorMsg,
        });
        toast.error(errorMsg);
        setTimeout(() => setSaveMessage(null), 5000);
        return;
      }
    }

    // Check if preferences are configured
    if (favoriteISPs.length === 0 || serviceTypes.length === 0) {
      const errorMsg = 'Test için önce en az bir ISS ve hizmet türü seçin, sonra kaydedin.';
      setSaveMessage({
        type: 'error',
        text: errorMsg,
      });
      toast.error(errorMsg);
      setTimeout(() => setSaveMessage(null), 4000);
      return;
    }

    setTesting(true);
    setSaveMessage(null);

    try {
      const testISP = favoriteISPs[0];
      const testService = serviceTypes[0] === 'mobile' ? 'Mobil İnternet' :
                         serviceTypes[0] === 'wifi' ? 'Wi-Fi' : 'Sabit İnternet';
      
      const notification = await NotificationService.showNotification(
        `🔔 ${testISP} - Kesinti Bildirimi`,
        {
          body: `${testService} hizmetinde kesinti tespit edildi. Bu bir test bildirimidir.`,
          tag: 'test-notification',
          requireInteraction: true,
          icon: '/icon-192x192.png',
        }
      );

      if (notification) {
        const successMsg = '✅ Test bildirimi gönderildi! Bildirimleriniz çalışıyor.';
        setSaveMessage({
          type: 'success',
          text: successMsg,
        });
        toast.success(successMsg);
      } else {
        const errorMsg = 'Bildirim gönderilemedi. Tarayıcı ayarlarını kontrol edin.';
        setSaveMessage({
          type: 'error',
          text: errorMsg,
        });
        toast.error(errorMsg);
      }
    } catch (error) {
      console.error('Error sending test notification:', error);
      const errorMsg = 'Test bildirimi gönderilemedi. Lütfen tekrar deneyin.';
      setSaveMessage({
        type: 'error',
        text: errorMsg,
      });
      toast.error(errorMsg);
    } finally {
      setTesting(false);
      setTimeout(() => setSaveMessage(null), 5000);
    }
  };

  if (loading) {
    return (
      <div className="notification-preferences-loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <section className="notification-preferences">
      <div className="notification-preferences-container">
        <div className="notification-preferences-header">
          <h2 className="section-title">
            🔔 Kesinti Bildirimleri
          </h2>
          <p className="section-subtitle">
            Favori ISS ve hizmet türlerinizde kesinti olduğunda anında bildirim alın
          </p>
        </div>

        {/* Bildirim Örnekleri */}
        {notificationExamples.length > 0 && (
          <div className="notification-examples-section">
            <h3 className="examples-title">📱 Bildirim Örnekleri</h3>
            <p className="examples-description">
              Seçtiğiniz ISS'lerde kesinti olduğunda bu şekilde bildirim alacaksınız:
            </p>
            <div className="notification-examples-list">
              {notificationExamples.map((example) => (
                <div key={example.id} className={`notification-example notification-example-${example.type}`}>
                  <div className="example-icon">
                    {example.type === 'outage' ? '⚠️' : example.type === 'resolved' ? '✅' : '🚨'}
                  </div>
                  <div className="example-content">
                    <div className="example-title">{example.title}</div>
                    <div className="example-body">{example.body}</div>
                    <div className="example-time">{example.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="notification-preferences-content">
          <div className="preference-section">
            <div className="preference-toggle-wrapper">
              <label className="preference-toggle">
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => setEnabled(e.target.checked)}
                />
                <span className="toggle-label">Bildirimleri Etkinleştir</span>
              </label>
              {!hasPermission && (
                <button
                  className="btn-request-permission"
                  onClick={async () => {
                    const permission = await NotificationService.requestPermission();
                    setHasPermission(permission === 'granted');
                    if (permission === 'granted') {
                      const successMsg = 'Bildirim izni verildi!';
                      setSaveMessage({
                        type: 'success',
                        text: successMsg,
                      });
                      toast.success(successMsg);
                      setTimeout(() => setSaveMessage(null), 3000);
                    } else {
                      toast.warning('Bildirim izni reddedildi. Tarayıcı ayarlarından manuel olarak izin verebilirsiniz.');
                    }
                  }}
                >
                  🔔 İzin İste
                </button>
              )}
            </div>
            {!hasPermission && (
              <p className="permission-hint">
                Bildirim almak için tarayıcı izni gereklidir. "İzin İste" butonuna tıklayın.
              </p>
            )}
          </div>

          <div className="preference-section">
            <h3 className="preference-section-title">Hizmet Türleri</h3>
            <div className="preference-options">
              {AVAILABLE_SERVICE_TYPES.map(({ value, label }) => (
                <button
                  key={value}
                  className={`preference-option ${serviceTypes.includes(value) ? 'active' : ''}`}
                  onClick={() => toggleServiceType(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="preference-section">
            <h3 className="preference-section-title">Favori ISS'ler</h3>
            <div className="preference-options">
              {AVAILABLE_ISPS.map((isp) => (
                <button
                  key={isp}
                  className={`preference-option ${favoriteISPs.includes(isp) ? 'active' : ''}`}
                  onClick={() => toggleISP(isp)}
                >
                  {isp}
                </button>
              ))}
            </div>
          </div>

          {saveMessage && (
            <div className={`save-message ${saveMessage.type}`}>
              {saveMessage.text}
            </div>
          )}

          <div className="preference-actions">
            <button
              className="btn btn-secondary preference-test-btn"
              onClick={handleTestNotification}
              disabled={testing || !enabled || !hasPermission}
            >
              {testing ? 'Gönderiliyor...' : '🧪 Test Bildirimi Gönder'}
            </button>
            <button
              className="btn btn-primary preference-save-btn"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'Kaydediliyor...' : '💾 Tercihleri Kaydet'}
            </button>
          </div>

          {/* Only show active status when truly enabled and configured */}
          {enabled === true && hasPermission && favoriteISPs.length > 0 && serviceTypes.length > 0 && (
            <div className="notification-status-info">
              <div className="status-icon">✅</div>
              <div className="status-content">
                <strong>Bildirimler Aktif</strong>
                <p>
                  {favoriteISPs.length} ISS ve {serviceTypes.length} hizmet türü için bildirim alıyorsunuz.
                  Kesinti olduğunda tarayıcı bildirimi alacaksınız.
                </p>
              </div>
            </div>
          )}

          {/* Show inactive status when not fully configured */}
          {(!enabled || !hasPermission || favoriteISPs.length === 0 || serviceTypes.length === 0) && (
            <div className="notification-status-inactive">
              <div className="status-icon">ℹ️</div>
              <div className="status-content">
                <strong>Bildirimler Pasif</strong>
                <p>
                  {!hasPermission && 'Bildirim izni verilmedi. '}
                  {!enabled && 'Bildirimler etkinleştirilmedi. '}
                  {(favoriteISPs.length === 0 || serviceTypes.length === 0) && 'ISS veya hizmet türü seçilmedi. '}
                  Bildirim almak için yukarıdaki ayarları tamamlayın.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}


