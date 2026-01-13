import { SEO } from '../components/layout/SEO';
import './PrivacyPolicyPage.css';

export function PrivacyPolicyPage() {
  return (
    <>
      <SEO 
        title="Gizlilik Politikası"
        description="CheckNet gizlilik politikası. Veri toplama, kullanım, saklama ve KVKK uyumluluğu hakkında bilgiler."
      />
      <div className="page-container">
      <div className="container">
        <div className="privacy-header">
          <h1 className="section-title">Gizlilik Politikası</h1>
          <p className="privacy-updated">Son Güncelleme: 2024</p>
        </div>

        <div className="privacy-content">
          <section className="privacy-section">
            <h2 className="privacy-section-title">1. Genel Bilgiler</h2>
            <p className="privacy-text">
              CheckNet ("biz", "bizim", "platform") olarak, kullanıcılarımızın gizliliğini korumayı 
              taahhüt ediyoruz. Bu Gizlilik Politikası, CheckNet platformunu kullanırken toplanan, 
              kullanılan ve korunan kişisel bilgileriniz hakkında bilgi vermektedir.
            </p>
            <p className="privacy-text">
              Bu politikayı kabul ederek, bilgilerinizin bu politika kapsamında işlenmesini kabul 
              etmiş olursunuz.
            </p>
          </section>

          <section className="privacy-section">
            <h2 className="privacy-section-title">2. Toplanan Bilgiler</h2>
            <h3 className="privacy-subtitle">2.1. Otomatik Toplanan Bilgiler</h3>
            <ul className="privacy-list">
              <li><strong>IP Adresi:</strong> Kesinti bildirimlerinde otomatik olarak algılanır ve bölgesel analiz için kullanılır.</li>
              <li><strong>Cihaz Bilgileri:</strong> Tarayıcı türü, işletim sistemi ve cihaz bilgileri.</li>
              <li><strong>Kullanım Verileri:</strong> Platform kullanım istatistikleri ve analitik veriler.</li>
            </ul>

            <h3 className="privacy-subtitle">2.2. Kullanıcı Tarafından Sağlanan Bilgiler</h3>
            <ul className="privacy-list">
              <li><strong>Kesinti Bildirimleri:</strong> ISP, il, ilçe bilgileri.</li>
              <li><strong>Hız Testi Sonuçları:</strong> Test sonuçları yerel olarak saklanır.</li>
              <li><strong>Bildirim Tercihleri:</strong> Favori ISS ve servis türü tercihleri.</li>
            </ul>
          </section>

          <section className="privacy-section">
            <h2 className="privacy-section-title">3. Bilgilerin Kullanımı</h2>
            <p className="privacy-text">
              Toplanan bilgiler aşağıdaki amaçlar için kullanılır:
            </p>
            <ul className="privacy-list">
              <li>Kesinti analizi ve bölgesel sorun tespiti</li>
              <li>Platform iyileştirmeleri ve geliştirmeleri</li>
              <li>Kullanıcı deneyimi optimizasyonu</li>
              <li>İstatistiksel analizler ve raporlama</li>
              <li>Bildirim hizmetleri (izin verildiğinde)</li>
            </ul>
          </section>

          <section className="privacy-section">
            <h2 className="privacy-section-title">4. Veri Saklama ve Güvenlik</h2>
            <h3 className="privacy-subtitle">4.1. Veri Saklama</h3>
            <p className="privacy-text">
              Tüm veriler KVKK (Kişisel Verilerin Korunması Kanunu) uyumlu olarak saklanır. 
              Verileriniz yerel olarak (IndexedDB) ve güvenli sunucularda şifrelenmiş olarak tutulur.
            </p>

            <h3 className="privacy-subtitle">4.2. Veri Güvenliği</h3>
            <p className="privacy-text">
              Verilerinizin güvenliği için endüstri standardı şifreleme ve güvenlik önlemleri kullanıyoruz. 
              Ancak, internet üzerinden veri aktarımının %100 güvenli olmadığını unutmayın.
            </p>
          </section>

          <section className="privacy-section">
            <h2 className="privacy-section-title">5. Veri Paylaşımı</h2>
            <p className="privacy-text">
              Kişisel bilgileriniz üçüncü taraflarla paylaşılmaz. Ancak, aşağıdaki durumlarda bilgileriniz 
              paylaşılabilir:
            </p>
            <ul className="privacy-list">
              <li>Yasal zorunluluklar gereği</li>
              <li>Platform güvenliğini korumak için</li>
              <li>Kullanıcı izni ile anonimleştirilmiş istatistiksel veriler</li>
            </ul>
          </section>

          <section className="privacy-section">
            <h2 className="privacy-section-title">6. Kullanıcı Hakları</h2>
            <p className="privacy-text">
              KVKK kapsamında aşağıdaki haklara sahipsiniz:
            </p>
            <ul className="privacy-list">
              <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme</li>
              <li>İşlenmişse bilgi talep etme</li>
              <li>İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme</li>
              <li>Yurt içinde veya yurt dışında aktarıldığı üçüncü tarafları bilme</li>
              <li>Eksik veya yanlış işlenmişse düzeltilmesini isteme</li>
              <li>KVKK'da öngörülen şartlar çerçevesinde silinmesini veya yok edilmesini isteme</li>
              <li>Düzeltme, silme ve yok edilme işlemlerinin aktarıldığı üçüncü taraflara bildirilmesini isteme</li>
              <li>İşlenmesine itiraz etme</li>
              <li>Zarara uğraması halinde zararın giderilmesini talep etme</li>
            </ul>
          </section>

          <section className="privacy-section">
            <h2 className="privacy-section-title">7. Çerezler</h2>
            <p className="privacy-text">
              Platform, kullanıcı deneyimini iyileştirmek için çerezler kullanır. Çerezler, tarayıcı 
              ayarlarınızdan yönetilebilir.
            </p>
          </section>

          <section className="privacy-section">
            <h2 className="privacy-section-title">8. Değişiklikler</h2>
            <p className="privacy-text">
              Bu Gizlilik Politikası zaman zaman güncellenebilir. Önemli değişiklikler kullanıcılara 
              bildirilecektir. Güncel politika her zaman bu sayfada yayınlanır.
            </p>
          </section>

          <section className="privacy-section">
            <h2 className="privacy-section-title">9. İletişim</h2>
            <p className="privacy-text">
              Gizlilik politikası hakkında sorularınız için:
            </p>
            <ul className="privacy-list">
              <li><strong>E-posta:</strong> destek@checknet.com.tr</li>
              <li><strong>İletişim Sayfası:</strong> <a href="/contact">/contact</a></li>
            </ul>
          </section>
        </div>
      </div>
      </div>
    </>
  );
}
