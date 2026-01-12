/**
 * EXTREME UPGRADE: "Sorun Bende Mi?" Diagnosis Card Component
 */

import { useState, useEffect } from 'react';
import { DiagnosisService } from '../../services/diagnosisService';
import { DiagnosisResult } from '../../types';
import { OutageService } from '../../services/outageService';
import './DiagnosisCard.css';

interface DiagnosisCardProps {
  province?: string;
  district?: string;
  isp?: string;
  onDiagnosisComplete?: (result: DiagnosisResult) => void;
}

export function DiagnosisCard({
  province: propProvince,
  district: propDistrict,
  isp: propISP,
  onDiagnosisComplete,
}: DiagnosisCardProps) {
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [province, setProvince] = useState<string | undefined>(propProvince);
  const [district, setDistrict] = useState<string | undefined>(propDistrict);
  const [isp, setISP] = useState<string | undefined>(propISP);

  // Load from last report if props are not provided
  useEffect(() => {
    const loadFromLastReport = async () => {
      if (!province || !district || !isp) {
        try {
          const allReports = await OutageService.getAllReports();
          if (allReports.length > 0) {
            const lastReport = allReports.sort((a, b) => b.timestamp - a.timestamp)[0];
            if (!province) setProvince(lastReport.province);
            if (!district) setDistrict(lastReport.district);
            if (!isp) setISP(lastReport.isp);
          }
        } catch (error) {
          console.warn('Could not load last report:', error);
        }
      }
    };

    loadFromLastReport();
  }, []);

  // Update when props change
  useEffect(() => {
    if (propProvince) setProvince(propProvince);
    if (propDistrict) setDistrict(propDistrict);
    if (propISP) setISP(propISP);
  }, [propProvince, propDistrict, propISP]);

  useEffect(() => {
    // Auto-diagnosis if location and ISP are known
    if (province && district && isp) {
      performDiagnosis();
    }
  }, [province, district, isp]);

  const performDiagnosis = async () => {
    // Try to get from last report if not provided
    let finalProvince = province;
    let finalDistrict = district;
    let finalISP = isp;

    if (!finalProvince || !finalDistrict || !finalISP) {
      try {
        const allReports = await OutageService.getAllReports();
        if (allReports.length > 0) {
          const lastReport = allReports.sort((a, b) => b.timestamp - a.timestamp)[0];
          if (!finalProvince) finalProvince = lastReport.province;
          if (!finalDistrict) finalDistrict = lastReport.district;
          if (!finalISP) finalISP = lastReport.isp;
        }
      } catch (error) {
        console.warn('Could not load last report:', error);
      }
    }

    if (!finalProvince || !finalDistrict || !finalISP) {
      setError('Konum ve ISS bilgisi gerekli. Lütfen önce bir kesinti bildirimi yapın.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await DiagnosisService.quickDiagnosis(finalProvince, finalDistrict, finalISP);
      setDiagnosis(result);
      onDiagnosisComplete?.(result);

      // Update state with found values
      if (!province) setProvince(finalProvince);
      if (!district) setDistrict(finalDistrict);
      if (!isp) setISP(finalISP);

      // Auto-refresh every 30 seconds
      setTimeout(() => {
        performDiagnosis();
      }, 30000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Tanı hatası oluştu');
    } finally {
      setLoading(false);
    }
  };

  const getDiagnosisIcon = () => {
    if (!diagnosis) return '🔍';
    switch (diagnosis.diagnosis) {
      case 'REGIONAL':
        return '⚠️';
      case 'PERSONAL':
        return '🔧';
      case 'UNCERTAIN':
        return '❓';
      default:
        return '🔍';
    }
  };

  const getDiagnosisColor = () => {
    if (!diagnosis) return 'var(--accent-info)';
    switch (diagnosis.diagnosis) {
      case 'REGIONAL':
        return 'var(--accent-danger)';
      case 'PERSONAL':
        return 'var(--accent-warning)';
      case 'UNCERTAIN':
        return 'var(--accent-info)';
      default:
        return 'var(--accent-info)';
    }
  };

  const getDiagnosisLabel = () => {
    if (!diagnosis) return 'Tanı Bekleniyor';
    switch (diagnosis.diagnosis) {
      case 'REGIONAL':
        return 'BÖLGESEL';
      case 'PERSONAL':
        return 'KİŞİSEL';
      case 'UNCERTAIN':
        return 'BELİRSİZ';
      default:
        return 'BİLİNMİYOR';
    }
  };

  return (
    <div className="diagnosis-card">
      <div className="diagnosis-header">
        <h3 className="diagnosis-title">
          {getDiagnosisIcon()} Sorun Tanısı
        </h3>
        {!diagnosis && (
          <button
            className="btn-diagnosis"
            onClick={performDiagnosis}
            disabled={loading}
          >
            {loading ? 'Analiz Ediliyor...' : 'Tanı Koy'}
          </button>
        )}
      </div>

      {!province || !district || !isp ? (
        <div className="diagnosis-info">
          <p>Tanı yapmak için konum ve ISS bilgisi gereklidir.</p>
          <p className="diagnosis-hint">
            Lütfen önce bir <a href="#report" onClick={(e) => { e.preventDefault(); window.dispatchEvent(new CustomEvent('openReportModal')); }}>kesinti bildirimi</a> yapın veya konum bilgilerinizi girin.
          </p>
        </div>
      ) : null}

      {error && (
        <div className="diagnosis-error">
          <span>❌ {error}</span>
        </div>
      )}

      {loading && !diagnosis && (
        <div className="diagnosis-loading">
          <div className="spinner"></div>
          <span>Analiz yapılıyor...</span>
        </div>
      )}

      {diagnosis && (
        <>
          <div className="diagnosis-result" style={{ borderColor: getDiagnosisColor() }}>
            <div className="diagnosis-status">
              <span className="diagnosis-label">{getDiagnosisLabel()}</span>
              <span className="diagnosis-confidence">Güven: {diagnosis.confidence}%</span>
            </div>

            <div className="diagnosis-scores">
              <div className="score-item">
                <span className="score-label">Bölgesel:</span>
                <span className="score-value">{Math.round(diagnosis.score.regional)}%</span>
              </div>
              <div className="score-item">
                <span className="score-label">ISS:</span>
                <span className="score-value">{Math.round(diagnosis.score.isp)}%</span>
              </div>
              <div className="score-item">
                <span className="score-label">Mahalle:</span>
                <span className="score-value">{Math.round(diagnosis.score.neighborhood)}%</span>
              </div>
              <div className="score-item">
                <span className="score-label">Cihaz:</span>
                <span className="score-value">{Math.round(diagnosis.score.device)}%</span>
              </div>
            </div>

            <div className="diagnosis-recommendation">
              <p>{diagnosis.recommendation}</p>
            </div>

            {diagnosis.evidence.length > 0 && (
              <details className="diagnosis-evidence">
                <summary>Kanıtlar ({diagnosis.evidence.length})</summary>
                <ul>
                  {diagnosis.evidence.map((evidence, index) => (
                    <li key={index}>
                      <strong>{evidence.type}:</strong> {evidence.description}
                      <span className="evidence-impact"> (Etki: {Math.round(evidence.impact)}%)</span>
                    </li>
                  ))}
                </ul>
              </details>
            )}

            <div className="diagnosis-actions">
              <button
                className="btn-refresh"
                onClick={performDiagnosis}
                disabled={loading}
              >
                🔄 Yenile
              </button>
              {province && district && (
                <a
                  href={`/map?province=${province}&district=${district}`}
                  className="btn-view-map"
                >
                  📍 Haritada Göster
                </a>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
