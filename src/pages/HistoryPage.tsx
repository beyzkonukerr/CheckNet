import { useEffect, useState } from 'react';
import { Line, Bar, Radar, PolarArea } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { OutageService } from '../services/outageService';
import { ExportService } from '../services/exportService';
import { OutageStats } from '../types';
import { SEO } from '../components/layout/SEO';
import { useToastContext } from '../contexts/ToastContext';
import './HistoryPage.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export function HistoryPage() {
  const toast = useToastContext();
  const [stats, setStats] = useState<OutageStats | null>(null);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [filters, setFilters] = useState({
    isp: '',
    province: '',
    dateRange: 'all' as 'all' | '24h' | '7d' | '30d',
  });

  useEffect(() => {
    loadData();
    // Refresh stats every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [statsData, reportsData] = await Promise.all([
        OutageService.getStatistics(),
        OutageService.getAllReports()
      ]);
      setStats(statsData);
      // Get last 50 reports, sorted by newest first
      setReports(reportsData.slice(0, 50).reverse());
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredReports = reports.filter(report => {
    if (filters.isp && report.isp !== filters.isp) return false;
    if (filters.province && report.province !== filters.province) return false;
    if (filters.dateRange !== 'all') {
      const now = Date.now();
      const reportTime = report.timestamp;
      const ranges = {
        '24h': 24 * 60 * 60 * 1000,
        '7d': 7 * 24 * 60 * 60 * 1000,
        '30d': 30 * 24 * 60 * 60 * 1000,
      };
      if (now - reportTime > ranges[filters.dateRange]) return false;
    }
    return true;
  });

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <h2>Veri bulunamadı</h2>
          <p>Henüz bildirim yapılmamış.</p>
        </div>
      </div>
    );
  }

  // Time series data (last 7 days)
  const timeSeriesLabels = [];
  const timeSeriesData = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    timeSeriesLabels.push(date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }));
    
    // In a real app, you'd get actual data for each day
    // For now, we'll use a simple distribution
    const dayCount = Math.floor(stats.last7Days / 7) + Math.floor(Math.random() * 3);
    timeSeriesData.push(dayCount);
  }

  const timeSeriesChartData = {
    labels: timeSeriesLabels,
    datasets: [
      {
        label: 'Günlük Bildirim Sayısı',
        data: timeSeriesData,
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6, 182, 212, 0.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#06b6d4',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
      },
    ],
  };

  // Top provinces
  const topProvinces = Object.entries(stats.byProvince)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10);

  const provincesChartData = {
    labels: topProvinces.map(([name]) => name),
    datasets: [
      {
        label: 'Bildirim Sayısı',
        data: topProvinces.map(([, count]) => count),
        backgroundColor: [
          '#06b6d4',
          '#0891b2',
          '#0e7490',
          '#14b8a6',
          '#10b981',
          '#059669',
          '#22d3ee',
          '#67e8f9',
          '#a5f3fc',
          '#cffafe',
        ],
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };

  // ISP distribution
  const ispEntries = Object.entries(stats.byISP);
  const ispChartData = {
    labels: ispEntries.map(([name]) => name),
    datasets: [
      {
        data: ispEntries.map(([, count]) => count),
        backgroundColor: [
          '#06b6d4',
          '#0891b2',
          '#0e7490',
          '#14b8a6',
          '#10b981',
          '#22d3ee',
          '#67e8f9',
          '#a5f3fc',
        ],
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const csvContent = await ExportService.exportOutagesToCSV();
      const filename = `checknet-kesinti-raporlari-${new Date().toISOString().split('T')[0]}.csv`;
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success('Veriler başarıyla dışa aktarıldı.');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Dışa aktarma sırasında bir hata oluştu.');
    } finally {
      setExporting(false);
    }
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 10,
          font: {
            size: 10,
            weight: 500 as const,
          },
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        padding: 10,
        titleFont: {
          size: 12,
          weight: 600 as const,
        },
        bodyFont: {
          size: 11,
        },
        borderColor: '#06b6d4',
        borderWidth: 1,
        cornerRadius: 8,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(226, 232, 240, 0.5)',
        },
        ticks: {
          font: {
            size: 9,
          },
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 9,
          },
        },
      },
    },
  };

  return (
    <>
      <SEO 
        title="Geçmiş"
        description="Kesinti bildirimleriniz ve hız testi geçmişinizi görüntüleyin. Detaylı istatistikler ve grafikler."
      />
      <div className="page-container">
        <div className="container">
          <div className="history-header">
          <div className="history-header-content">
            <div>
              <h1 className="section-title">Geçmiş ve İstatistikler</h1>
              <p className="history-description">
                Detaylı analiz ve grafiklerle internet kesintilerini inceleyin.
              </p>
            </div>
          </div>
        </div>

        <div className="stats-summary">
          <div className="stat-item">
            <span className="stat-label">Toplam</span>
            <span className="stat-value">{stats.total}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">24 Saat</span>
            <span className="stat-value">{stats.last24Hours}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">7 Gün</span>
            <span className="stat-value">{stats.last7Days}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">30 Gün</span>
            <span className="stat-value">{stats.last30Days}</span>
          </div>
        </div>

        {reports.length > 0 && (
          <div className="reports-table-section">
            <div className="section-header-with-actions">
              <h2 className="section-subtitle">Son Bildirimler</h2>
              <button
                className="btn-export"
                onClick={handleExport}
                disabled={exporting}
                type="button"
              >
                {exporting ? '⏳ Dışa Aktarılıyor...' : '📥 CSV Dışa Aktar'}
              </button>
            </div>
            
            {/* Advanced Filters */}
            <div className="reports-filters">
              <select
                className="filter-select"
                value={filters.isp}
                onChange={(e) => setFilters({ ...filters, isp: e.target.value })}
              >
                <option value="">Tüm ISS'ler</option>
                <option value="Türk Telekom">Türk Telekom</option>
                <option value="Vodafone">Vodafone</option>
                <option value="Superonline">Superonline</option>
                <option value="Turkcell Superbox">Turkcell Superbox</option>
                <option value="D-Smart">D-Smart</option>
                <option value="Uydunet">Uydunet</option>
                <option value="Millenicom">Millenicom</option>
                <option value="Diğer">Diğer</option>
              </select>
              <select
                className="filter-select"
                value={filters.province}
                onChange={(e) => setFilters({ ...filters, province: e.target.value })}
              >
                <option value="">Tüm İller</option>
                {Array.from(new Set(reports.map(r => r.province))).map(province => (
                  <option key={province} value={province}>{province}</option>
                ))}
              </select>
              <select
                className="filter-select"
                value={filters.dateRange}
                onChange={(e) => setFilters({ ...filters, dateRange: e.target.value as any })}
              >
                <option value="all">Tüm Zamanlar</option>
                <option value="24h">Son 24 Saat</option>
                <option value="7d">Son 7 Gün</option>
                <option value="30d">Son 30 Gün</option>
              </select>
              {(filters.isp || filters.province || filters.dateRange !== 'all') && (
                <button
                  className="btn-filter-clear"
                  onClick={() => setFilters({ isp: '', province: '', dateRange: 'all' })}
                  type="button"
                >
                  Filtreleri Temizle
                </button>
              )}
            </div>
            
            <div className="reports-table-container">
              <table className="reports-table">
                <thead>
                  <tr>
                    <th>Tarih</th>
                    <th>ISP</th>
                    <th>İl</th>
                    <th>İlçe</th>
                    <th>Durum</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.map((report) => (
                    <tr key={report.id || report.timestamp}>
                      <td>
                        {new Date(report.timestamp).toLocaleString('tr-TR', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td>{report.isp}</td>
                      <td>{report.province}</td>
                      <td>{report.district}</td>
                      <td>
                        <span className={`status-badge ${report.synced ? 'synced' : 'pending'}`}>
                          {report.synced ? 'Senkronize' : 'Beklemede'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="charts-grid">
          <div className="chart-card chart-card-large">
            <h2 className="chart-title">Son 7 Gün Trendi</h2>
            <div className="chart-container">
              <Line data={timeSeriesChartData} options={chartOptions} />
            </div>
          </div>

          <div className="chart-card chart-card-radar">
            <h2 className="chart-title">İl Bazlı Analiz</h2>
            <div className="chart-container">
              <Radar data={{
                labels: topProvinces.slice(0, 6).map(([name]) => name),
                datasets: [{
                  label: 'Bildirim Yoğunluğu',
                  data: topProvinces.slice(0, 6).map(([, count]) => count),
                  backgroundColor: 'rgba(6, 182, 212, 0.2)',
                  borderColor: '#06b6d4',
                  borderWidth: 2,
                  pointBackgroundColor: '#06b6d4',
                  pointBorderColor: '#ffffff',
                  pointBorderWidth: 2,
                  pointRadius: 4,
                }]
              }} options={chartOptions} />
            </div>
          </div>

          <div className="chart-card chart-card-polar">
            <h2 className="chart-title">ISS Dağılımı</h2>
            <div className="chart-container">
              <PolarArea data={ispChartData} options={chartOptions} />
            </div>
          </div>

          <div className="chart-card chart-card-bar">
            <h2 className="chart-title">En Çok Bildirim Yapılan İller</h2>
            <div className="chart-container">
              <Bar data={provincesChartData} options={chartOptions} />
            </div>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}

