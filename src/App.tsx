import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { FloatingReportButton } from './components/layout/FloatingReportButton';
import { FloatingChatButton } from './components/chat/FloatingChatButton';
import { ChatBot } from './components/chat/ChatBot';
import { HomePage } from './pages/HomePage';
import { SpeedTestPage } from './pages/SpeedTestPage';
import { OutageMapPage } from './pages/OutageMapPage';
import { ISPComparisonPage } from './pages/ISPComparisonPage';
import { HistoryPage } from './pages/HistoryPage';
import { ReportModal } from './components/report/ReportModal';
import { useReportModal } from './hooks/useReportModal';
import { useChatBot } from './hooks/useChatBot';
import { OutageService } from './services/outageService';
import { NotificationService } from './services/notificationService';
import { NotificationPreferencesService } from './services/notificationPreferencesService';
import { registerServiceWorker } from './utils/registerSW';
import './App.css';

// Inner component that uses hooks that require Router context
function AppInner() {
  const { isOpen, openModal, closeModal } = useReportModal();
  const { isOpen: isChatOpen, closeChat, toggleChat } = useChatBot();

  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/speed-test" element={<SpeedTestPage />} />
          <Route path="/map" element={<OutageMapPage />} />
          <Route path="/isp-comparison" element={<ISPComparisonPage />} />
          <Route path="/history" element={<HistoryPage />} />
        </Routes>
      </main>
      <Footer />
      <FloatingReportButton onClick={openModal} />
      <FloatingChatButton onClick={toggleChat} />
      <ChatBot isOpen={isChatOpen} onClose={closeChat} />
      <ReportModal isOpen={isOpen} onClose={closeModal} />
    </div>
  );
}

function App() {
  useEffect(() => {
    // Register Service Worker
    registerServiceWorker();

    // Try to sync reports when app starts (if online)
    if (navigator.onLine) {
      OutageService.syncReports();
    }

    // Start periodic checks for favorite service outages
    try {
      const cleanup = NotificationPreferencesService.startPeriodicChecks(30);

      // Listen for online event to sync
      const handleOnline = async () => {
        console.log('Connection restored, syncing reports...');
        OutageService.syncReports();
        
        // Show notification
        try {
          await NotificationService.notifyNetworkStatusChange(true);
        } catch (error) {
          console.warn('Notification error:', error);
        }
      };

      const handleOffline = async () => {
        try {
          await NotificationService.notifyNetworkStatusChange(false);
        } catch (error) {
          console.warn('Notification error:', error);
        }
      };

      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);

      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
        cleanup();
      };
    } catch (error) {
      console.error('Error initializing services:', error);
    }
  }, []);

  return (
    <Router>
      <AppInner />
    </Router>
  );
}

export default App;
