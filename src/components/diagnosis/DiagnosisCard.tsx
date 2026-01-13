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

  const getDiagnosisDescription = () => {
    if (!diagnosis) return '';
    switch (diagnosis.diagnosis) {
      case 'REGIONAL':
        return 'Bölgenizde birden fazla kullanıcı benzer sorunlar yaşıyor. Bu durum genellikle ISS altyapısı veya bölgesel bir arıza ile ilgilidir.';
      case 'PERSONAL':
        return 'Sorun büyük olasılıkla kişisel cihazınız, modem/router ayarlarınız veya lokal bağlantınızla ilgilidir. Bölgesel bir kesinti görünmüyor.';
      case 'UNCERTAIN':
        return 'Mevcut veriler kesin bir tanı koymak için yetersiz. Daha fazla veri toplandıkça tanı güncellenecektir.';
      default:
        return '';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return '#ef4444'; // Kırmızı - Yüksek risk
    if (score >= 40) return '#f59e0b'; // Turuncu - Orta risk
    return '#10b981'; // Yeşil - Düşük risk
  };

  const getScoreLabel = (label: string) => {
    const descriptions: Record<string, string> = {
      'Bölgesel': 'Aynı bölgedeki diğer kullanıcıların bildirdiği sorunlar',
      'ISS': 'ISS genelinde yaşanan sorunlar',
      'Mahalle': 'Aynı mahalle/subnet\'teki benzer sorunlar',
      'Cihaz': 'Cihazınıza özel sorunlar (modem, router, ayarlar)'
    };
    return descriptions[label] || '';
  };

  return (
    <div className="diagnosis-card">
      <div className="diagnosis-header">
        <div className="diagnosis-header-content">
          <h3 className="diagnosis-title">
            {getDiagnosisIcon()} Sorun Tanısı
          </h3>
          <p className="diagnosis-subtitle">
            İnternet sorununuzun bölgesel mi yoksa kişisel mi olduğunu analiz ediyoruz
          </p>
        </div>
        {!diagnosis && (
          <button
            className="btn-diagnosis"
            onClick={performDiagnosis}
            disabled={loading}
          >
            {loading ? '⏳ Analiz Ediliyor...' : '🔍 Tanı Koy'}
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
            <div className="diagnosis-status-header">
              <div className="diagnosis-status-main">
                <span className="diagnosis-label">{getDiagnosisLabel()}</span>
                <span className="diagnosis-description">{getDiagnosisDescription()}</span>
              </div>
              <div className="diagnosis-confidence-badge">
                <span className="confidence-label">Güven Oranı</span>
                <span className="confidence-value">{diagnosis.confidence}%</span>
              </div>
            </div>

            <div className="diagnosis-analysis-section">
              <h4 className="analysis-title">📊 Detaylı Analiz</h4>
              <p className="analysis-description">
                Sorununuzun kaynağını belirlemek için aşağıdaki faktörler analiz edildi:
              </p>
              
              <div className="diagnosis-scores">
                <div className="score-item">
                  <div className="score-header">
                    <span className="score-label">🌍 Bölgesel Faktör</span>
                    <span className="score-value" style={{ color: getScoreColor(diagnosis.score.regional) }}>
                      {Math.round(diagnosis.score.regional)}%
                    </span>
                  </div>
                  <p className="score-description">{getScoreLabel('Bölgesel')}</p>
                  <div className="score-bar">
                    <div 
                      className="score-bar-fill" 
                      style={{ 
                        width: `${diagnosis.score.regional}%`,
                        backgroundColor: getScoreColor(diagnosis.score.regional)
                      }}
                    ></div>
                  </div>
                </div>

                <div className="score-item">
                  <div className="score-header">
                    <span className="score-label">📡 ISS Faktörü</span>
                    <span className="score-value" style={{ color: getScoreColor(diagnosis.score.isp) }}>
                      {Math.round(diagnosis.score.isp)}%
                    </span>
                  </div>
                  <p className="score-description">{getScoreLabel('ISS')}</p>
                  <div className="score-bar">
                    <div 
                      className="score-bar-fill" 
                      style={{ 
                        width: `${diagnosis.score.isp}%`,
                        backgroundColor: getScoreColor(diagnosis.score.isp)
                      }}
                    ></div>
                  </div>
                </div>

                <div className="score-item">
                  <div className="score-header">
                    <span className="score-label">🏘️ Mahalle Faktörü</span>
                    <span className="score-value" style={{ color: getScoreColor(diagnosis.score.neighborhood) }}>
                      {Math.round(diagnosis.score.neighborhood)}%
                    </span>
                  </div>
                  <p className="score-description">{getScoreLabel('Mahalle')}</p>
                  <div className="score-bar">
                    <div 
                      className="score-bar-fill" 
                      style={{ 
                        width: `${diagnosis.score.neighborhood}%`,
                        backgroundColor: getScoreColor(diagnosis.score.neighborhood)
                      }}
                    ></div>
                  </div>
                </div>

                <div className="score-item">
                  <div className="score-header">
                    <span className="score-label">💻 Cihaz Faktörü</span>
                    <span className="score-value" style={{ color: getScoreColor(diagnosis.score.device) }}>
                      {Math.round(diagnosis.score.device)}%
                    </span>
                  </div>
                  <p className="score-description">{getScoreLabel('Cihaz')}</p>
                  <div className="score-bar">
                    <div 
                      className="score-bar-fill" 
                      style={{ 
                        width: `${diagnosis.score.device}%`,
                        backgroundColor: getScoreColor(diagnosis.score.device)
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="diagnosis-recommendation">
              <div className="recommendation-header">
                <span className="recommendation-icon">💡</span>
                <span className="recommendation-title">Öneriler</span>
              </div>
              <p className="recommendation-text">{diagnosis.recommendation}</p>
            </div>

            {diagnosis.evidence.length > 0 && (
              <details className="diagnosis-evidence">
                <summary className="evidence-summary">
                  <span className="evidence-icon">🔍</span>
                  <span>Analiz Kanıtları ({diagnosis.evidence.length})</span>
                  <span className="evidence-toggle">Detayları göster</span>
                </summary>
                <div className="evidence-list">
                  {diagnosis.evidence.map((evidence, index) => (
                    <div key={index} className="evidence-item">
                      <div className="evidence-header">
                        <span className="evidence-type">{evidence.type}</span>
                        <span className="evidence-impact" style={{ color: getScoreColor(evidence.impact) }}>
                          Etki: {Math.round(evidence.impact)}%
                        </span>
                      </div>
                      <p className="evidence-description">{evidence.description}</p>
                    </div>
                  ))}
                </div>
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
