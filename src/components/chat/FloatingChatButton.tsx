import { useState, useEffect } from 'react';
import { RobotAvatar } from './RobotAvatar';
import './FloatingChatButton.css';

interface FloatingChatButtonProps {
  onClick: () => void;
}

export function FloatingChatButton({ onClick }: FloatingChatButtonProps) {
  const [showGreeting, setShowGreeting] = useState(false);
  const [greetingVisible, setGreetingVisible] = useState(false);

  useEffect(() => {
    // 3 saniye sonra selamlama mesajını göster
    const timer = setTimeout(() => {
      setShowGreeting(true);
      // Animasyon için kısa bir gecikme
      setTimeout(() => {
        setGreetingVisible(true);
      }, 100);
    }, 3000);

    // 8 saniye sonra selamlama mesajını gizle
    const hideTimer = setTimeout(() => {
      setGreetingVisible(false);
      setTimeout(() => {
        setShowGreeting(false);
      }, 500); // Animasyon süresi
    }, 8000);

    return () => {
      clearTimeout(timer);
      clearTimeout(hideTimer);
    };
  }, []);

  return (
    <div className="chat-bubble-container">
      {showGreeting && (
        <div className={`chat-greeting-bubble ${greetingVisible ? 'visible' : ''}`}>
          <div className="greeting-content">
            <div className="greeting-text">
              <div className="greeting-message">
                Merhaba! Ben CheckNet sohbet botuyum 👋
              </div>
              <div className="greeting-submessage">
                Size nasıl yardımcı olabilirim?
              </div>
            </div>
          </div>
          <div className="greeting-close" onClick={() => {
            setGreetingVisible(false);
            setTimeout(() => setShowGreeting(false), 500);
          }}>
            ✕
          </div>
        </div>
      )}
      <div className="chat-bubble-tooltip">
        Sorularınız için tıklayın!
      </div>
      <button
        className="chat-bubble-button"
        onClick={onClick}
        aria-label="Chatbot'u aç"
      >
        <div className="chat-bubble-avatar">
          <RobotAvatar size={52} animated={true} />
        </div>
        <div className="chat-bubble-badge">💬</div>
      </button>
    </div>
  );
}


