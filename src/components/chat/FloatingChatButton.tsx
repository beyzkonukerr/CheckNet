import { RobotAvatar } from './RobotAvatar';
import './FloatingChatButton.css';

interface FloatingChatButtonProps {
  onClick: () => void;
}

export function FloatingChatButton({ onClick }: FloatingChatButtonProps) {
  return (
    <div className="chat-bubble-container">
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


