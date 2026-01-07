import { useState, useEffect } from 'react';
import { IPService } from '../../services/ipService';
import { RateLimitService } from '../../services/rateLimitService';
import { OutageService } from '../../services/outageService';
import { provinces, isps } from '../../data/provinces';
import { ISP } from '../../types';
import './ReportModal.css';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ReportModal({ isOpen, onClose }: ReportModalProps) {
  const [isp, setISP] = useState<ISP>('Türk Telekom');
  const [province, setProvince] = useState('');
  const [district, setDistrict] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [ipAddress, setIPAddress] = useState<string | null>(null);
  const [rateLimitTime, setRateLimitTime] = useState<number | null>(null);

  const selectedProvinceData = provinces.find(p => p.name === province);
  const availableDistricts = selectedProvinceData?.districts || [];

  useEffect(() => {
    if (isOpen) {
      loadIPAddress();
      checkRateLimit();
    } else {
      // Reset form when modal closes
      setISP('Türk Telekom');
      setProvince('');
      setDistrict('');
      setError('');
      setSuccess(false);
      setIPAddress(null);
      setRateLimitTime(null);
    }
  }, [isOpen]);

  const loadIPAddress = async () => {
    const ip = await IPService.getIPAddress();
    setIPAddress(ip);
  };

  const checkRateLimit = async () => {
    if (!ipAddress) {
      const ip = await IPService.getIPAddress();
      if (ip) {
        const canReport = await RateLimitService.canReport(ip);
        if (!canReport) {
          const timeRemaining = await RateLimitService.getTimeUntilNextReport(ip);
          setRateLimitTime(timeRemaining);
        }
      }
    } else {
      const canReport = await RateLimitService.canReport(ipAddress);
      if (!canReport) {
        const timeRemaining = await RateLimitService.getTimeUntilNextReport(ipAddress);
        setRateLimitTime(timeRemaining);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      // Get IP address
      let ip = ipAddress;
      if (!ip) {
        ip = await IPService.getIPAddress();
        if (!ip) {
          throw new Error('IP adresi alınamadı. Lütfen internet bağlantınızı kontrol edin.');
        }
        setIPAddress(ip);
      }

      // Check rate limit
      const canReport = await RateLimitService.canReport(ip);
      if (!canReport) {
        const timeRemaining = await RateLimitService.getTimeUntilNextReport(ip);
        const minutes = Math.ceil(timeRemaining / (60 * 1000));
        throw new Error(`Çok sık bildirim gönderiyorsunuz. Lütfen ${minutes} dakika sonra tekrar deneyin.`);
      }

      // Validate form
      if (!province || !district) {
        throw new Error('Lütfen tüm alanları doldurun.');
      }

      // Save report
      await OutageService.saveReport({
        ipAddress: ip,
        isp,
        province,
        district,
        timestamp: Date.now()
      });

      // Record rate limit
      await RateLimitService.recordReport(ip);

      // Try to sync if online
      if (navigator.onLine) {
        OutageService.syncReports();
      }

      setSuccess(true);
      
      // Close modal after 2 seconds
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const formatTimeRemaining = (ms: number) => {
    const minutes = Math.ceil(ms / (60 * 1000));
    return `${minutes} dakika`;
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Kesinti Bildir</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="report-form">
          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          {success && (
            <div className="alert alert-success">
              Bildiriminiz başarıyla kaydedildi! Teşekkürler.
            </div>
          )}

          {rateLimitTime !== null && rateLimitTime > 0 && (
            <div className="alert alert-warning">
              Çok sık bildirim gönderiyorsunuz. Lütfen {formatTimeRemaining(rateLimitTime)} sonra tekrar deneyin.
            </div>
          )}

          <div className="form-group">
            <label className="form-label">IP Adresi (Otomatik)</label>
            <input
              type="text"
              className="form-input"
              value={ipAddress || 'Yükleniyor...'}
              disabled
            />
            <small className="form-help">
              IP adresiniz otomatik olarak algılanmaktadır.
            </small>
          </div>

          <div className="form-group">
            <label className="form-label">İnternet Servis Sağlayıcı (ISS)</label>
            <select
              className="form-select"
              value={isp}
              onChange={(e) => setISP(e.target.value as ISP)}
              required
            >
              {isps.map(ispOption => (
                <option key={ispOption} value={ispOption}>
                  {ispOption}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">İl</label>
            <select
              className="form-select"
              value={province}
              onChange={(e) => {
                setProvince(e.target.value);
                setDistrict(''); // Reset district when province changes
              }}
              required
            >
              <option value="">İl Seçin</option>
              {provinces.map(p => (
                <option key={p.code} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">İlçe</label>
            <select
              className="form-select"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              required
              disabled={!province}
            >
              <option value="">İlçe Seçin</option>
              {availableDistricts.map(d => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              İptal
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || rateLimitTime !== null}
            >
              {loading ? 'Gönderiliyor...' : 'Bildir'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}





