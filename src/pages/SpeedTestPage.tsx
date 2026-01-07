import { useState, useEffect } from 'react';
import './SpeedTestPage.css';
import { SpeedTestService } from '../services/speedTestService';
import { ShareService } from '../services/shareService';
import { ExportService } from '../services/exportService';
import { NotificationService } from '../services/notificationService';
import { SpeedTestResult } from '../types';

export function SpeedTestPage() {
  const [isRunning, setIsRunning] = useState(false);
  const [downloadSpeed, setDownloadSpeed] = useState<number | null>(null);
  const [uploadSpeed, setUploadSpeed] = useState<number | null>(null);
  const [ping, setPing] = useState<number | null>(null);
  const [jitter, setJitter] = useState<number | null>(null);
  const [packetLoss, setPacketLoss] = useState<number | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<number>(0);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [testHistory, setTestHistory] = useState<SpeedTestResult[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [currentTestPhase, setCurrentTestPhase] = useState<string>('');
  const [showResultsModal, setShowResultsModal] = useState(false);
  const [animatedSpeed, setAnimatedSpeed] = useState<number>(0);
  const [lastTestResult, setLastTestResult] = useState<SpeedTestResult | null>(null);

  useEffect(() => {
    loadTestHistory();
    loadStatistics();
  }, []);

  useEffect(() => {
    if (downloadSpeed !== null && downloadSpeed > 0) {
      animateValue(0, downloadSpeed, (val) => setAnimatedSpeed(val));
    }
  }, [downloadSpeed]);

  const loadTestHistory = async () => {
    const history = await SpeedTestService.getTestHistory(10);
    setTestHistory(history);
  };

  const loadStatistics = async () => {
    const statistics = await SpeedTestService.getTestStatistics();
    setStats(statistics);
  };

  const runSpeedTest = async () => {
    setIsRunning(true);
    setDownloadSpeed(null);
    setUploadSpeed(null);
    setPing(null);
    setJitter(null);
    setPacketLoss(null);
    setDownloadProgress(0);
    setUploadProgress(0);
    setError(null);
    setRecommendations([]);
    setCurrentTestPhase('Ping ölçülüyor...');
    setShowResultsModal(false);
    setAnimatedSpeed(0);

    try {
      const result = await SpeedTestService.runSpeedTest((progress) => {
        if (progress.ping !== undefined) {
          setPing(progress.ping);
          if (progress.ping > 0 && !progress.downloadSpeed) {
            setCurrentTestPhase('Ping ölçümü tamamlandı');
          }
        }
        if (progress.jitter !== undefined) {
          setJitter(progress.jitter);
        }
        if (progress.packetLoss !== undefined) {
          setPacketLoss(progress.packetLoss);
        }
        if (progress.downloadProgress !== undefined) {
          setDownloadProgress(progress.downloadProgress);
          if (progress.downloadProgress > 0 && progress.downloadProgress < 100) {
            setCurrentTestPhase('İndirme hızı test ediliyor...');
          }
        }
        if (progress.downloadSpeed !== undefined) {
          setDownloadSpeed(progress.downloadSpeed);
        }
        if (progress.uploadProgress !== undefined) {
          setUploadProgress(progress.uploadProgress);
          if (progress.uploadProgress > 0 && progress.uploadProgress < 100) {
            setCurrentTestPhase('Yükleme hızı test ediliyor...');
          }
        }
        if (progress.uploadSpeed !== undefined) {
          setUploadSpeed(progress.uploadSpeed);
        }
      });

      setCurrentTestPhase('Test tamamlandı!');
      setLastTestResult(result);
      
      // Show notification
      try {
        await NotificationService.notifySpeedTestComplete({
          downloadSpeed: result.downloadSpeed,
          uploadSpeed: result.uploadSpeed,
          ping: result.ping,
        });
      } catch (error) {
        console.warn('Notification error:', error);
      }
      
      // Get recommendations
      const recs = SpeedTestService.getRecommendations(result);
      setRecommendations(recs);

      // Reload history and stats
      await loadTestHistory();
      await loadStatistics();

      // Show results modal after a short delay
      setTimeout(() => {
        setShowResultsModal(true);
      }, 500);
    } catch (error) {
      console.error('Speed test error:', error);
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Hız testi başarısız oldu. Lütfen internet bağlantınızı kontrol edip tekrar deneyin.';
      setError(errorMessage);
      setCurrentTestPhase('');
    } finally {
      setIsRunning(false);
      setDownloadProgress(100);
      setUploadProgress(100);
    }
  };

  // Animate number value
  const animateValue = (start: number, end: number, callback: (val: number) => void) => {
    const duration = 1000;
    const startTime = performance.now();
    
    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const current = start + (end - start) * easeOutCubic(progress);
      callback(current);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        callback(end);
      }
    };
    
    requestAnimationFrame(animate);
  };

  const easeOutCubic = (t: number): number => {
    return 1 - Math.pow(1 - t, 3);
  };

  const getConnectionMessage = () => {
    if (!downloadSpeed) return '';
    
    if (downloadSpeed >= 25) {
      return {
        title: 'İnternet bağlantınız hızlı.',
        description: 'İnternet bağlantınız aynı anda birden çok cihazda HD video akışını işleyebilecek hıza sahip.'
      };
    } else if (downloadSpeed >= 10) {
      return {
        title: 'İnternet bağlantınız iyi.',
        description: 'İnternet bağlantınız HD video akışı ve çevrimiçi oyunlar için yeterli hıza sahip.'
      };
    } else if (downloadSpeed >= 5) {
      return {
        title: 'İnternet bağlantınız orta seviyede.',
        description: 'Temel web tarama ve video izleme için yeterli, ancak daha yüksek hızlar için paket yükseltmeyi düşünebilirsiniz.'
      };
    } else {
      return {
        title: 'İnternet bağlantınız yavaş.',
        description: 'İnternet bağlantınızı kontrol etmek veya paket yükseltmek için ISP\'nize başvurmayı düşünün.'
      };
    }
  };

  const getSpeedColor = (speed: number): string => {
    if (speed >= 50) return '#10b981'; // Green
    if (speed >= 25) return '#22c55e'; // Light green
    if (speed >= 10) return '#eab308'; // Yellow
    if (speed >= 5) return '#f59e0b'; // Orange
    if (speed >= 1) return '#f97316'; // Dark orange
    return '#ef4444'; // Red
  };

  const getQualityColor = (score: number | null) => {
    if (score === null) return 'var(--text-secondary)';
    if (score >= 80) return '#10b981'; // Green
    if (score >= 60) return '#f59e0b'; // Yellow
    if (score >= 40) return '#f97316'; // Orange
    return '#ef4444'; // Red
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="page-container">
      <div className="container">
        <div className="speed-test-header">
          <h1 className="section-title">İnternet Hız Testi</h1>
          <p className="speed-test-description">
            İnternet bağlantı hızınızı test edin. Download, upload ve ping değerlerinizi ölçün.
          </p>
        </div>

        <div className="speed-test-card">
          {/* Speedometer Gauge */}
          <div className="speedometer-container">
            <div className="speedometer-wrapper">
              <svg className="speedometer" viewBox="0 0 200 120">
                <defs>
                  {/* Gradient definitions for color zones */}
                  <linearGradient id="speedGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#ef4444" />
                    <stop offset="20%" stopColor="#f97316" />
                    <stop offset="40%" stopColor="#f59e0b" />
                    <stop offset="60%" stopColor="#eab308" />
                    <stop offset="80%" stopColor="#22c55e" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                  {/* Animated gradient for active progress */}
                  <linearGradient id="activeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#ef4444">
                      <animate attributeName="stop-color" values="#ef4444;#f97316;#f59e0b;#eab308;#22c55e;#10b981;#22c55e;#eab308;#f59e0b;#f97316;#ef4444" dur="3s" repeatCount="indefinite" />
                    </stop>
                    <stop offset="50%" stopColor="#f59e0b">
                      <animate attributeName="stop-color" values="#f59e0b;#eab308;#22c55e;#10b981;#22c55e;#eab308;#f59e0b;#f97316;#ef4444;#f97316;#f59e0b" dur="3s" repeatCount="indefinite" />
                    </stop>
                    <stop offset="100%" stopColor="#10b981">
                      <animate attributeName="stop-color" values="#10b981;#22c55e;#eab308;#f59e0b;#f97316;#ef4444;#f97316;#f59e0b;#eab308;#22c55e;#10b981" dur="3s" repeatCount="indefinite" />
                    </stop>
                  </linearGradient>
                </defs>
                
                {/* Background arc with gradient */}
                <path
                  d="M 20 100 A 80 80 0 0 1 180 100"
                  fill="none"
                  stroke="url(#speedGradient)"
                  strokeWidth="14"
                  strokeLinecap="round"
                  opacity="0.2"
                />
                
                {/* Progress arc with animated gradient */}
                <path
                  className="speedometer-progress"
                  d="M 20 100 A 80 80 0 0 1 180 100"
                  fill="none"
                  stroke={isRunning ? "url(#activeGradient)" : "url(#speedGradient)"}
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray={`${isRunning || downloadSpeed ? Math.min((downloadSpeed || 0) * 2.51, 251) : 0} 251`}
                  style={{
                    transition: isRunning ? 'stroke-dasharray 0.1s linear' : 'stroke-dasharray 0.5s ease',
                    transform: 'rotate(-90deg)',
                    transformOrigin: '100px 100px',
                    filter: isRunning ? 'drop-shadow(0 0 8px currentColor)' : 'none'
                  }}
                />
                {/* Markers */}
                {[0, 1, 5, 10, 20, 50, 100].map((mark, index) => {
                  const angle = -180 + (index * 30);
                  const x = 100 + 85 * Math.cos((angle * Math.PI) / 180);
                  const y = 100 + 85 * Math.sin((angle * Math.PI) / 180);
                  return (
                    <text
                      key={mark}
                      x={x}
                      y={y}
                      fontSize="10"
                      fill="var(--text-secondary)"
                      textAnchor="middle"
                    >
                      {mark === 100 ? '100+' : mark}
                    </text>
                  );
                })}
                {/* Needle with color based on speed */}
                {(downloadSpeed !== null || isRunning) && (
                  <g
                    style={{
                      transform: `rotate(${-90 + (Math.min(downloadSpeed || 0, 100) * 1.8)}deg)`,
                      transformOrigin: '100px 100px',
                      transition: isRunning ? 'transform 0.1s linear' : 'transform 0.5s ease'
                    }}
                  >
                    <line
                      x1="100"
                      y1="100"
                      x2="100"
                      y2="30"
                      stroke={isRunning ? '#3b82f6' : getSpeedColor(downloadSpeed || 0)}
                      strokeWidth="3"
                      strokeLinecap="round"
                      style={{
                        filter: isRunning ? 'drop-shadow(0 0 4px #3b82f6)' : 'none',
                        transition: 'stroke 0.3s ease'
                      }}
                    />
                    <circle 
                      cx="100" 
                      cy="100" 
                      r="6" 
                      fill={isRunning ? '#3b82f6' : getSpeedColor(downloadSpeed || 0)}
                      style={{
                        filter: isRunning ? 'drop-shadow(0 0 6px #3b82f6)' : 'none',
                        transition: 'fill 0.3s ease'
                      }}
                    />
                  </g>
                )}
              </svg>
              <div className="speedometer-center">
                <div className="speedometer-value">
                  {isRunning && downloadSpeed === null ? (
                    <span className="speedometer-loading">--</span>
                  ) : downloadSpeed !== null ? (
                    <span 
                      className="speedometer-number"
                      style={{ 
                        color: getSpeedColor(downloadSpeed),
                        textShadow: isRunning ? '0 0 10px currentColor' : 'none',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      {animatedSpeed.toFixed(1)}
                    </span>
                  ) : (
                    <span className="speedometer-placeholder">0</span>
                  )}
                </div>
                <div className="speedometer-unit">Megabit/saniye</div>
                {isRunning && (
                  <div className="speedometer-phase">
                    {currentTestPhase || 'Test başlatılıyor...'}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Test Phase Notification */}
          {isRunning && currentTestPhase && (
            <div className="test-phase-notification">
              <div className="test-phase-icon">↗</div>
              <div className="test-phase-text">{currentTestPhase}</div>
            </div>
          )}

          <div className="speed-test-results">
            <div className="speed-result">
              <div className="speed-label">Ping (ms)</div>
              <div className="speed-value">
                {ping !== null ? `${ping} ms` : '--'}
              </div>
              {jitter !== null && (
                <div className="speed-sub-value">
                  Jitter: {jitter} ms
                </div>
              )}
              {packetLoss !== null && packetLoss > 0 && (
                <div className="speed-sub-value" style={{ color: '#ef4444' }}>
                  Paket Kaybı: {packetLoss}%
                </div>
              )}
            </div>

            <div className="speed-result primary">
              <div className="speed-label">İndirme Hızı (Mbps)</div>
              <div className="speed-value">
                {downloadSpeed !== null ? `${downloadSpeed.toFixed(2)}` : '--'}
              </div>
              {(isRunning || downloadSpeed !== null) && (
                <div className="speed-bar">
                  <div 
                    className="speed-bar-fill" 
                    style={{ width: `${isRunning ? downloadProgress : 100}%` }}
                  ></div>
                </div>
              )}
            </div>

            <div className="speed-result">
              <div className="speed-label">Yükleme Hızı (Mbps)</div>
              <div className="speed-value">
                {uploadSpeed !== null ? `${uploadSpeed.toFixed(2)}` : '--'}
              </div>
              {(isRunning || uploadSpeed !== null) && (
                <div className="speed-bar">
                  <div 
                    className="speed-bar-fill upload" 
                    style={{ width: `${isRunning ? uploadProgress : 100}%` }}
                  ></div>
                </div>
              )}
            </div>
          </div>

          {!isRunning && (
            <button
              className="btn btn-primary btn-lg speed-test-button"
              onClick={runSpeedTest}
            >
              Hız Testini Başlat
            </button>
          )}

          {isRunning && (
            <button
              className="btn btn-secondary speed-test-button"
              onClick={() => {
                setIsRunning(false);
                setCurrentTestPhase('');
              }}
            >
              İptal
            </button>
          )}

          {error && (
            <div className="speed-test-error" style={{ 
              padding: '1rem', 
              marginTop: '1rem', 
              backgroundColor: '#fee2e2', 
              color: '#dc2626', 
              borderRadius: '0.5rem',
              textAlign: 'center'
            }}>
              {error}
            </div>
          )}

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <div className="recommendations-container">
              <h3 className="recommendations-title">💡 Öneriler</h3>
              <ul className="recommendations-list">
                {recommendations.map((rec, index) => (
                  <li key={index}>{rec}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Statistics */}
          {stats && stats.totalTests > 0 && (
            <div className="statistics-container">
              <h3 className="statistics-title">📊 İstatistikler</h3>
              <div className="statistics-grid">
                <div className="stat-item">
                  <div className="stat-label">Toplam Test</div>
                  <div className="stat-value">{stats.totalTests}</div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">Ortalama Ping</div>
                  <div className="stat-value">{stats.averagePing} ms</div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">Ortalama İndirme</div>
                  <div className="stat-value">{stats.averageDownload.toFixed(2)} Mbps</div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">Ortalama Yükleme</div>
                  <div className="stat-value">{stats.averageUpload.toFixed(2)} Mbps</div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">En İyi Ping</div>
                  <div className="stat-value" style={{ color: '#10b981' }}>{stats.bestPing} ms</div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">En İyi İndirme</div>
                  <div className="stat-value" style={{ color: '#10b981' }}>{stats.bestDownload.toFixed(2)} Mbps</div>
                </div>
              </div>
            </div>
          )}

          {/* Test History */}
          {testHistory.length > 0 && (
            <div className="history-container">
              <button
                className="history-toggle-btn"
                onClick={() => setShowHistory(!showHistory)}
              >
                {showHistory ? '▼' : '▶'} Test Geçmişi ({testHistory.length})
              </button>
              {showHistory && (
                <div className="history-list">
                  {testHistory.map((test) => (
                    <div key={test.id} className="history-item">
                      <div className="history-date">{formatDate(test.timestamp)}</div>
                      <div className="history-metrics">
                        <span>Ping: {test.ping}ms</span>
                        {test.jitter && <span>Jitter: {test.jitter}ms</span>}
                        <span>↓ {test.downloadSpeed.toFixed(2)} Mbps</span>
                        <span>↑ {test.uploadSpeed.toFixed(2)} Mbps</span>
                        {test.qualityScore && (
                          <span style={{ color: getQualityColor(test.qualityScore) }}>
                            Skor: {test.qualityScore}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="speed-test-info">
            <p>
              <strong>Not:</strong> Bu gerçek bir hız testidir. 
              Test sırasında internet bağlantınızın stabil olması önerilir.
            </p>
            <p>
              Test, ping ölçümü, jitter, paket kaybı, indirme hızı ve yükleme hızını gerçek veri transferi ile ölçer.
            </p>
          </div>
        </div>
      </div>

      {/* Results Modal */}
      {showResultsModal && downloadSpeed !== null && (
        <div className="results-modal-overlay" onClick={() => setShowResultsModal(false)}>
          <div className="results-modal" onClick={(e) => e.stopPropagation()}>
            <button 
              className="results-modal-close"
              onClick={() => setShowResultsModal(false)}
            >
              ×
            </button>
            
            <h2 className="results-modal-title">İnternet Hız Testi</h2>
            
            <div className="results-modal-content">
              <div className="results-row">
                <div className="result-item">
                  <div className="result-label">İndirme</div>
                  <div className="result-value">{downloadSpeed.toFixed(1)}</div>
                  <div className="result-unit">Mb/sn. indirme</div>
                </div>
                
                <div className="result-item">
                  <div className="result-label">Yükleme</div>
                  <div className="result-value">{uploadSpeed?.toFixed(1) || '--'}</div>
                  <div className="result-unit">Mb/sn. yükleme</div>
                </div>
              </div>

              <div className="results-details">
                <div className="result-detail">
                  <span className="detail-label">Gecikme:</span>
                  <span className="detail-value">{ping} ms.</span>
                </div>
                {lastTestResult?.serverLocation && (
                  <div className="result-detail">
                    <span className="detail-label">Sunucu:</span>
                    <span className="detail-value">{lastTestResult.serverLocation}</span>
                  </div>
                )}
              </div>

              {(() => {
                const message = getConnectionMessage();
                return message && (
                  <div className="connection-message">
                    <p className="connection-title">{message.title}</p>
                    <p className="connection-description">{message.description}</p>
                  </div>
                );
              })()}

              {/* Share Buttons */}
              <div className="share-buttons">
                <h3 className="share-title">Paylaş</h3>
                <div className="share-buttons-grid">
                  <button
                    className="share-btn twitter"
                    onClick={() => lastTestResult && ShareService.shareToTwitter(lastTestResult)}
                    title="Twitter'da Paylaş"
                  >
                    🐦 Twitter
                  </button>
                  <button
                    className="share-btn facebook"
                    onClick={() => lastTestResult && ShareService.shareToFacebook(lastTestResult)}
                    title="Facebook'ta Paylaş"
                  >
                    📘 Facebook
                  </button>
                  <button
                    className="share-btn clipboard"
                    onClick={async () => {
                      if (lastTestResult) {
                        const success = await ShareService.copyToClipboard(lastTestResult);
                        if (success) {
                          alert('Sonuçlar panoya kopyalandı!');
                        }
                      }
                    }}
                    title="Panoya Kopyala"
                  >
                    📋 Kopyala
                  </button>
                  {typeof navigator !== 'undefined' && 'share' in navigator && (
                    <button
                      className="share-btn native"
                      onClick={async () => {
                        if (lastTestResult) {
                          await ShareService.shareNative(lastTestResult);
                        }
                      }}
                      title="Paylaş"
                    >
                      📤 Paylaş
                    </button>
                  )}
                </div>
              </div>

              {/* Export Buttons */}
              <div className="export-buttons">
                <h3 className="export-title">Dışa Aktar</h3>
                <div className="export-buttons-grid">
                  <button
                    className="btn btn-secondary"
                    onClick={async () => {
                      const csv = await ExportService.exportSpeedTestsToCSV();
                      ExportService.downloadCSV(csv, `hiz-testi-${new Date().toISOString().split('T')[0]}.csv`);
                    }}
                  >
                    📊 CSV İndir
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => ExportService.generatePDFReport('speed-test')}
                  >
                    📄 PDF Rapor
                  </button>
                </div>
              </div>

              <div className="results-modal-actions">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowResultsModal(false)}
                >
                  Kapat
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setShowResultsModal(false);
                    runSpeedTest();
                  }}
                >
                  Tekrar Test Et
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}





