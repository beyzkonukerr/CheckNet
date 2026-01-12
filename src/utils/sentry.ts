import * as Sentry from '@sentry/react';

const dsn = import.meta.env.VITE_SENTRY_DSN;
const enableErrorTracking = import.meta.env.VITE_ENABLE_ERROR_TRACKING === 'true';

export function initSentry(): void {
  if (!enableErrorTracking || !dsn) {
    console.debug('Sentry error tracking is disabled or DSN not provided');
    return;
  }

  try {
    Sentry.init({
      dsn,
      integrations: [
        Sentry.browserTracingIntegration(),
        Sentry.replayIntegration({
          maskAllText: true,
          blockAllMedia: true,
        }),
      ],
      // Performance Monitoring
      tracesSampleRate: import.meta.env.PROD ? 0.1 : 1.0,
      // Session Replay
      replaysSessionSampleRate: 0.1,
      replaysOnErrorSampleRate: 1.0,
      environment: import.meta.env.MODE,
      beforeSend(event: any, hint: any) {
        // Filter out development errors
        if (import.meta.env.DEV) {
          console.warn('Sentry would send:', event, hint);
          return null; // Don't send in development
        }
        return event;
      },
    });

    // Make Sentry available globally
    if (typeof window !== 'undefined') {
      (window as any).Sentry = {
        captureException: (error: Error, options?: any) => {
          Sentry.captureException(error, options);
        },
        captureMessage: (message: string, options?: any) => {
          Sentry.captureMessage(message, options);
        },
      };
    }

    // Set default tags
    Sentry.setTag('app', 'checknet');
    Sentry.setTag('environment', import.meta.env.MODE);

    if (import.meta.env.DEV) {
      console.debug('Sentry initialized (development mode - errors logged but not sent)');
    } else {
      console.info('Sentry initialized successfully');
    }
  } catch (error) {
    console.error('Failed to initialize Sentry:', error);
  }
}

// Set user context
export function setSentryUser(user: { id: string; email?: string; username?: string }): void {
  if (enableErrorTracking && dsn) {
    Sentry.setUser(user);
  }
}

// Clear user context
export function clearSentryUser(): void {
  if (enableErrorTracking && dsn) {
    Sentry.setUser(null);
  }
}

// Add breadcrumb
export function addSentryBreadcrumb(message: string, category?: string, level?: 'info' | 'warning' | 'error'): void {
  if (enableErrorTracking && dsn) {
    Sentry.addBreadcrumb({
      message,
      category,
      level: level as Sentry.SeverityLevel,
    });
  }
}

