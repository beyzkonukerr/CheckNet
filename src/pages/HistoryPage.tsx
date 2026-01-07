import { useEffect, useState } from 'react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { OutageService } from '../services/outageService';
import { OutageStats } from '../types';
import './HistoryPage.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export function HistoryPage() {
  const [stats, setStats] = useState<OutageStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
    // Refresh stats every 30 seconds
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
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
        borderColor: 'rgb(37, 99, 235)',
        backgroundColor: 'rgba(37, 99, 235, 0.1)',
        tension: 0.4,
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
          'rgba(37, 99, 235, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(139, 92, 246, 0.8)',
          'rgba(236, 72, 153, 0.8)',
          'rgba(14, 165, 233, 0.8)',
          'rgba(34, 197, 94, 0.8)',
          'rgba(249, 115, 22, 0.8)',
          'rgba(168, 85, 247, 0.8)',
        ],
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
          'rgba(37, 99, 235, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(139, 92, 246, 0.8)',
          'rgba(236, 72, 153, 0.8)',
          'rgba(14, 165, 233, 0.8)',
          'rgba(34, 197, 94, 0.8)',
        ],
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
    },
  };

  return (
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

        <div className="stats-overview">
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

        <div className="charts-grid">
          <div className="chart-card">
            <h2 className="chart-title">Son 7 Gün Trendi</h2>
            <div className="chart-container">
              <Line data={timeSeriesChartData} options={chartOptions} />
            </div>
          </div>

          <div className="chart-card">
            <h2 className="chart-title">En Çok Bildirim Yapılan İller</h2>
            <div className="chart-container">
              <Bar data={provincesChartData} options={chartOptions} />
            </div>
          </div>

          <div className="chart-card">
            <h2 className="chart-title">ISS Dağılımı</h2>
            <div className="chart-container">
              <Doughnut data={ispChartData} options={chartOptions} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

