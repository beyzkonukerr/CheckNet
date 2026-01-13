import { useEffect, useState } from 'react';
import { AnnouncementService } from '../services/announcementService';
import { ISPAnnouncement, ISP } from '../types';
import { SEO } from '../components/layout/SEO';
import { useToastContext } from '../contexts/ToastContext';
import './AnnouncementsPage.css';

export function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<ISPAnnouncement[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedISP, setSelectedISP] = useState<ISP | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'resolved'>('all');
  const [lastUpdateTime, setLastUpdateTime] = useState<Date | null>(null);
  const [refreshStatus, setRefreshStatus] = useState<'idle' | 'syncing' | 'success' | 'error'>('idle');
  const [refreshMessage, setRefreshMessage] = useState<string>('');

  useEffect(() => {
    loadAnnouncements();

    // Otomatik periyodik güncelleme (her 5 dakikada bir)
    const autoRefreshInterval = setInterval(() => {
      if (navigator.onLine && document.visibilityState === 'visible') {
        AnnouncementService.syncAnnouncements()
          .then(() => {
            loadAnnouncements();
          })
          .catch((error) => {
            console.error('Auto-refresh failed:', error);
          });
      }
    }, 5 * 60 * 1000); // 5 dakika

    // Sayfa görünür olduğunda güncelle (arka planda kaldıysa)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && navigator.onLine) {
        // Son güncellemeden 2 dakikadan fazla geçtiyse güncelle
        const timeSinceLastUpdate = lastUpdateTime 
          ? Date.now() - lastUpdateTime.getTime() 
          : Infinity;
        
        if (timeSinceLastUpdate > 2 * 60 * 1000) {
          AnnouncementService.syncAnnouncements()
            .then(() => {
              loadAnnouncements();
            })
            .catch((error) => {
              console.error('Visibility refresh failed:', error);
            });
        }
      }
    };

    // Sayfa odağa geldiğinde güncelle
    const handleFocus = () => {
      if (navigator.onLine) {
        const timeSinceLastUpdate = lastUpdateTime 
          ? Date.now() - lastUpdateTime.getTime() 
          : Infinity;
        
        if (timeSinceLastUpdate > 2 * 60 * 1000) {
          AnnouncementService.syncAnnouncements()
            .then(() => {
              loadAnnouncements();
            })
            .catch((error) => {
              console.error('Focus refresh failed:', error);
            });
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(autoRefreshInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const loadAnnouncements = async () => {
    try {
      setLoading(true);
      const data = await AnnouncementService.getAllAnnouncements();
      setAnnouncements(data);
      setLastUpdateTime(new Date());
    } catch (error) {
      console.error('Error loading announcements:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    if (!navigator.onLine) {
      setRefreshStatus('error');
      setRefreshMessage('İnternet bağlantısı yok. Lütfen bağlantınızı kontrol edin.');
      toast.error('İnternet bağlantısı yok. Lütfen bağlantınızı kontrol edin.');
      setTimeout(() => {
        setRefreshStatus('idle');
        setRefreshMessage('');
      }, 3000);
      return;
    }

    try {
      setRefreshing(true);
      setRefreshStatus('syncing');
      setRefreshMessage('Duyurular kontrol ediliyor...');

      // Timeout ekle (10 saniye)
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Zaman aşımı: Güncelleme çok uzun sürdü')), 10000);
      });

      // Sync işlemini timeout ile birlikte çalıştır
      await Promise.race([
        AnnouncementService.syncAnnouncements(),
        timeoutPromise
      ]) as Promise<void>;

      setRefreshMessage('Yeni duyurular yükleniyor...');
      
      await loadAnnouncements();

      setRefreshStatus('success');
      setRefreshMessage('Duyurular başarıyla güncellendi!');
      toast.success('Duyurular başarıyla güncellendi!');
      
      setTimeout(() => {
        setRefreshStatus('idle');
        setRefreshMessage('');
      }, 2000);
    } catch (error) {
      console.error('Error refreshing announcements:', error);
      
      const errorMessage = error instanceof Error && error.message.includes('Zaman aşımı')
        ? 'Güncelleme zaman aşımına uğradı. Lütfen tekrar deneyin.'
        : 'Güncelleme sırasında bir hata oluştu. İnternet bağlantınızı kontrol edin.';
      
      setRefreshStatus('error');
      setRefreshMessage(errorMessage);
      toast.error(errorMessage);
      
      setTimeout(() => {
        setRefreshStatus('idle');
        setRefreshMessage('');
      }, 4000);
    } finally {
      setRefreshing(false);
    }
  };

  const filteredAnnouncements = announcements.filter((announcement) => {
    const matchesISP = selectedISP === 'all' || announcement.isp === selectedISP;
    const matchesStatus = filterStatus === 'all' || announcement.status === filterStatus;
    return matchesISP && matchesStatus;
  });

  const formatDate = (timestamp: number): string => {
    return new Date(timestamp).toLocaleString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (startTime?: number, endTime?: number): string => {
    if (!startTime) return 'Belirtilmemiş';
    if (endTime) {
      const duration = endTime - startTime;
      const hours = Math.floor(duration / (1000 * 60 * 60));
      const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));
      return `${hours}s ${minutes}dk`;
    }
    if (startTime) {
      const now = Date.now();
      const duration = now - startTime;
      const hours = Math.floor(duration / (1000 * 60 * 60));
      const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));
      return `~${hours}s ${minutes}dk (devam ediyor)`;
    }
    return 'Belirtilmemiş';
  };

  const getSeverityColor = (severity: ISPAnnouncement['severity']): string => {
    switch (severity) {
      case 'critical':
        return '#ef4444';
      case 'high':
        return '#f59e0b';
      case 'medium':
        return '#3b82f6';
      case 'low':
        return '#10b981';
      default:
        return '#6b7280';
    }
  };

  const getSeverityLabel = (severity: ISPAnnouncement['severity']): string => {
    switch (severity) {
      case 'critical':
        return 'Kritik';
      case 'high':
        return 'Yüksek';
      case 'medium':
        return 'Orta';
      case 'low':
        return 'Düşük';
      default:
        return 'Bilinmiyor';
    }
  };

  const getStatusLabel = (status: ISPAnnouncement['status']): string => {
    switch (status) {
      case 'active':
        return 'Aktif';
      case 'resolved':
        return 'Çözüldü';
      case 'cancelled':
        return 'İptal Edildi';
      default:
        return 'Bilinmiyor';
    }
  };

  const getISPStyle = (isp: ISP) => {
    const styles: Record<ISP, { color: string; icon: string; gradient: string; accent: string; rgb: string }> = {
      'Türk Telekom': {
        color: '#e30613',
        icon: '📡',
        gradient: 'linear-gradient(135deg, #e30613 0%, #b8050f 100%)',
        accent: '#ff1a2e',
        rgb: '227, 6, 19'
      },
      'Vodafone': {
        color: '#e60000',
        icon: '🔴',
        gradient: 'linear-gradient(135deg, #e60000 0%, #cc0000 100%)',
        accent: '#ff3333',
        rgb: '230, 0, 0'
      },
      'Superonline': {
        color: '#00a859',
        icon: '💚',
        gradient: 'linear-gradient(135deg, #00a859 0%, #008547 100%)',
        accent: '#00d673',
        rgb: '0, 168, 89'
      },
      'Turkcell Superbox': {
        color: '#f39200',
        icon: '📶',
        gradient: 'linear-gradient(135deg, #f39200 0%, #d17a00 100%)',
        accent: '#ffa500',
        rgb: '243, 146, 0'
      },
      'D-Smart': {
        color: '#0066cc',
        icon: '📺',
        gradient: 'linear-gradient(135deg, #0066cc 0%, #0052a3 100%)',
        accent: '#0080ff',
        rgb: '0, 102, 204'
      },
      'Uydunet': {
        color: '#8b5cf6',
        icon: '🛰️',
        gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
        accent: '#a78bfa',
        rgb: '139, 92, 246'
      },
      'Millenicom': {
        color: '#06b6d4',
        icon: '🌐',
        gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
        accent: '#22d3ee',
        rgb: '6, 182, 212'
      },
      'Diğer': {
        color: '#6b7280',
        icon: '🔌',
        gradient: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
        accent: '#9ca3af',
        rgb: '107, 114, 128'
      }
    };
    return styles[isp] || styles['Diğer'];
  };

  const getCardVariant = (index: number, severity: string): 'default' | 'compact' | 'expanded' => {
    if (severity === 'critical' || severity === 'high') {
      return 'expanded';
    }
    if (index % 3 === 0) {
      return 'compact';
    }
    return 'default';
  };

  const isps: ISP[] = ['Türk Telekom', 'Vodafone', 'Superonline', 'Turkcell Superbox', 'D-Smart', 'Uydunet', 'Millenicom'];

  if (loading) {
    return (
      <div className="page-container announcements-page">
        <div className="container">
          <div className="announcements-loading">
            <div className="announcements-loading-container">
              <div className="announcements-loading-icon-wrapper">
                <div className="announcements-loading-icon">🤖</div>
              </div>
              <div className="announcements-loading-progress">
                <div className="announcements-loading-progress-bar"></div>
              </div>
              <div className="announcements-loading-content">
                <p className="announcements-loading-text">
                  Duyurular yükleniyor<span className="announcements-loading-dots">...</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <SEO 
        title="Duyurular"
        description="ISS'lerden gelen arıza duyuruları, bakım bildirimleri ve servis güncellemeleri. Gerçek zamanlı duyuru takibi."
      />
      <div className="page-container announcements-page">
        <div className="container">
          <div className="announcements-header">
          <div className="announcements-header-left">
            <h1 className="page-title">Duyurular</h1>
            <p className="page-subtitle">
              ISS'lerin resmi arıza duyuruları ve bildirimleri
            </p>
          </div>
          <div className="refresh-section">
            <button
              className={`btn-refresh ${refreshStatus === 'syncing' ? 'refreshing' : ''} ${refreshStatus === 'success' ? 'success' : ''} ${refreshStatus === 'error' ? 'error' : ''}`}
              onClick={handleRefresh}
              disabled={refreshing || !navigator.onLine}
              title="Yenile"
            >
              {refreshStatus === 'syncing' && '⏳'}
              {refreshStatus === 'success' && '✅'}
              {refreshStatus === 'error' && '❌'}
              {refreshStatus === 'idle' && '🔄'}
              {' '}
              {refreshing ? 'Yenileniyor...' : 'Yenile'}
            </button>
            {refreshMessage && (
              <div className={`refresh-message refresh-${refreshStatus}`}>
                {refreshMessage}
              </div>
            )}
          </div>
        </div>

        <div className="announcements-color-info">
          <div className="color-info-icon">ℹ️</div>
          <div className="color-info-content">
            <strong>Renk Açıklaması:</strong> Her duyuru kartı, ISS'nin resmi marka rengiyle gösterilir. 
            Sol kenardaki renkli çizgi ve kart içindeki vurgular, hangi ISS'ye ait olduğunu hızlıca anlamanıza yardımcı olur.
          </div>
        </div>

        {lastUpdateTime && (
          <div className="announcements-auto-update-info">
            <div className="auto-update-icon">🔄</div>
            <div className="auto-update-content">
              <strong>Otomatik Güncelleme Aktif:</strong> Duyurular her 5 dakikada bir otomatik olarak güncellenir.
              {lastUpdateTime && (
                <span className="last-update-time">
                  Son güncelleme: {lastUpdateTime.toLocaleTimeString('tr-TR')}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="announcements-filters">
          <div className="filter-group">
            <label className="filter-label">ISS Filtresi:</label>
            <select
              className="filter-select"
              value={selectedISP}
              onChange={(e) => setSelectedISP(e.target.value as ISP | 'all')}
            >
              <option value="all">Tümü</option>
              {isps.map((isp) => (
                <option key={isp} value={isp}>
                  {isp}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-label">Durum:</label>
            <select
              className="filter-select"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as 'all' | 'active' | 'resolved')}
            >
              <option value="all">Tümü</option>
              <option value="active">Aktif</option>
              <option value="resolved">Çözüldü</option>
            </select>
          </div>
        </div>

        {filteredAnnouncements.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📢</div>
            <h2>Duyuru bulunamadı</h2>
            <p>
              {selectedISP !== 'all' || filterStatus !== 'all'
                ? 'Seçilen filtrelerle eşleşen duyuru bulunamadı.'
                : 'Henüz duyuru yayınlanmamış.'}
            </p>
            {!navigator.onLine && (
              <p className="offline-notice">⚠️ İnternet bağlantısı yok. Çevrimiçi olduğunuzda yenileyin.</p>
            )}
          </div>
        ) : (
          <div className="announcements-list">
            {filteredAnnouncements.map((announcement, index) => {
              const ispStyle = getISPStyle(announcement.isp);
              const variant = getCardVariant(index, announcement.severity);
              
              return (
                <div
                  key={announcement.id}
                  className={`announcement-card announcement-${announcement.status} announcement-isp-${announcement.isp.toLowerCase().replace(/\s+/g, '-')} announcement-variant-${variant}`}
                  style={{
                    '--isp-color': ispStyle.color,
                    '--isp-gradient': ispStyle.gradient,
                    '--isp-accent': ispStyle.accent,
                    '--isp-color-rgb': ispStyle.rgb
                  } as React.CSSProperties}
                >
                  <div className="announcement-card-content">
                    <div className="announcement-top-bar">
                      <div className="announcement-isp-section">
                        <div className="announcement-isp">
                          <span className="announcement-isp-icon">{ispStyle.icon}</span>
                          <span>{announcement.isp}</span>
                        </div>
                        <div className="announcement-badges-row">
                          <div
                            className="announcement-severity"
                            style={{ backgroundColor: getSeverityColor(announcement.severity) }}
                          >
                            {getSeverityLabel(announcement.severity)}
                          </div>
                          <div className={`announcement-status status-${announcement.status}`}>
                            {getStatusLabel(announcement.status)}
                          </div>
                        </div>
                      </div>
                      <div className="announcement-date-section">
                        <div className="announcement-date-label">Yayın Tarihi</div>
                        <div className="announcement-date">{formatDate(announcement.publishedAt)}</div>
                      </div>
                    </div>

                    <h3 className="announcement-title">{announcement.title}</h3>
                    <div className="announcement-content">{announcement.content}</div>

                    {(announcement.startTime || announcement.estimatedEndTime || announcement.actualEndTime) && (
                      <div className="announcement-info-grid">
                        {announcement.startTime && (
                          <div className="announcement-info-item">
                            <div className="announcement-info-label">Başlangıç Zamanı</div>
                            <div className="announcement-info-value">{formatDate(announcement.startTime)}</div>
                          </div>
                        )}
                        {announcement.estimatedEndTime && announcement.status === 'active' && (
                          <div className="announcement-info-item">
                            <div className="announcement-info-label">Tahmini Bitiş</div>
                            <div className="announcement-info-value">{formatDate(announcement.estimatedEndTime)}</div>
                          </div>
                        )}
                        {announcement.actualEndTime && (
                          <div className="announcement-info-item">
                            <div className="announcement-info-label">Bitiş Zamanı</div>
                            <div className="announcement-info-value">{formatDate(announcement.actualEndTime)}</div>
                          </div>
                        )}
                        {announcement.startTime && (
                          <div className="announcement-info-item">
                            <div className="announcement-info-label">Toplam Süre</div>
                            <div className="announcement-info-value">
                              {formatDuration(announcement.startTime, announcement.actualEndTime || announcement.estimatedEndTime)}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {announcement.affectedRegions && announcement.affectedRegions.length > 0 && (
                      <div className="announcement-regions-section">
                        <div className="regions-header">Etkilenen Bölgeler</div>
                        <div className="regions-list">
                          {announcement.affectedRegions.map((region, regionIndex) => (
                            <span key={regionIndex} className="region-tag">
                              {region}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {announcement.sourceUrl && (
                      <a
                        href={announcement.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="announcement-source-link"
                      >
                        🔗 Resmi Kaynak Sayfası
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      </div>
    </>
  );
}
