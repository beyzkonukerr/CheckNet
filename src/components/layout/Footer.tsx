import { Link } from 'react-router-dom';
import './Footer.css';

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3 className="footer-title">Özellikler</h3>
          <ul className="footer-features">
            <li>🌐 Offline Çalışma</li>
            <li>📍 Otomatik IP Algılama</li>
            <li>📊 Bölgesel Analiz</li>
            <li>🔒 Güvenli Veri Saklama</li>
            <li>⚡ Gerçek Zamanlı Senkronizasyon</li>
          </ul>
        </div>
        
        <div className="footer-section">
          <h3 className="footer-title">CheckNet</h3>
          <p className="footer-description">
            Türkiye genelinde internet kesintilerini analiz eden, 
            kullanıcı bildirimleriyle bölgesel mi kişisel mi olduğunu 
            istatistiksel olarak gösteren profesyonel platform.
          </p>
        </div>

        <div className="footer-section">
          <h3 className="footer-title">Bağlantılar</h3>
          <ul className="footer-links">
            <li><Link to="/help">Yardım</Link></li>
            <li><Link to="/about">Hakkında</Link></li>
            <li><Link to="/contact">İletişim</Link></li>
            <li><Link to="/settings">Ayarlar</Link></li>
            <li><Link to="/notifications">Bildirim Geçmişi</Link></li>
            <li><Link to="/privacy">Gizlilik Politikası</Link></li>
            <li><Link to="/terms">Kullanım Şartları</Link></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p className="footer-copyright">
          © 2024 CheckNet. Tüm hakları saklıdır.
        </p>
      </div>
    </footer>
  );
}





