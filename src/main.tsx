import React from 'react'
import ReactDOM from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import App from './App.tsx'
import { MigrationManager } from './db/migrations'
import { logger } from './utils/logger'
import { performanceMonitor } from './utils/performance'
import './index.css'

// Run database migrations (non-blocking)
if (typeof window !== 'undefined') {
  MigrationManager.runMigrations().catch((error) => {
    logger.error('Migration failed', error)
    // Don't block app startup if migration fails
  })
}

// Initialize performance monitoring
if (typeof window !== 'undefined') {
  performanceMonitor.lazyLoadImages()
}

// Log app initialization
logger.info('Application starting', {
  environment: import.meta.env.MODE,
  version: import.meta.env.VITE_APP_VERSION || '1.0.0',
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </React.StrictMode>,
)





