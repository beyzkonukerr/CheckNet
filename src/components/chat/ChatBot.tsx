import { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../../types';
import { ChatService } from '../../services/chatService';
import { useChatBot } from '../../hooks/useChatBot';
import { RobotAvatar } from './RobotAvatar';
import './ChatBot.css';

interface ChatBotProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ChatBot({ isOpen, onClose }: ChatBotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isSendingRef = useRef(false);
  const { context } = useChatBot();

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage: ChatMessage = {
        id: Date.now().toString(),
        text: `Merhaba! CheckNet platformunda size nasıl yardımcı olabilirim? ${context.page} sayfasındasınız.`,
        sender: 'assistant',
        timestamp: Date.now(),
      };
      setMessages([welcomeMessage]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, context.page]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!inputValue.trim() || isSendingRef.current) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text: inputValue.trim(),
      sender: 'user',
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);
    isSendingRef.current = true;

    try {
      const response = await ChatService.getAIResponse(
        userMessage.text,
        context,
        messages
      );

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: response,
        sender: 'assistant',
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error getting response:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: 'Üzgünüm, bir hata oluştu. Lütfen tekrar deneyin.',
        sender: 'assistant',
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
      isSendingRef.current = false;
      inputRef.current?.focus();
    }
  };

  const handleQuickAction = async (quickText: string) => {
    setInputValue(quickText);
    await handleSend();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !isSendingRef.current) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!isOpen) return null;

  const quickResponses = ChatService.getQuickResponses();

  return (
    <div className="chatbot-panel">
      <div className="chatbot-header">
        <div className="chatbot-header-content">
          <div className="chatbot-avatar-container">
            <RobotAvatar size={56} animated={true} />
            <div className="chatbot-speech-bubble">💬</div>
          </div>
          <div className="chatbot-header-text">
            <h3 className="chatbot-title">CheckNet Asistanı</h3>
            <p className="chatbot-subtitle">Size yardımcı olmaya hazırım!</p>
          </div>
        </div>
        <button className="chatbot-close-btn" onClick={onClose} aria-label="Kapat">
          ✕
        </button>
      </div>

      <div className="chatbot-messages">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`chatbot-message ${message.sender === 'user' ? 'user-message' : 'assistant-message'}`}
          >
            {message.sender === 'assistant' && (
              <div className="message-avatar">
                <RobotAvatar size={44} animated={true} />
              </div>
            )}
            <div className="message-content">
              <div className="message-text">{message.text}</div>
              <div className="message-time">
                {new Date(message.timestamp).toLocaleTimeString('tr-TR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="chatbot-message assistant-message">
            <div className="message-avatar">
              <RobotAvatar size={44} animated={true} />
            </div>
            <div className="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {messages.length === 1 && (
        <div className="chatbot-quick-actions">
          <p className="quick-actions-title">Hızlı Sorular:</p>
          <div className="quick-actions-grid">
            {quickResponses.map((text, index) => (
              <button
                key={index}
                className="quick-action-btn"
                onClick={() => handleQuickAction(text)}
              >
                {text}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="chatbot-input-container">
        <input
          ref={inputRef}
          type="text"
          className="chatbot-input"
          placeholder="Mesajınızı yazın..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isSendingRef.current}
        />
        <button
          className="chatbot-send-btn"
          onClick={handleSend}
          disabled={!inputValue.trim() || isSendingRef.current}
          aria-label="Gönder"
        >
          ➤
        </button>
      </div>
    </div>
  );
}


