import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { OutageService } from '../services/outageService';
import { OutageStats } from '../types';
import { DiagnosisCard } from '../components/diagnosis/DiagnosisCard';
import { TrustScoreDashboard } from '../components/trust/TrustScoreDashboard';
import { NotificationPreferences } from '../components/notifications/NotificationPreferences';
import { UserProfile } from '../components/gamification/UserProfile';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { SEO } from '../components/layout/SEO';
import './HomePage.css';

export function HomePage() {
  const [stats, setStats] = useState<OutageStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<{
    province?: string;
    district?: string;
    isp?: string;
  }>({});

  useEffect(() => {
    loadStats();
    loadUserLocation();
  }, []);

  const loadUserLocation = async () => {
    try {
      // Try to get location from user's last report
      const allReports = await OutageService.getAllReports();
      if (allReports.length > 0) {
        const lastReport = allReports.sort((a, b) => b.timestamp - a.timestamp)[0];
        setUserLocation({
          province: lastReport.province,
          district: lastReport.district,
          isp: lastReport.isp,
        });
      }
    } catch (error) {
      console.error('Failed to load user location:', error);
    }
  };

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
        <LoadingSpinner message="İstatistikler yükleniyor..." fullPage />
      </div>
    );
  }

  return (
    <>
      <SEO 
        title="Ana Sayfa"
        description="Türkiye genelinde internet kesintilerini analiz eden, kullanıcı bildirimleriyle bölgesel mi kişisel mi olduğunu istatistiksel olarak gösteren profesyonel platform"
      />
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

      {/* EXTREME UPGRADE: Diagnosis Card */}
      <section className="diagnosis-section">
        <div className="container">
          <DiagnosisCard
            province={userLocation.province}
            district={userLocation.district}
            isp={userLocation.isp}
          />
        </div>
      </section>

      {stats && (
        <section className="stats-preview">
          <div className="container">
            <div className="overview-card">
              <div className="overview-header">
                <h2 className="overview-title">Genel Bakış</h2>
                <p className="overview-subtitle">Platform istatistikleri</p>
              </div>
              <div className="overview-stats">
                <div className="overview-stat-item">
                  <span className="overview-stat-label">Toplam Bildirim</span>
                  <span className="overview-stat-value">{stats.total.toLocaleString('tr-TR')}</span>
                </div>
                <div className="overview-divider"></div>
                <div className="overview-stat-item">
                  <span className="overview-stat-label">Son 24 Saat</span>
                  <span className="overview-stat-value">{stats.last24Hours.toLocaleString('tr-TR')}</span>
                </div>
                <div className="overview-divider"></div>
                <div className="overview-stat-item">
                  <span className="overview-stat-label">Son 7 Gün</span>
                  <span className="overview-stat-value">{stats.last7Days.toLocaleString('tr-TR')}</span>
                </div>
                <div className="overview-divider"></div>
                <div className="overview-stat-item">
                  <span className="overview-stat-label">Son 30 Gün</span>
                  <span className="overview-stat-value">{stats.last30Days.toLocaleString('tr-TR')}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* EXTREME UPGRADE: Trust Score Dashboard */}
      <section className="trust-section">
        <div className="container">
          <TrustScoreDashboard province={userLocation.province} />
        </div>
      </section>

      {/* User Profile */}
      <section className="profile-section">
        <div className="container">
          <UserProfile />
        </div>
      </section>

      <div id="notification-preferences">
        <NotificationPreferences />
      </div>
      </div>
    </>
  );
}
