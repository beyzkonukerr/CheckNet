import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export function useKeyboardShortcuts() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input/textarea
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      // Ctrl/Cmd + K: Open search (if search bar exists)
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('.search-input') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
        }
      }

      // Ctrl/Cmd + ,: Open settings
      if ((e.ctrlKey || e.metaKey) && e.key === ',') {
        e.preventDefault();
        navigate('/settings');
      }

      // Ctrl/Cmd + H: Go to home
      if ((e.ctrlKey || e.metaKey) && e.key === 'h') {
        e.preventDefault();
        navigate('/');
      }

      // Ctrl/Cmd + /: Open help
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        navigate('/help');
      }

      // Escape: Close modals/chat
      if (e.key === 'Escape') {
        // Close chat if open
        const chatPanel = document.querySelector('.chatbot-panel');
        if (chatPanel && !chatPanel.classList.contains('hidden')) {
          const closeButton = chatPanel.querySelector('.chatbot-close-btn') as HTMLElement;
          closeButton?.click();
        }

        // Close report modal if open
        const reportModal = document.querySelector('.report-modal');
        if (reportModal && !reportModal.classList.contains('hidden')) {
          const closeButton = reportModal.querySelector('.modal-close') as HTMLElement;
          closeButton?.click();
        }
      }

      // ?: Show keyboard shortcuts help
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        // Could show a modal with shortcuts, for now just navigate to help
        // navigate('/help');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);
}
