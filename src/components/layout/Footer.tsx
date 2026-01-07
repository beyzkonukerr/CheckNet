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
          <h3 className="footer-title">İletişim</h3>
          <p className="footer-text">
            Sorularınız için bizimle iletişime geçin.
          </p>
          <p className="footer-copyright">
            © 2024 CheckNet. Tüm hakları saklıdır.
          </p>
        </div>
      </div>
    </footer>
  );
}





