/**
 * EXTREME UPGRADE: Crisis Alert Banner Component
 */

import { useState, useEffect } from 'react';
import { CrisisDetectionService } from '../../services/crisisDetectionService';
import { CrisisAlert } from '../../types';
import './CrisisAlertBanner.css';

export function CrisisAlertBanner() {
  const [crisis, setCrisis] = useState<CrisisAlert | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    loadActiveCrisis();
    
    // Check every 5 minutes
    const interval = setInterval(() => {
      loadActiveCrisis();
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  const loadActiveCrisis = async () => {
    try {
      const activeCrisis = await CrisisDetectionService.getActiveCrisis();
      if (activeCrisis && !activeCrisis.notified) {
        setCrisis(activeCrisis);
        // Mark as notified
        await CrisisDetectionService.markAsNotified(activeCrisis.id);
      } else if (activeCrisis) {
        setCrisis(activeCrisis);
      } else {
        setCrisis(null);
      }
    } catch (error) {
      console.error('Failed to load crisis:', error);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
  };

  const getSeverityColor = () => {
    if (!crisis) return 'var(--accent-info)';
    switch (crisis.severity) {
      case 'CRITICAL':
        return 'var(--accent-danger)';
      case 'HIGH':
        return 'var(--accent-warning)';
      case 'MEDIUM':
        return 'var(--accent-info)';
      case 'LOW':
        return 'var(--accent-primary)';
      default:
        return 'var(--accent-info)';
    }
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString('tr-TR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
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

  if (!crisis || dismissed) {
    return null;
  }

  const duration = Date.now() - crisis.startTime;

  return (
    <div 
      className="crisis-banner"
      style={{ borderColor: getSeverityColor() }}
    >
      <div className="crisis-banner-content">
        <div className="crisis-banner-header">
          <div className="crisis-banner-title">
            <span className="crisis-icon">⚠️</span>
            <div>
              <h3>ULUSAL KESİNTİ ALERT</h3>
              <p className="crisis-severity">
                Şiddet: <strong>{crisis.severity}</strong> | Skor: {crisis.score}/100
              </p>
            </div>
          </div>
          <button className="btn-dismiss" onClick={handleDismiss}>
            ✕
          </button>
        </div>

        <div className="crisis-banner-info">
          <div className="crisis-info-item">
            <span className="crisis-label">Tespit Edilen:</span>
            <span className="crisis-value">{formatTime(crisis.startTime)}</span>
          </div>
          <div className="crisis-info-item">
            <span className="crisis-label">Süre:</span>
            <span className="crisis-value">{formatDuration(duration)}</span>
          </div>
          <div className="crisis-info-item">
            <span className="crisis-label">Etkilenen:</span>
            <span className="crisis-value">
              {crisis.affectedCities.length} şehir, {crisis.affectedISPs.length} ISS
            </span>
          </div>
        </div>

        <div className="crisis-details">
          <div className="crisis-cities">
            <strong>Şehirler:</strong>
            <span>{crisis.affectedCities.slice(0, 5).join(', ')}</span>
            {crisis.affectedCities.length > 5 && (
              <span> ve {crisis.affectedCities.length - 5} şehir daha</span>
            )}
          </div>
          <div className="crisis-isps">
            <strong>ISS'ler:</strong>
            <span>{crisis.affectedISPs.join(', ')}</span>
          </div>
          {crisis.likelyCause && (
            <div className="crisis-cause">
              <strong>Olası Neden:</strong>
              <span>{crisis.likelyCause}</span>
            </div>
          )}
        </div>

        <div className="crisis-actions">
          <a href="/map" className="btn-crisis-view">
            📍 Haritada Görüntüle
          </a>
          <button className="btn-crisis-track" onClick={() => setDismissed(false)}>
            🔔 Takip Et
          </button>
        </div>
      </div>
    </div>
  );
}
