import { useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';

export interface ChatContext {
  page: string;
  path: string;
}

export function useChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const openChat = useCallback(() => {
    setIsOpen(true);
  }, []);

  const closeChat = useCallback(() => {
    setIsOpen(false);
  }, []);

  const toggleChat = useCallback(() => {
    setIsOpen(prev => !prev);
  }, []);

  const getContext = useCallback((): ChatContext => {
    const path = location.pathname;
    const pageMap: Record<string, string> = {
      '/': 'Ana Sayfa',
      '/speed-test': 'Hız Testi',
      '/map': 'Kesinti Haritası',
      '/isp-comparison': 'ISS Karşılaştırma',
      '/history': 'Geçmiş ve İstatistikler',
    };
    
    return {
      page: pageMap[path] || 'Bilinmeyen Sayfa',
      path,
    };
  }, [location.pathname]);

  return {
    isOpen,
    openChat,
    closeChat,
    toggleChat,
    context: getContext(),
  };
}


