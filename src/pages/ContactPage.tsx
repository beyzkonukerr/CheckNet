import { useState } from 'react';
import { SEO } from '../components/layout/SEO';
import { useToastContext } from '../contexts/ToastContext';
import './ContactPage.css';

export function ContactPage() {
  const toast = useToastContext();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    setSubmitting(false);
    setSubmitted(true);
    setFormData({ name: '', email: '', subject: '', message: '' });
    toast.success('Mesajınız başarıyla gönderildi! En kısa sürede size dönüş yapacağız.');

    setTimeout(() => {
      setSubmitted(false);
    }, 5000);
  };

  return (
    <>
      <SEO 
        title="İletişim"
        description="Sorularınız, önerileriniz veya geri bildirimleriniz için bizimle iletişime geçin."
      />
      <div className="page-container">
        <div className="container">
          <div className="contact-header">
            <h1 className="section-title">İletişim</h1>
          <p className="contact-description">
            Sorularınız, önerileriniz veya geri bildirimleriniz için bizimle iletişime geçin.
          </p>
        </div>

        <div className="contact-content">
          <div className="contact-info">
            <h2 className="contact-info-title">İletişim Bilgileri</h2>
            <div className="contact-info-items">
              <div className="contact-info-item">
                <div className="contact-info-icon">📧</div>
                <div className="contact-info-content">
                  <h3 className="contact-info-label">E-posta</h3>
                  <p className="contact-info-value">destek@checknet.com.tr</p>
                </div>
              </div>
              <div className="contact-info-item">
                <div className="contact-info-icon">💬</div>
                <div className="contact-info-content">
                  <h3 className="contact-info-label">Chatbot</h3>
                  <p className="contact-info-value">Sağ alttaki chatbot butonunu kullanın</p>
                </div>
              </div>
              <div className="contact-info-item">
                <div className="contact-info-icon">⏰</div>
                <div className="contact-info-content">
                  <h3 className="contact-info-label">Yanıt Süresi</h3>
                  <p className="contact-info-value">24-48 saat içinde yanıt veriyoruz</p>
                </div>
              </div>
            </div>

            <div className="contact-help">
              <h3 className="contact-help-title">Hızlı Yardım</h3>
              <div className="contact-help-links">
                <a href="/help" className="contact-help-link">
                  📚 Yardım ve SSS
                </a>
                <a href="/about" className="contact-help-link">
                  ℹ️ Hakkında
                </a>
                <a href="/privacy" className="contact-help-link">
                  🔒 Gizlilik Politikası
                </a>
                <a href="/terms" className="contact-help-link">
                  📄 Kullanım Şartları
                </a>
              </div>
            </div>
          </div>

          <div className="contact-form-container">
            <h2 className="contact-form-title">Bize Ulaşın</h2>
            {submitted ? (
              <div className="contact-success">
                <div className="success-icon">✓</div>
                <h3 className="success-title">Mesajınız Gönderildi!</h3>
                <p className="success-message">
                  Mesajınızı aldık. En kısa sürede size dönüş yapacağız.
                </p>
              </div>
            ) : (
              <form className="contact-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="name" className="form-label">
                    Ad Soyad <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    className="form-input"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Adınız ve soyadınız"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email" className="form-label">
                    E-posta <span className="required">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    className="form-input"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="ornek@email.com"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="subject" className="form-label">
                    Konu <span className="required">*</span>
                  </label>
                  <select
                    id="subject"
                    name="subject"
                    className="form-input"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Konu seçin</option>
                    <option value="support">Teknik Destek</option>
                    <option value="bug">Hata Bildirimi</option>
                    <option value="feature">Özellik Önerisi</option>
                    <option value="feedback">Geri Bildirim</option>
                    <option value="other">Diğer</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="message" className="form-label">
                    Mesaj <span className="required">*</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    className="form-input form-textarea"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={6}
                    placeholder="Mesajınızı buraya yazın..."
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-submit"
                  disabled={submitting}
                >
                  {submitting ? 'Gönderiliyor...' : 'Gönder'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
      </div>
    </>
  );
}
