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
import { SEO } from '../components/layout/SEO';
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
        <div className="container">
          <div className="loading">
            <div className="spinner"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!stats || Object.keys(stats.byISP).length === 0) {
    return (
      <div className="page-container">
        <div className="container">
          <div className="empty-state">
            <div className="empty-icon">📊</div>
            <h2>Karşılaştırma verisi bulunamadı</h2>
            <p>ISS karşılaştırması için yeterli bildirim yok.</p>
          </div>
        </div>
      </div>
    );
  }

  const ispEntries = Object.entries(stats.byISP).sort(([, a], [, b]) => b - a);
  const totalReports = Object.values(stats.byISP).reduce((sum, count) => sum + count, 0);

  const chartData = {
    labels: ispEntries.map(([name]) => name),
    datasets: [
      {
        label: 'Bildirim Sayısı',
        data: ispEntries.map(([, count]) => count),
        backgroundColor: '#06b6d4',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 10,
        titleFont: { size: 12 },
        bodyFont: { size: 11 },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
          font: {
            size: 9,
          },
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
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
        title="ISS Karşılaştırması"
        description="Türkiye'deki internet servis sağlayıcılarını karşılaştırın. Kesinti sıklığı, güven skorları ve performans analizleri."
      />
      <div className="page-container">
        <div className="container">
          <div className="page-header">
            <h1 className="page-title">ISS Karşılaştırması</h1>
          <p className="page-description">
            İnternet servis sağlayıcılarına göre kesinti bildirimlerini karşılaştırın.
          </p>
        </div>

        <div className="summary-card">
          <div className="summary-label">Toplam Bildirim</div>
          <div className="summary-value">{totalReports.toLocaleString('tr-TR')}</div>
        </div>

        <div className="chart-card">
          <h2 className="chart-title">ISS Bazlı Dağılım</h2>
          <div className="chart-wrapper">
            <Bar data={chartData} options={chartOptions} />
          </div>
        </div>

        <div className="isp-table-card">
          <h2 className="table-title">Detaylı Liste</h2>
          <div className="isp-table">
            {ispEntries.map(([isp, count], index) => {
              const percentage = ((count / totalReports) * 100).toFixed(1);
              return (
                <div key={isp} className="isp-row">
                  <div className="isp-rank">#{index + 1}</div>
                  <div className="isp-info">
                    <div className="isp-name">{isp}</div>
                    <div className="isp-meta">
                      <span className="isp-count">{count} bildirim</span>
                      <span className="isp-percentage">%{percentage}</span>
                    </div>
                  </div>
                  <div className="isp-bar-container">
                    <div
                      className="isp-bar"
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
    </>
  );
}
