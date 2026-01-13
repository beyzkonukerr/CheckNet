import { useState } from 'react';
import { SEO } from '../components/layout/SEO';
import './HelpPage.css';

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

const faqCategories = [
  'Genel',
  'Kesinti Bildirme',
  'Hız Testi',
  'Harita',
  'Bildirimler',
  'Teknik',
];

const faqData: FAQItem[] = [
  {
    category: 'Genel',
    question: 'CheckNet nedir?',
    answer: 'CheckNet, Türkiye genelinde internet kesintilerini analiz eden ve kullanıcı bildirimleriyle bölgesel mi kişisel mi olduğunu istatistiksel olarak gösteren profesyonel bir web platformudur.',
  },
  {
    category: 'Genel',
    question: 'CheckNet ücretsiz mi?',
    answer: 'Evet, CheckNet tamamen ücretsizdir. Tüm özelliklerini ücretsiz olarak kullanabilirsiniz.',
  },
  {
    category: 'Kesinti Bildirme',
    question: 'Kesinti nasıl bildirilir?',
    answer: 'Sağ alttaki "Kesinti Bildir" butonuna tıklayarak internet kesintinizi bildirebilirsiniz. IP adresiniz otomatik algılanır, sadece ISS, il ve ilçe bilgilerinizi seçmeniz yeterli.',
  },
  {
    category: 'Kesinti Bildirme',
    question: 'IP adresim neden otomatik algılanıyor?',
    answer: 'Güvenlik ve kullanıcı deneyimi için IP adresiniz otomatik olarak algılanır. Bu sayede manuel giriş yapmanıza gerek kalmaz.',
  },
  {
    category: 'Hız Testi',
    question: 'Hız testi nasıl yapılır?',
    answer: 'Üst menüden "Hız Testi" sayfasına gidin ve "Test Başlat" butonuna tıklayın. Sistem otomatik olarak ping, indirme ve yükleme hızlarınızı ölçecektir.',
  },
  {
    category: 'Hız Testi',
    question: 'Hız testi sonuçları doğru mu?',
    answer: 'Hız testi sonuçları yaklaşık değerlerdir. Gerçek hızınız ağ yükü, sunucu konumu ve diğer faktörlere bağlı olarak değişebilir.',
  },
  {
    category: 'Harita',
    question: 'Haritada kesintileri nasıl görürüm?',
    answer: '"Kesinti Haritası" sayfasında Türkiye genelindeki internet kesintilerini görselleştirebilirsiniz. Harita üzerindeki işaretlere tıklayarak detaylı bilgi alabilirsiniz.',
  },
  {
    category: 'Harita',
    question: 'Haritada marker ve ısı haritası arasındaki fark nedir?',
    answer: 'Marker görünümünde her kesinti ayrı bir işaret olarak gösterilir. Isı haritası görünümünde ise kesinti yoğunluğu renklerle gösterilir.',
  },
  {
    category: 'Bildirimler',
    question: 'Bildirimler nasıl aktif edilir?',
    answer: 'Ana sayfada "Favori hizmetlerin sorun yaşadığında seni bilgilendiririz" bölümünden favori ISS\'lerinizi ve servis türlerinizi seçebilirsiniz.',
  },
  {
    category: 'Bildirimler',
    question: 'Bildirimler neden gelmiyor?',
    answer: 'Öncelikle tarayıcınızın bildirim izinlerini kontrol edin. Ayrıca bildirim tercihlerinizin aktif olduğundan ve favori ISS\'lerinizin seçili olduğundan emin olun.',
  },
  {
    category: 'Teknik',
    question: 'Verilerim güvende mi?',
    answer: 'Evet, tüm verileriniz KVKK uyumlu olarak saklanır. Kişisel bilgileriniz şifrelenir ve sadece analiz amaçlı kullanılır.',
  },
  {
    category: 'Teknik',
    question: 'Offline çalışabilir miyim?',
    answer: 'Evet, CheckNet offline-first bir uygulamadır. İnternet bağlantınız olmasa bile kesinti bildirebilir ve verilerinizi görüntüleyebilirsiniz. Bağlantı geldiğinde veriler otomatik senkronize edilir.',
  },
  {
    category: 'Teknik',
    question: 'Verilerimi nasıl dışa aktarabilirim?',
    answer: 'Ayarlar sayfasından verilerinizi CSV formatında dışa aktarabilirsiniz. Kesinti raporları ve hız testi sonuçlarını ayrı ayrı veya birlikte indirebilirsiniz.',
  },
];

export function HelpPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('Genel');
  const [openItems, setOpenItems] = useState<Set<number>>(new Set());

  const filteredFAQs = selectedCategory === 'Tümü'
    ? faqData
    : faqData.filter(faq => faq.category === selectedCategory);

  const toggleItem = (index: number) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(index)) {
      newOpenItems.delete(index);
    } else {
      newOpenItems.add(index);
    }
    setOpenItems(newOpenItems);
  };

  return (
    <>
      <SEO 
        title="Yardım ve SSS"
        description="Sık sorulan sorular ve kullanım kılavuzu. CheckNet platformunu nasıl kullanacağınızı öğrenin."
      />
      <div className="page-container">
        <div className="container">
          <div className="help-header">
            <h1 className="section-title">Yardım ve SSS</h1>
          <p className="help-description">
            Sık sorulan sorular ve kullanım kılavuzu
          </p>
        </div>

        <div className="help-content">
          <div className="help-categories">
            <h2 className="categories-title">Kategoriler</h2>
            <div className="categories-list">
              {faqCategories.map((category) => (
                <button
                  key={category}
                  className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(category)}
                  type="button"
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="help-faq">
            <h2 className="faq-title">
              {selectedCategory === 'Tümü' ? 'Tüm Sorular' : `${selectedCategory} Soruları`}
            </h2>
            <div className="faq-list">
              {filteredFAQs.map((faq, index) => (
                <div key={index} className="faq-item">
                  <button
                    className={`faq-question ${openItems.has(index) ? 'open' : ''}`}
                    onClick={() => toggleItem(index)}
                    type="button"
                  >
                    <span>{faq.question}</span>
                    <span className="faq-icon">{openItems.has(index) ? '−' : '+'}</span>
                  </button>
                  {openItems.has(index) && (
                    <div className="faq-answer">
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="help-contact">
          <h2 className="contact-title">Hala yardıma mı ihtiyacınız var?</h2>
          <p className="contact-description">
            Sorularınız için bizimle iletişime geçebilir veya chatbot\'u kullanabilirsiniz.
          </p>
          <div className="contact-actions">
            <a href="/contact" className="btn btn-primary">
              İletişime Geç
            </a>
            <button
              className="btn btn-secondary"
              onClick={() => {
                const chatButton = document.querySelector('.chat-bubble-button') as HTMLElement;
                chatButton?.click();
              }}
              type="button"
            >
              Chatbot\'u Aç
            </button>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}
