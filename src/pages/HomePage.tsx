import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { OutageService } from '../services/outageService';
import { OutageStats } from '../types';
import { NotificationPreferences } from '../components/notifications/NotificationPreferences';
import './HomePage.css';

export function HomePage() {
  const [stats, setStats] = useState<OutageStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await OutageService.getStatistics();
      setStats(data);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            Türkiye İnternet Kesinti Analiz Platformu
          </h1>
          <p className="hero-subtitle">
            Bölgesel mi yoksa kişisel bir sorun mu? Gerçek zamanlı verilerle 
            internet kesintilerini analiz edin ve topluluğa katkıda bulunun.
          </p>
          <div className="hero-actions">
            <Link to="/map" className="btn btn-primary btn-lg">
              Haritayı Görüntüle
            </Link>
            <Link to="/history" className="btn btn-secondary btn-lg">
              İstatistikleri İncele
            </Link>
          </div>
        </div>
      </section>

      {stats && (
        <section className="stats-preview">
          <div className="container">
            <h2 className="section-title">Genel Bakış</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">📊</div>
                <div className="stat-value">{stats.total.toLocaleString('tr-TR')}</div>
                <div className="stat-label">Toplam Bildirim</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⏰</div>
                <div className="stat-value">{stats.last24Hours.toLocaleString('tr-TR')}</div>
                <div className="stat-label">Son 24 Saat</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📅</div>
                <div className="stat-value">{stats.last7Days.toLocaleString('tr-TR')}</div>
                <div className="stat-label">Son 7 Gün</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📈</div>
                <div className="stat-value">{stats.last30Days.toLocaleString('tr-TR')}</div>
                <div className="stat-label">Son 30 Gün</div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="features-section">
        <div className="container">
          <h2 className="section-title text-center">Özellikler</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🌐</div>
              <h3 className="feature-title">Offline Çalışma</h3>
              <p className="feature-description">
                İnternet bağlantısı olmasa bile uygulama çalışır ve verilerinizi kaydeder.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📍</div>
              <h3 className="feature-title">Otomatik IP Algılama</h3>
              <p className="feature-description">
                IP adresiniz otomatik olarak algılanır, manuel giriş gerekmez.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🗺️</div>
              <h3 className="feature-title">İnteraktif Harita</h3>
              <p className="feature-description">
                Türkiye haritası üzerinde kesintileri görselleştirin.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3 className="feature-title">Detaylı İstatistikler</h3>
              <p className="feature-description">
                İl, ilçe ve ISS bazlı detaylı analizler ve grafikler.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3 className="feature-title">Gerçek Zamanlı Senkronizasyon</h3>
              <p className="feature-description">
                İnternet bağlantısı geldiğinde veriler otomatik olarak senkronize edilir.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3 className="feature-title">Güvenli Veri Saklama</h3>
              <p className="feature-description">
                Tüm verileriniz tarayıcınızda güvenli bir şekilde saklanır.
              </p>
            </div>
          </div>
        </div>
      </section>

      <NotificationPreferences />
    </div>
  );
}
