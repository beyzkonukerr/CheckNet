import { SEO } from '../components/layout/SEO';
import './AboutPage.css';

export function AboutPage() {
  return (
    <>
      <SEO 
        title="Hakkında"
        description="CheckNet hakkında bilgiler. Proje özellikleri, teknoloji stack'i ve versiyon bilgileri."
      />
      <div className="page-container">
      <div className="container">
        <div className="about-header">
          <h1 className="section-title">Hakkında</h1>
          <p className="about-subtitle">CheckNet - İnternet Kesinti Analiz Platformu</p>
        </div>

        <div className="about-content">
          <section className="about-section">
            <h2 className="about-section-title">Proje Hakkında</h2>
            <p className="about-text">
              CheckNet, Türkiye genelinde internet kesintilerini analiz eden ve kullanıcı bildirimleriyle 
              bölgesel mi kişisel mi olduğunu istatistiksel olarak gösteren profesyonel bir web platformudur.
            </p>
            <p className="about-text">
              Platform, kullanıcıların internet kesintilerini bildirmesine olanak tanır ve bu verileri 
              analiz ederek bölgesel sorunları tespit eder. Ayrıca ISS karşılaştırması, hız testi, 
              kesinti haritası ve gerçek zamanlı bildirimler gibi özellikler sunar.
            </p>
          </section>

          <section className="about-section">
            <h2 className="about-section-title">Özellikler</h2>
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">🌐</div>
                <h3 className="feature-title">Offline-First</h3>
                <p className="feature-description">
                  İnternet bağlantısı olmasa bile çalışır. Veriler yerel olarak saklanır ve bağlantı 
                  geldiğinde otomatik senkronize edilir.
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">📍</div>
                <h3 className="feature-title">Otomatik IP Algılama</h3>
                <p className="feature-description">
                  Kullanıcıdan IP istenmez, sistem otomatik algılar. Güvenli ve kullanıcı dostu.
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">🗺️</div>
                <h3 className="feature-title">İnteraktif Harita</h3>
                <p className="feature-description">
                  Türkiye haritası üzerinde kesintileri görselleştirin. Marker ve ısı haritası görünümleri.
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">📊</div>
                <h3 className="feature-title">Detaylı İstatistikler</h3>
                <p className="feature-description">
                  Grafikler ve analizlerle kesinti verilerini inceleyin. ISS karşılaştırması yapın.
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">🔄</div>
                <h3 className="feature-title">Otomatik Senkronizasyon</h3>
                <p className="feature-description">
                  İnternet gelince otomatik veri gönderimi. Background sync ile arka planda çalışır.
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">📢</div>
                <h3 className="feature-title">ISS Duyuruları</h3>
                <p className="feature-description">
                  ISS'lerden gelen arıza duyurularını görüntüleyin ve filtreleyin.
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">⚡</div>
                <h3 className="feature-title">PWA Desteği</h3>
                <p className="feature-description">
                  Mobil ve masaüstünde native app deneyimi. Offline çalışma ve push bildirimleri.
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">🔒</div>
                <h3 className="feature-title">KVKK Uyumlu</h3>
                <p className="feature-description">
                  Tüm veriler KVKK uyumlu olarak saklanır. Kişisel bilgiler şifrelenir.
                </p>
              </div>
            </div>
          </section>

          <section className="about-section">
            <h2 className="about-section-title">Teknolojiler</h2>
            <div className="tech-stack">
              <div className="tech-item">
                <strong>Frontend:</strong> React 18, TypeScript, Vite
              </div>
              <div className="tech-item">
                <strong>Harita:</strong> Leaflet, React-Leaflet
              </div>
              <div className="tech-item">
                <strong>Grafikler:</strong> Chart.js, React-Chartjs-2
              </div>
              <div className="tech-item">
                <strong>Veritabanı:</strong> IndexedDB (Dexie)
              </div>
              <div className="tech-item">
                <strong>PWA:</strong> Workbox, Service Worker
              </div>
              <div className="tech-item">
                <strong>Stil:</strong> CSS3, CSS Variables, Dark Mode
              </div>
            </div>
          </section>

          <section className="about-section">
            <h2 className="about-section-title">Versiyon Bilgisi</h2>
            <div className="version-info">
              <div className="version-item">
                <span className="version-label">Versiyon:</span>
                <span className="version-value">1.0.0</span>
              </div>
              <div className="version-item">
                <span className="version-label">Son Güncelleme:</span>
                <span className="version-value">2024</span>
              </div>
              <div className="version-item">
                <span className="version-label">Lisans:</span>
                <span className="version-value">MIT</span>
              </div>
            </div>
          </section>

          <section className="about-section">
            <h2 className="about-section-title">Katkıda Bulunun</h2>
            <p className="about-text">
              CheckNet açık kaynak bir projedir. Katkılarınızı bekliyoruz! Hata bildirimi, özellik önerisi 
              veya kod katkısı için bizimle iletişime geçebilirsiniz.
            </p>
            <div className="about-actions">
              <a href="/contact" className="btn btn-primary">
                İletişime Geç
              </a>
              <a href="/help" className="btn btn-secondary">
                Yardım Al
              </a>
            </div>
          </section>
        </div>
      </div>
      </div>
    </>
  );
}
