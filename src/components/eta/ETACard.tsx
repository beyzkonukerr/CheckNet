/**
 * EXTREME UPGRADE: ETA Estimation Card Component
 */

import { useState, useEffect } from 'react';
import { ETAEstimationService } from '../../services/etaEstimationService';
import { ETAEstimate, OutageReport } from '../../types';
import './ETACard.css';

interface ETACardProps {
  outageId: number;
  outage: OutageReport;
}

export function ETACard({ outageId, outage }: ETACardProps) {
  const [eta, setEta] = useState<ETAEstimate | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadETA();
    
    // Update every 15 minutes
    const interval = setInterval(() => {
      loadETA();
    }, 15 * 60 * 1000);

    return () => clearInterval(interval);
  }, [outageId]);

  const loadETA = async () => {
    try {
      setLoading(true);
      const estimate = await ETAEstimationService.getETA(outageId);
      setEta(estimate);
    } catch (error) {
      console.error('Failed to load ETA:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('tr-TR', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  const formatDuration = (ms: number) => {
    const hours = Math.floor(ms / (60 * 60 * 1000));
    const minutes = Math.floor((ms % (60 * 60 * 1000)) / (60 * 1000));
    
    if (hours > 0) {
      return `${hours} saat ${minutes} dk`;
    }
    return `${minutes} dakika`;
  };

  const getElapsedTime = () => {
    const elapsed = Date.now() - outage.timestamp;
    return formatDuration(elapsed);
  };

  const getRemainingTime = () => {
    if (!eta) return null;
    const remaining = eta.estimatedResolution - Date.now();
    if (remaining < 0) return 'Gecikmiş';
    return formatDuration(remaining);
  };

  if (loading && !eta) {
    return (
      <div className="eta-card">
        <div className="eta-loading">
          <div className="spinner"></div>
          <span>ETA hesaplanıyor...</span>
        </div>
      </div>
    );
  }

  if (!eta) {
    return null;
  }

  const confidenceColor = 
    eta.confidence >= 80 ? 'var(--accent-success)' :
    eta.confidence >= 60 ? 'var(--accent-warning)' :
    'var(--accent-danger)';

  return (
    <div className="eta-card">
      <div className="eta-header">
        <h3 className="eta-title">⏱️ Tahmini Çözülme Süresi</h3>
        <span className="eta-confidence" style={{ color: confidenceColor }}>
          Güven: {eta.confidence}%
        </span>
      </div>

      <div className="eta-info">
        <div className="eta-info-item">
          <span className="eta-label">Kesinti başlangıcı:</span>
          <span className="eta-value">{formatTime(outage.timestamp)}</span>
        </div>
        <div className="eta-info-item">
          <span className="eta-label">Geçen süre:</span>
          <span className="eta-value">{getElapsedTime()}</span>
        </div>
      </div>

      <div className="eta-estimates">
        <div className="eta-estimate-item">
          <span className="eta-estimate-label">En erken:</span>
          <span className="eta-estimate-value min">
            {formatTime(eta.min)}
          </span>
          <span className="eta-estimate-duration">
            ({formatDuration(eta.min - Date.now())})
          </span>
        </div>

        <div className="eta-estimate-item primary">
          <span className="eta-estimate-label">Muhtemel:</span>
          <span className="eta-estimate-value">
            {formatTime(eta.estimatedResolution)}
          </span>
          <span className="eta-estimate-duration">
            ({getRemainingTime()})
          </span>
        </div>

        <div className="eta-estimate-item">
          <span className="eta-estimate-label">En geç:</span>
          <span className="eta-estimate-value max">
            {formatTime(eta.max)}
          </span>
          <span className="eta-estimate-duration">
            ({formatDuration(eta.max - Date.now())})
          </span>
        </div>
      </div>

      {eta.factors.length > 0 && (
        <details className="eta-factors">
          <summary>Etki Faktörleri</summary>
          <ul>
            {eta.factors.map((factor, index) => (
              <li key={index}>
                <strong>{factor.type}:</strong> {factor.description}
              </li>
            ))}
          </ul>
        </details>
      )}

      <div className="eta-tip">
        💡 İpucu: Geçmişte benzer kesintiler ortalama{' '}
        {formatDuration(eta.estimatedResolution - outage.timestamp)} sürede çözüldü.
      </div>

      <div className="eta-actions">
        <button className="btn-track" onClick={loadETA}>
          🔄 Güncelle
        </button>
      </div>
    </div>
  );
}
