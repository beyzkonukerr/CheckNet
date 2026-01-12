/**
 * EXTREME UPGRADE: ISP Trust Score Dashboard Component
 */

import { useState, useEffect } from 'react';
import { TrustScoreService } from '../../services/trustScoreService';
import { ISPTrustScore, ISP } from '../../types';
import './TrustScoreDashboard.css';

export function TrustScoreDashboard({ province }: { province?: string }) {
  const [scores, setScores] = useState<ISPTrustScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedISP, setSelectedISP] = useState<ISP | null>(null);

  useEffect(() => {
    loadTrustScores();
  }, [province]);

  const loadTrustScores = async () => {
    try {
      setLoading(true);
      let allScores: ISPTrustScore[];
      
      if (province) {
        // Get regional scores
        const isps: ISP[] = [
          'Turk Telekom',
          'Vodafone',
          'Turkcell Superbox',
          'Superonline',
          'D-Smart',
        ];
        allScores = await Promise.all(
          isps.map((isp) => TrustScoreService.getRegionalTrustScore(isp, province))
        );
      } else {
        allScores = await TrustScoreService.getAllTrustScores();
      }
      
      setScores(allScores);
    } catch (error) {
      console.error('Failed to load trust scores:', error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return '#10b981'; // Yeşil - Mükemmel
    if (score >= 70) return '#06b6d4'; // Turkuaz - İyi
    if (score >= 60) return '#f59e0b'; // Turuncu - Orta
    return '#ef4444'; // Kırmızı - Düşük
  };

  const getScoreLabel = (score: number) => {
    if (score >= 85) return 'Mükemmel';
    if (score >= 70) return 'İyi';
    if (score >= 60) return 'Orta';
    return 'Düşük';
  };

  const getComponentLabel = (key: string) => {
    const labels: Record<string, string> = {
      reliability: 'Kesinti Sıklığı',
      responseTime: 'Yanıt Hızı',
      resolutionTime: 'Çözüm Süresi',
      satisfaction: 'Kullanıcı Memnuniyeti',
      transparency: 'Şeffaflık',
    };
    return labels[key] || key;
  };

  const getComponentDescription = (key: string, value: number) => {
    const descriptions: Record<string, (v: number) => string> = {
      reliability: (v) => {
        if (v >= 85) return 'Çok nadir kesinti';
        if (v >= 70) return 'Nadir kesinti';
        if (v >= 60) return 'Orta sıklıkta kesinti';
        return 'Sık kesinti';
      },
      responseTime: (v) => {
        if (v >= 85) return 'Hızlı yanıt (< 30 dk)';
        if (v >= 70) return 'Orta yanıt (30-60 dk)';
        if (v >= 60) return 'Yavaş yanıt (60-120 dk)';
        return 'Çok yavaş yanıt (> 120 dk)';
      },
      resolutionTime: (v) => {
        if (v >= 85) return 'Hızlı çözüm (< 2 saat)';
        if (v >= 70) return 'Orta çözüm (2-4 saat)';
        if (v >= 60) return 'Yavaş çözüm (4-6 saat)';
        return 'Çok yavaş çözüm (> 6 saat)';
      },
      satisfaction: (v) => {
        if (v >= 85) return 'Çok memnun';
        if (v >= 70) return 'Memnun';
        if (v >= 60) return 'Kısmen memnun';
        return 'Memnun değil';
      },
      transparency: (v) => {
        if (v >= 85) return 'Çok şeffaf';
        if (v >= 70) return 'Şeffaf';
        if (v >= 60) return 'Kısmen şeffaf';
        return 'Şeffaf değil';
      },
    };
    return descriptions[key]?.(value) || '';
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'IMPROVING':
        return '📈';
      case 'DECLINING':
        return '📉';
      case 'STABLE':
        return '➡️';
      default:
        return '➡️';
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'IMPROVING':
        return 'var(--accent-success)';
      case 'DECLINING':
        return 'var(--accent-danger)';
      case 'STABLE':
        return 'var(--accent-info)';
      default:
        return 'var(--text-secondary)';
    }
  };

  if (loading) {
    return (
      <div className="trust-dashboard">
        <div className="trust-loading">
          <div className="spinner"></div>
          <span>Güven skorları hesaplanıyor...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="trust-dashboard">
      <div className="trust-header">
        <h2 className="trust-title">🏆 ISS Güven Skorları</h2>
        {province && (
          <span className="trust-region">📍 {province}</span>
        )}
        <button className="btn-refresh" onClick={loadTrustScores}>
          🔄 Yenile
        </button>
      </div>

      <div className="trust-scores-list">
        {scores.map((score, index) => (
          <div
            key={score.isp}
            className={`trust-score-card ${selectedISP === score.isp ? 'selected' : ''}`}
            onClick={() => setSelectedISP(selectedISP === score.isp ? null : score.isp)}
          >
            <div className="trust-score-rank">
              <span className="rank-number">#{index + 1}</span>
            </div>

            <div className="trust-score-main">
              <div className="trust-score-header">
                <div className="trust-isp-info">
                  <h3 className="trust-isp-name">{score.isp}</h3>
                  <span className="trust-score-label" style={{ color: getScoreColor(score.overallScore) }}>
                    {getScoreLabel(score.overallScore)}
                  </span>
                </div>
                <div className="trust-score-display">
                  <div className="trust-score-value" style={{ color: getScoreColor(score.overallScore) }}>
                    {score.overallScore.toFixed(0)}
                  </div>
                  <div className="trust-score-max">/100</div>
                </div>
              </div>

              <div className="trust-score-bar">
                <div
                  className="trust-score-fill"
                  style={{
                    width: `${score.overallScore}%`,
                    backgroundColor: getScoreColor(score.overallScore),
                  }}
                />
              </div>

              <div className="trust-score-components">
                {Object.entries(score.components).map(([key, value]) => (
                  <div key={key} className="component-item">
                    <div className="component-info">
                      <span className="component-label">{getComponentLabel(key)}</span>
                      <span className="component-description">{getComponentDescription(key, value)}</span>
                    </div>
                    <div className="component-right">
                      <span className="component-value" style={{ color: getScoreColor(value) }}>
                        {value.toFixed(0)}%
                      </span>
                      <div className="component-mini-bar">
                        <div
                          className="component-mini-fill"
                          style={{
                            width: `${value}%`,
                            backgroundColor: getScoreColor(value),
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="trust-score-footer">
                <div className="trust-confidence">
                  <span className="confidence-label">Veri Güvenilirliği:</span>
                  <span className="confidence-value">{score.confidence}%</span>
                  <span className="confidence-data">({score.dataPoints} bildirim üzerinden)</span>
                </div>
                <div className="trust-trend" style={{ color: getTrendColor(score.trend) }}>
                  <span className="trend-icon">{getTrendIcon(score.trend)}</span>
                  <span className="trend-text">
                    {score.trend === 'IMPROVING' ? 'İyileşiyor' : 
                     score.trend === 'DECLINING' ? 'Kötüleşiyor' : 'Stabil'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
