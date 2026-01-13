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

  // Convert URLs in text to clickable links and format text
  const renderMessageText = (text: string) => {
    const urlRegex = /(https?:\/\/[^\s]+|www\.[^\s]+)/g;
    const parts: (string | JSX.Element)[] = [];
    let lastIndex = 0;
    let match;
    let keyCounter = 0;
    
    // Find all URLs
    const matches: Array<{ index: number; url: string }> = [];
    while ((match = urlRegex.exec(text)) !== null) {
      matches.push({ index: match.index, url: match[0] });
    }
    
    // Process text with URLs
    matches.forEach((urlMatch) => {
      // Add text before URL
      if (urlMatch.index > lastIndex) {
        const beforeText = text.substring(lastIndex, urlMatch.index);
        parts.push(...formatTextWithBoldAndBreaks(beforeText, keyCounter));
        keyCounter += beforeText.split('\n').length * 10;
      }
      
      // Add URL as link
      const url = urlMatch.url.startsWith('http') ? urlMatch.url : `https://${urlMatch.url}`;
      parts.push(
        <a
          key={`link-${keyCounter++}`}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="message-link"
          onClick={(e) => e.stopPropagation()}
        >
          {urlMatch.url}
        </a>
      );
      
      lastIndex = urlMatch.index + urlMatch.url.length;
    });
    
    // Add remaining text
    if (lastIndex < text.length) {
      const remainingText = text.substring(lastIndex);
      parts.push(...formatTextWithBoldAndBreaks(remainingText, keyCounter));
    }
    
    return parts.length > 0 ? parts : formatTextWithBoldAndBreaks(text, 0);
  };

  // Helper function to format text with bold markers and line breaks
  const formatTextWithBoldAndBreaks = (text: string, startKey: number): (string | JSX.Element)[] => {
    const lines = text.split('\n');
    const result: (string | JSX.Element)[] = [];
    let keyCounter = startKey;
    
    lines.forEach((line, lineIndex) => {
      // Check for bold text (**text**)
      const boldRegex = /\*\*(.+?)\*\*/g;
      const lineParts: (string | JSX.Element)[] = [];
      let lastIndex = 0;
      let match;
      
      while ((match = boldRegex.exec(line)) !== null) {
        // Add text before bold
        if (match.index > lastIndex) {
          lineParts.push(line.substring(lastIndex, match.index));
        }
        
        // Add bold text
        lineParts.push(
          <strong key={`bold-${keyCounter++}`}>{match[1]}</strong>
        );
        
        lastIndex = match.index + match[0].length;
      }
      
      // Add remaining text
      if (lastIndex < line.length) {
        lineParts.push(line.substring(lastIndex));
      }
      
      // If no bold found, add whole line
      if (lineParts.length === 0) {
        lineParts.push(line);
      }
      
      result.push(
        <span key={`line-${keyCounter++}`}>
          {lineParts}
        </span>
      );
      
      // Add line break if not last line
      if (lineIndex < lines.length - 1) {
        result.push(<br key={`br-${keyCounter++}`} />);
      }
    });
    
    return result;
  };

  if (!isOpen) return null;

  const quickResponses = ChatService.getQuickResponses();

  return (
    <div 
      className="chatbot-panel"
      role="dialog"
      aria-label="Sohbet botu"
      aria-modal="true"
    >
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
        <button 
          className="chatbot-close-btn" 
          onClick={onClose} 
          aria-label="Sohbet botunu kapat"
          type="button"
        >
          ✕
        </button>
      </div>

      <div className="chatbot-messages" role="log" aria-live="polite" aria-label="Sohbet mesajları">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`chatbot-message ${message.sender === 'user' ? 'user-message' : 'assistant-message'}`}
            role={message.sender === 'user' ? 'user' : 'assistant'}
          >
            {message.sender === 'assistant' && (
              <div className="message-avatar">
                <RobotAvatar size={44} animated={true} />
              </div>
            )}
            <div className="message-content">
              <div className="message-text">{renderMessageText(message.text)}</div>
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
          aria-label="Mesaj girişi"
          aria-describedby="chatbot-input-help"
        />
        <span id="chatbot-input-help" className="sr-only">
          Enter tuşuna basarak mesaj gönderebilirsiniz
        </span>
        <button
          className="chatbot-send-btn"
          onClick={handleSend}
          disabled={!inputValue.trim() || isSendingRef.current}
          aria-label="Mesaj gönder"
          type="button"
        >
          ➤
        </button>
      </div>
    </div>
  );
}


