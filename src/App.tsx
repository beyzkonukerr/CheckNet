import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { FloatingReportButton } from './components/layout/FloatingReportButton';
import { FloatingChatButton } from './components/chat/FloatingChatButton';
import { ChatBot } from './components/chat/ChatBot';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { lazy, Suspense } from 'react';
import { LoadingSpinner } from './components/common/LoadingSpinner';
import { ToastProvider } from './contexts/ToastContext';

// Lazy load pages for better performance
const HomePage = lazy(() => import('./pages/HomePage').then(m => ({ default: m.HomePage })));
const SpeedTestPage = lazy(() => import('./pages/SpeedTestPage').then(m => ({ default: m.SpeedTestPage })));
const OutageMapPage = lazy(() => import('./pages/OutageMapPage').then(m => ({ default: m.OutageMapPage })));
const ISPComparisonPage = lazy(() => import('./pages/ISPComparisonPage').then(m => ({ default: m.ISPComparisonPage })));
const HistoryPage = lazy(() => import('./pages/HistoryPage').then(m => ({ default: m.HistoryPage })));
const AnnouncementsPage = lazy(() => import('./pages/AnnouncementsPage').then(m => ({ default: m.AnnouncementsPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then(m => ({ default: m.SettingsPage })));
const HelpPage = lazy(() => import('./pages/HelpPage').then(m => ({ default: m.HelpPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then(m => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then(m => ({ default: m.ContactPage })));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage').then(m => ({ default: m.PrivacyPolicyPage })));
const TermsPage = lazy(() => import('./pages/TermsPage').then(m => ({ default: m.TermsPage })));
const NotificationHistoryPage = lazy(() => import('./pages/NotificationHistoryPage').then(m => ({ default: m.NotificationHistoryPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));
import { ReportModal } from './components/report/ReportModal';
import { useReportModal } from './hooks/useReportModal';
import { useChatBot } from './hooks/useChatBot';
import { OutageService } from './services/outageService';
import { NotificationService } from './services/notificationService';
import { NotificationPreferencesService } from './services/notificationPreferencesService';
import { PassiveDetectionService } from './services/passiveDetectionService';
import { CrisisDetectionService } from './services/crisisDetectionService';
import { ETAEstimationService } from './services/etaEstimationService';
import { TrustScoreService } from './services/trustScoreService';
import { PrivacyService } from './services/privacyService';
import { AnnouncementService } from './services/announcementService';
import { CrisisAlertBanner } from './components/crisis/CrisisAlertBanner';
import { registerServiceWorker } from './utils/registerSW';
import { initSentry } from './utils/sentry';
import { analytics } from './utils/analytics';
import { logger } from './utils/logger';
import './App.css';
import './styles/dark-engineering-theme.css';
import './styles/accessibility.css';

// Inner component that uses hooks that require Router context
function AppInner() {
  const location = useLocation();
  const { isOpen, openModal, closeModal } = useReportModal();
  const { isOpen: isChatOpen, closeChat, toggleChat } = useChatBot();
  
  // Keyboard shortcuts are handled inline for better control
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      // Ctrl/Cmd + K: Focus search
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('.search-input') as HTMLInputElement;
        searchInput?.focus();
      }

      // Ctrl/Cmd + ,: Settings
      if ((e.ctrlKey || e.metaKey) && e.key === ',') {
        e.preventDefault();
        window.location.href = '/settings';
      }

      // Escape: Close modals
      if (e.key === 'Escape') {
        if (isChatOpen) closeChat();
        if (isOpen) closeModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isChatOpen, isOpen, closeChat, closeModal]);

  // Track page views
  useEffect(() => {
    analytics.trackPageView(location.pathname);
  }, [location.pathname]);

  return (
    <ErrorBoundary>
      <div className="app">
        <a href="#main-content" className="skip-to-main">
          Ana içeriğe geç
        </a>
        <CrisisAlertBanner />
        <Navbar />
        <main id="main-content" className="main-content" role="main">
          <Suspense fallback={<LoadingSpinner message="Sayfa yükleniyor..." fullPage />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/speed-test" element={<SpeedTestPage />} />
              <Route path="/map" element={<OutageMapPage />} />
              <Route path="/isp-comparison" element={<ISPComparisonPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/announcements" element={<AnnouncementsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/help" element={<HelpPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/notifications" element={<NotificationHistoryPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
        <FloatingReportButton onClick={openModal} />
        <FloatingChatButton onClick={toggleChat} />
        <ChatBot isOpen={isChatOpen} onClose={closeChat} />
        <ReportModal isOpen={isOpen} onClose={closeModal} />
      </div>
    </ErrorBoundary>
  );
}

function App() {
  useEffect(() => {
    // Initialize error tracking (Sentry)
    initSentry();

    // Initialize analytics
    analytics.trackPageView(window.location.pathname);

    // Log app initialization
    logger.info('CheckNet application initialized', {
      environment: import.meta.env.MODE,
      version: import.meta.env.VITE_APP_VERSION || '1.0.0',
    });

    // Register Service Worker
    registerServiceWorker();

    // Try to sync reports when app starts (if online)
    if (navigator.onLine) {
      OutageService.syncReports();
      // Sync announcements on startup
      AnnouncementService.syncAnnouncements().catch((error) => {
        logger.warn('Failed to sync announcements on startup', { error });
      });
    }

    // ========== EXTREME UPGRADE SERVICES INITIALIZATION ==========
    
    // Start periodic checks for favorite service outages (only if enabled)
    const initNotificationSystem = async () => {
      try {
        const preferences = await NotificationPreferencesService.loadPreferences();
        if (preferences?.enabled && 
            preferences.favoriteISPs.length > 0 && 
            preferences.serviceTypes.length > 0) {
          NotificationPreferencesService.startPeriodicChecks(30);
          logger.info('Notification system started - preferences enabled');
        } else {
          logger.info('Notification system not started - preferences disabled or incomplete');
        }
      } catch (error) {
        logger.warn('Failed to initialize notification system', { error });
      }
    };
    
    initNotificationSystem();
    
    // Also listen for preference changes to start/stop the system
    const handleStorageChange = async () => {
      try {
        const preferences = await NotificationPreferencesService.loadPreferences();
        if (preferences?.enabled && 
            preferences.favoriteISPs.length > 0 && 
            preferences.serviceTypes.length > 0) {
          // Restart periodic checks if preferences are enabled
          NotificationPreferencesService.startPeriodicChecks(30);
        }
      } catch (error) {
        logger.warn('Failed to handle preference change', { error });
      }
    };
    
    window.addEventListener('storage', handleStorageChange);

    // EXTREME UPGRADE: Start Passive Detection Monitoring
    try {
      PassiveDetectionService.startMonitoring();
      logger.info('Passive detection monitoring started');
    } catch (error) {
      logger.warn('Failed to start passive detection', { error });
    }

    // EXTREME UPGRADE: Start Crisis Detection Monitoring
    try {
      CrisisDetectionService.startMonitoring();
      logger.info('Crisis detection monitoring started');
    } catch (error) {
      logger.warn('Failed to start crisis detection', { error });
    }

    // EXTREME UPGRADE: Start ETA Monitoring
    try {
      ETAEstimationService.startETAMonitoring();
      logger.info('ETA monitoring started');
    } catch (error) {
      logger.warn('Failed to start ETA monitoring', { error });
    }

    // EXTREME UPGRADE: Refresh Trust Scores periodically (every 6 hours)
    try {
      TrustScoreService.refreshAllTrustScores();
      setInterval(() => {
        TrustScoreService.refreshAllTrustScores();
      }, 6 * 60 * 60 * 1000);
      logger.info('Trust score refresh scheduled');
    } catch (error) {
      logger.warn('Failed to refresh trust scores', { error });
    }

    // EXTREME UPGRADE: Cleanup expired data (KVKK compliance, daily)
    try {
      PrivacyService.cleanupExpiredData();
      setInterval(() => {
        PrivacyService.cleanupExpiredData();
      }, 24 * 60 * 60 * 1000);
      logger.info('Privacy data cleanup scheduled');
    } catch (error) {
      logger.warn('Failed to schedule privacy cleanup', { error });
    }

    // Listen for online event to sync
    const handleOnline = async () => {
      logger.info('Connection restored, syncing and checking for outages...');
      
      // 1. Unsynced reports'ları backend'e gönder
      await OutageService.syncReports();
      
      // 2. Backend'den yeni kesintileri çek ve favori ISS kontrolü yap
      // Bu otomatik olarak notification gönderecek (yeni kesinti varsa)
      await NotificationPreferencesService.checkAndNotify();
      
      // 3. Network status bildirimi göster
      try {
        await NotificationService.notifyNetworkStatusChange(true);
      } catch (error) {
        logger.warn('Notification error:', {
          error: error instanceof Error ? error.message : String(error)
        });
      }

      // EXTREME UPGRADE: Sync passive detections
      try {
        const unsyncedDetections = await PassiveDetectionService.getUnsyncedDetections();
        // In production, sync to backend
        logger.info(`Found ${unsyncedDetections.length} unsynced passive detections`);
      } catch (error) {
        logger.warn('Failed to sync passive detections', { error });
      }

      // EXTREME UPGRADE: Check for new crisis
      try {
        await CrisisDetectionService.checkForCrisis();
      } catch (error) {
        logger.warn('Failed to check for crisis', { error });
      }

      // EXTREME UPGRADE: Sync announcements
      try {
        await AnnouncementService.syncAnnouncements();
        logger.info('Announcements synced successfully');
      } catch (error) {
        logger.warn('Failed to sync announcements', { error });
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
      window.removeEventListener('storage', handleStorageChange);
      
      // Cleanup EXTREME UPGRADE services
      PassiveDetectionService.stopMonitoring();
      CrisisDetectionService.stopMonitoring();
    };
  }, []);

  return (
    <HelmetProvider>
      <Router>
        <ToastProvider>
          <AppInner />
        </ToastProvider>
      </Router>
    </HelmetProvider>
  );
}

export default App;
