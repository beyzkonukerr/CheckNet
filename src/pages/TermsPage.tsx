import { SEO } from '../components/layout/SEO';
import './TermsPage.css';

export function TermsPage() {
  return (
    <>
      <SEO 
        title="Kullanım Şartları"
        description="CheckNet kullanım şartları. Genel koşullar, kullanıcı sorumlulukları ve hizmet kapsamı."
      />
      <div className="page-container">
      <div className="container">
        <div className="terms-header">
          <h1 className="section-title">Kullanım Şartları</h1>
          <p className="terms-updated">Son Güncelleme: 2024</p>
        </div>

        <div className="terms-content">
          <section className="terms-section">
            <h2 className="terms-section-title">1. Genel Koşullar</h2>
            <p className="terms-text">
              CheckNet platformunu ("Platform") kullanarak, aşağıdaki kullanım şartlarını kabul etmiş 
              olursunuz. Bu şartları kabul etmiyorsanız, lütfen platformu kullanmayın.
            </p>
            <p className="terms-text">
              Platform, Türkiye genelinde internet kesintilerini analiz eden ve kullanıcı bildirimleriyle 
              bölgesel mi kişisel mi olduğunu istatistiksel olarak gösteren bir web uygulamasıdır.
            </p>
          </section>

          <section className="terms-section">
            <h2 className="terms-section-title">2. Kullanıcı Sorumlulukları</h2>
            <h3 className="terms-subtitle">2.1. Doğru Bilgi</h3>
            <p className="terms-text">
              Platformu kullanırken doğru ve güncel bilgiler sağlamak sizin sorumluluğunuzdadır. 
              Yanlış veya yanıltıcı bilgi vermek yasaktır.
            </p>

            <h3 className="terms-subtitle">2.2. Uygun Kullanım</h3>
            <p className="terms-text">Platform aşağıdaki amaçlarla kullanılamaz:</p>
            <ul className="terms-list">
              <li>Yasa dışı faaliyetler</li>
              <li>Başkalarının haklarını ihlal etmek</li>
              <li>Zararlı yazılım yaymak</li>
              <li>Platformun güvenliğini tehdit etmek</li>
              <li>Sahte veya yanıltıcı bildirimler yapmak</li>
            </ul>
          </section>

          <section className="terms-section">
            <h2 className="terms-section-title">3. Hizmet Kapsamı</h2>
            <p className="terms-text">
              Platform aşağıdaki hizmetleri sunar:
            </p>
            <ul className="terms-list">
              <li>Kesinti bildirme ve analiz</li>
              <li>Hız testi</li>
              <li>Kesinti haritası görüntüleme</li>
              <li>ISS karşılaştırma</li>
              <li>İstatistikler ve grafikler</li>
              <li>Bildirim hizmetleri</li>
              <li>ISS duyuruları</li>
            </ul>
            <p className="terms-text">
              Platform, hizmetlerin kesintisiz veya hatasız olacağını garanti etmez. Hizmetler "olduğu 
              gibi" sunulur.
            </p>
          </section>

          <section className="terms-section">
            <h2 className="terms-section-title">4. Fikri Mülkiyet</h2>
            <p className="terms-text">
              Platform ve içeriği (metinler, grafikler, logolar, yazılım vb.) CheckNet'e aittir ve 
              telif hakkı ve diğer fikri mülkiyet yasaları ile korunmaktadır.
            </p>
            <p className="terms-text">
              Platform içeriğini izinsiz kopyalamak, dağıtmak veya kullanmak yasaktır.
            </p>
          </section>

          <section className="terms-section">
            <h2 className="terms-section-title">5. Veri ve Gizlilik</h2>
            <p className="terms-text">
              Platform kullanımı sırasında toplanan veriler, <a href="/privacy">Gizlilik Politikamız</a> 
              kapsamında işlenir. Verilerinizin kullanımı hakkında detaylı bilgi için Gizlilik 
              Politikası sayfasını inceleyiniz.
            </p>
          </section>

          <section className="terms-section">
            <h2 className="terms-section-title">6. Sorumluluk Reddi</h2>
            <p className="terms-text">
              Platform, aşağıdaki durumlarda sorumluluk kabul etmez:
            </p>
            <ul className="terms-list">
              <li>Hizmetlerin geçici veya kalıcı olarak kesilmesi</li>
              <li>Veri kaybı veya bozulması</li>
              <li>Üçüncü taraf hizmetlerindeki sorunlar</li>
              <li>Kullanıcı hatalarından kaynaklanan sorunlar</li>
              <li>Yanlış veya eksik bildirimlerden kaynaklanan sonuçlar</li>
            </ul>
          </section>

          <section className="terms-section">
            <h2 className="terms-section-title">7. Hizmet Değişiklikleri</h2>
            <p className="terms-text">
              CheckNet, platformu herhangi bir zamanda değiştirme, güncelleme veya durdurma hakkını 
              saklı tutar. Önemli değişiklikler kullanıcılara bildirilecektir.
            </p>
          </section>

          <section className="terms-section">
            <h2 className="terms-section-title">8. Hesap İptali</h2>
            <p className="terms-text">
              Platformu kullanmayı bırakabilirsiniz. Verilerinizi silmek için Ayarlar sayfasındaki 
              "Verileri Temizle" özelliğini kullanabilirsiniz.
            </p>
          </section>

          <section className="terms-section">
            <h2 className="terms-section-title">9. Değişiklikler</h2>
            <p className="terms-text">
              Bu Kullanım Şartları zaman zaman güncellenebilir. Önemli değişiklikler kullanıcılara 
              bildirilecektir. Güncel şartlar her zaman bu sayfada yayınlanır.
            </p>
          </section>

          <section className="terms-section">
            <h2 className="terms-section-title">10. Uygulanacak Hukuk</h2>
            <p className="terms-text">
              Bu Kullanım Şartları Türkiye Cumhuriyeti yasalarına tabidir. Herhangi bir uyuşmazlık 
              durumunda Türkiye mahkemeleri yetkilidir.
            </p>
          </section>

          <section className="terms-section">
            <h2 className="terms-section-title">11. İletişim</h2>
            <p className="terms-text">
              Kullanım şartları hakkında sorularınız için:
            </p>
            <ul className="terms-list">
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
