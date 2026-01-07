import { useState, useEffect } from 'react';
import { ServiceType, ISP } from '../../types';
import { NotificationPreferencesService } from '../../services/notificationPreferencesService';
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

export function NotificationPreferences() {
  const [enabled, setEnabled] = useState(false);
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [favoriteISPs, setFavoriteISPs] = useState<ISP[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const preferences = await NotificationPreferencesService.loadPreferences();
      if (preferences) {
        setEnabled(preferences.enabled);
        setServiceTypes(preferences.serviceTypes);
        setFavoriteISPs(preferences.favoriteISPs);
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (serviceTypes.length === 0 || favoriteISPs.length === 0) {
      setSaveMessage({
        type: 'error',
        text: 'Lütfen en az bir hizmet türü ve bir ISS seçin.',
      });
      setTimeout(() => setSaveMessage(null), 3000);
      return;
    }

    setSaving(true);
    setSaveMessage(null);

    try {
      await NotificationPreferencesService.savePreferences({
        enabled,
        serviceTypes,
        favoriteISPs,
      });

      setSaveMessage({
        type: 'success',
        text: 'Bildirim tercihleriniz kaydedildi!',
      });

      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error) {
      console.error('Error saving preferences:', error);
      setSaveMessage({
        type: 'error',
        text: 'Tercihler kaydedilirken bir hata oluştu. Lütfen tekrar deneyin.',
      });
      setTimeout(() => setSaveMessage(null), 3000);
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

  if (loading) {
    return (
      <div className="notification-preferences-loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <section className="notification-preferences">
      <div className="container">
        <div className="notification-preferences-header">
          <h2 className="section-title">
            Favori hizmetlerin sorun yaşadığında seni bilgilendiririz
          </h2>
          <p className="section-subtitle">
            İstediğiniz ISS ve hizmet türlerini seçin, ilgili kesintilerden anında haberdar olun.
          </p>
        </div>

        <div className="notification-preferences-content">
          <div className="preference-section">
            <label className="preference-toggle">
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
              />
              <span className="toggle-label">Bildirimleri Etkinleştir</span>
            </label>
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

          <button
            className="btn btn-primary preference-save-btn"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Kaydediliyor...' : 'Kaydet'}
          </button>
        </div>
      </div>
    </section>
  );
}

