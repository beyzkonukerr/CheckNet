import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { OutageService } from '../services/outageService';
import { SpeedTestService } from '../services/speedTestService';
import { ExportService } from '../services/exportService';
import { useTheme } from '../hooks/useTheme';
import { useToastContext } from '../contexts/ToastContext';
import { db } from '../db/database';
import { SEO } from '../components/layout/SEO';
import './SettingsPage.css';

export function SettingsPage() {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const toast = useToastContext();
  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };
  const [dataStats, setDataStats] = useState({
    reports: 0,
    speedTests: 0,
    totalSize: 0,
  });
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<string | null>(null);

  useEffect(() => {
    loadDataStats();
  }, []);

  const loadDataStats = async () => {
    try {
      const [reports, tests] = await Promise.all([
        OutageService.getAllReports(),
        SpeedTestService.getTestHistory(10000),
      ]);

      // Approximate size calculation (rough estimate)
      const reportsSize = reports.length * 500; // ~500 bytes per report
      const testsSize = tests.length * 300; // ~300 bytes per test
      const totalSize = (reportsSize + testsSize) / 1024; // KB

      setDataStats({
        reports: reports.length,
        speedTests: tests.length,
        totalSize: Math.round(totalSize * 100) / 100,
      });
    } catch (error) {
      console.error('Error loading data stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (type: 'reports' | 'speedTests' | 'all') => {
    setExporting(type);
    try {
      let csvContent = '';
      let filename = '';

      if (type === 'reports' || type === 'all') {
        csvContent = await ExportService.exportOutagesToCSV();
        filename = `checknet-kesinti-raporlari-${new Date().toISOString().split('T')[0]}.csv`;
      } else if (type === 'speedTests') {
        csvContent = await ExportService.exportSpeedTestsToCSV();
        filename = `checknet-hiz-testleri-${new Date().toISOString().split('T')[0]}.csv`;
      }

      // Download CSV
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Veriler başarıyla dışa aktarıldı.');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Dışa aktarma sırasında bir hata oluştu.');
    } finally {
      setExporting(null);
    }
  };

  const handleClearData = async (type: 'reports' | 'speedTests' | 'all') => {
    if (!confirm('Bu işlem geri alınamaz. Emin misiniz?')) {
      return;
    }

    try {
      if (type === 'reports' || type === 'all') {
        const reports = await OutageService.getAllReports();
        for (const report of reports) {
          if (report.id) {
            await db.outages.delete(report.id);
          }
        }
      }

      if (type === 'speedTests' || type === 'all') {
        const tests = await SpeedTestService.getTestHistory(10000);
        for (const test of tests) {
          if (test.id) {
            await db.speedTests.delete(test.id);
          }
        }
      }

      await loadDataStats();
      toast.success('Veriler başarıyla silindi.');
    } catch (error) {
      console.error('Clear data error:', error);
      toast.error('Veri silme sırasında bir hata oluştu.');
    }
  };

  return (
    <>
      <SEO 
        title="Ayarlar"
        description="Uygulama ayarlarınızı yönetin. Tema, veri dışa aktarma ve gizlilik ayarları."
      />
      <div className="page-container">
        <div className="container">
          <div className="settings-header">
            <h1 className="section-title">Ayarlar</h1>
          <p className="settings-description">
            Uygulama ayarlarınızı yönetin ve verilerinizi kontrol edin.
          </p>
        </div>

        <div className="settings-sections">
          {/* Theme Settings */}
          <section className="settings-section">
            <h2 className="settings-section-title">Görünüm</h2>
            <div className="settings-item">
              <div className="settings-item-content">
                <label className="settings-label">Tema</label>
                <p className="settings-description-text">Açık veya koyu tema seçin</p>
              </div>
              <button
                className="btn btn-secondary"
                onClick={toggleTheme}
                type="button"
              >
                {theme === 'dark' ? '☀️ Açık Tema' : '🌙 Koyu Tema'}
              </button>
            </div>
          </section>

          {/* Notification Settings */}
          <section className="settings-section">
            <h2 className="settings-section-title">Bildirimler</h2>
            <div className="settings-item">
              <div className="settings-item-content">
                <label className="settings-label">Bildirim Tercihleri</label>
                <p className="settings-description-text">Favori ISS bildirimlerini yönetin</p>
              </div>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  navigate('/');
                  // Wait for navigation, then scroll to notification preferences
                  setTimeout(() => {
                    const element = document.getElementById('notification-preferences');
                    if (element) {
                      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  }, 300);
                }}
                type="button"
              >
                Bildirim Ayarlarına Git
              </button>
            </div>
          </section>

          {/* Data Management */}
          <section className="settings-section">
            <h2 className="settings-section-title">Veri Yönetimi</h2>
            
            {loading ? (
              <div className="settings-loading">Yükleniyor...</div>
            ) : (
              <>
                <div className="data-stats">
                  <div className="data-stat-item">
                    <span className="data-stat-label">Kesinti Raporları</span>
                    <span className="data-stat-value">{dataStats.reports}</span>
                  </div>
                  <div className="data-stat-item">
                    <span className="data-stat-label">Hız Testleri</span>
                    <span className="data-stat-value">{dataStats.speedTests}</span>
                  </div>
                  <div className="data-stat-item">
                    <span className="data-stat-label">Toplam Boyut</span>
                    <span className="data-stat-value">{dataStats.totalSize} KB</span>
                  </div>
                </div>

                <div className="settings-item">
                  <div className="settings-item-content">
                    <label className="settings-label">Verileri Dışa Aktar</label>
                    <p className="settings-description-text">Verilerinizi CSV formatında indirin</p>
                  </div>
                  <div className="settings-actions">
                    <button
                      className="btn btn-secondary"
                      onClick={() => handleExport('reports')}
                      disabled={exporting !== null || dataStats.reports === 0}
                      type="button"
                    >
                      {exporting === 'reports' ? 'Dışa Aktarılıyor...' : '📊 Raporları Dışa Aktar'}
                    </button>
                    <button
                      className="btn btn-secondary"
                      onClick={() => handleExport('speedTests')}
                      disabled={exporting !== null || dataStats.speedTests === 0}
                      type="button"
                    >
                      {exporting === 'speedTests' ? 'Dışa Aktarılıyor...' : '⚡ Testleri Dışa Aktar'}
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={() => handleExport('all')}
                      disabled={exporting !== null}
                      type="button"
                    >
                      {exporting === 'all' ? 'Dışa Aktarılıyor...' : '📦 Tümünü Dışa Aktar'}
                    </button>
                  </div>
                </div>

                <div className="settings-item settings-item-danger">
                  <div className="settings-item-content">
                    <label className="settings-label">Verileri Temizle</label>
                    <p className="settings-description-text">Tüm verilerinizi kalıcı olarak silin</p>
                  </div>
                  <div className="settings-actions">
                    <button
                      className="btn btn-danger"
                      onClick={() => handleClearData('reports')}
                      disabled={dataStats.reports === 0}
                      type="button"
                    >
                      🗑️ Raporları Sil
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleClearData('speedTests')}
                      disabled={dataStats.speedTests === 0}
                      type="button"
                    >
                      🗑️ Testleri Sil
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleClearData('all')}
                      type="button"
                    >
                      🗑️ Tümünü Sil
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>

          {/* About */}
          <section className="settings-section">
            <h2 className="settings-section-title">Hakkında</h2>
            <div className="settings-item">
              <div className="settings-item-content">
                <label className="settings-label">CheckNet</label>
                <p className="settings-description-text">
                  Versiyon 1.0.0<br />
                  İnternet Kesinti Analiz Platformu
                </p>
              </div>
              <a href="/about" className="btn btn-secondary">
                Daha Fazla Bilgi
              </a>
            </div>
          </section>
        </div>
      </div>
      </div>
    </>
  );
}
