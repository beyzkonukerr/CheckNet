import { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { OutageService } from '../services/outageService';
import { OutageStats } from '../types';
import './ISPComparisonPage.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export function ISPComparisonPage() {
  const [stats, setStats] = useState<OutageStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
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

  if (!stats || Object.keys(stats.byISP).length === 0) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <h2>Karşılaştırma verisi bulunamadı</h2>
          <p>ISS karşılaştırması için yeterli bildirim yok.</p>
        </div>
      </div>
    );
  }

  const ispEntries = Object.entries(stats.byISP).sort(([, a], [, b]) => b - a);

  const comparisonChartData = {
    labels: ispEntries.map(([name]) => name),
    datasets: [
      {
        label: 'Toplam Bildirim Sayısı',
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

    const totalReports = Object.values(stats.byISP).reduce((sum, count) => sum + count, 0);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
      },
    },
  };

  return (
    <div className="page-container">
      <div className="container">
        <div className="comparison-header">
          <h1 className="section-title">ISS Karşılaştırması</h1>
          <p className="comparison-description">
            İnternet servis sağlayıcılarına göre kesinti bildirimlerini karşılaştırın.
          </p>
        </div>

        <div className="comparison-stats">
          <div className="stat-card-large">
            <div className="stat-icon">📊</div>
            <div className="stat-value">{totalReports.toLocaleString('tr-TR')}</div>
            <div className="stat-label">Toplam Karşılaştırma Verisi</div>
          </div>
        </div>

        <div className="comparison-chart-card">
          <h2 className="chart-title">ISS Bazlı Bildirim Dağılımı</h2>
          <div className="chart-container-large">
            <Bar 
              data={comparisonChartData} 
              options={{
                ...chartOptions,
                indexAxis: 'y' as const,
                plugins: {
                  ...chartOptions.plugins,
                  legend: {
                    display: true,
                    position: 'top' as const,
                  },
                },
              }} 
            />
          </div>
        </div>

        <div className="isp-list">
          <h2 className="section-title-small">Detaylı Listeleme</h2>
          <div className="isp-items">
            {ispEntries.map(([isp, count], index) => {
              const percentage = ((count / totalReports) * 100).toFixed(1);
              return (
                <div key={isp} className="isp-item">
                  <div className="isp-rank">#{index + 1}</div>
                  <div className="isp-name">{isp}</div>
                  <div className="isp-stats">
                    <div className="isp-count">{count} bildirim</div>
                    <div className="isp-percentage">%{percentage}</div>
                  </div>
                  <div className="isp-bar">
                    <div
                      className="isp-bar-fill"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}





