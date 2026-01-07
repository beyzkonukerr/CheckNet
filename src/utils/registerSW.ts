export function registerServiceWorker() {
  // Dynamic import to avoid build-time errors
  if ('serviceWorker' in navigator) {
    import('virtual:pwa-register').then(({ registerSW }) => {
      registerSW({
        immediate: true,
        onNeedRefresh() {
          console.log('New content available, please refresh');
        },
        onOfflineReady() {
          console.log('App ready to work offline');
        },
        onRegistered(registration) {
          console.log('Service Worker registered:', registration);
          
          // Register for background sync
          if (registration && 'sync' in registration) {
            // Background sync will be handled by workbox
          }
        },
        onRegisterError(error) {
          console.error('Service Worker registration error:', error);
        },
      });
    }).catch(() => {
      console.warn('PWA register not available');
    });
  }
}
