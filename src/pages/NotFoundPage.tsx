import { Link } from 'react-router-dom';
import { SEO } from '../components/layout/SEO';
import './NotFoundPage.css';

export function NotFoundPage() {
  return (
    <>
      <SEO 
        title="Sayfa Bulunamadı - 404"
        description="Aradığınız sayfa mevcut değil veya taşınmış olabilir."
      />
      <div className="page-container not-found-page">
      <div className="container">
        <div className="not-found-content">
          <div className="not-found-icon">🔍</div>
          <h1 className="not-found-title">404</h1>
          <h2 className="not-found-subtitle">Sayfa Bulunamadı</h2>
          <p className="not-found-description">
            Aradığınız sayfa mevcut değil veya taşınmış olabilir.
          </p>
          <div className="not-found-actions">
            <Link to="/" className="btn btn-primary">
              Ana Sayfaya Dön
            </Link>
            <Link to="/map" className="btn btn-secondary">
              Haritayı Görüntüle
            </Link>
          </div>
          <div className="not-found-links">
            <Link to="/speed-test">Hız Testi</Link>
            <Link to="/history">Geçmiş</Link>
            <Link to="/isp-comparison">ISS Karşılaştırma</Link>
            <Link to="/announcements">Duyurular</Link>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}
