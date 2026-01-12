interface AnalyticsEvent {
  action: string;
  category: string;
  label?: string;
  value?: number;
}

class Analytics {
  private isEnabled = import.meta.env.VITE_ENABLE_ANALYTICS === 'true';
  private gaTrackingId = import.meta.env.VITE_GA_TRACKING_ID;

  constructor() {
    if (this.isEnabled && this.gaTrackingId) {
      this.initializeGoogleAnalytics();
    }
  }

  private initializeGoogleAnalytics(): void {
    if (typeof window === 'undefined' || !this.gaTrackingId) return;

    // Check if already initialized
    if ((window as any).gtag) {
      console.debug('Google Analytics already initialized');
      return;
    }

    // Load Google Analytics 4
    const script1 = document.createElement('script');
    script1.async = true;
    script1.src = `https://www.googletagmanager.com/gtag/js?id=${this.gaTrackingId}`;
    script1.onerror = () => {
      console.warn('Failed to load Google Analytics script');
    };
    document.head.appendChild(script1);

    const script2 = document.createElement('script');
    script2.innerHTML = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', '${this.gaTrackingId}', {
        page_path: window.location.pathname,
        anonymize_ip: true,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });
    `;
    document.head.appendChild(script2);

    if (import.meta.env.DEV) {
      console.debug('Google Analytics initialized (development mode)');
    } else {
      console.info('Google Analytics initialized successfully');
    }
  }

  trackEvent(event: AnalyticsEvent): void {
    if (!this.isEnabled) {
      if (import.meta.env.DEV) {
        console.debug('Analytics event (disabled):', event);
      }
      return;
    }

    // Google Analytics 4
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', event.action, {
        event_category: event.category,
        event_label: event.label,
        value: event.value,
        non_interaction: false,
      });
    }

    // Custom analytics (can be extended)
    this.trackCustomEvent(event);
  }

  trackPageView(path: string, title?: string): void {
    if (!this.isEnabled) {
      if (import.meta.env.DEV) {
        console.debug('Page view (disabled):', path);
      }
      return;
    }

    // Google Analytics 4
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('config', this.gaTrackingId, {
        page_path: path,
        page_title: title || document.title,
        page_location: window.location.href,
      });
      
      // Also send as event for better tracking
      (window as any).gtag('event', 'page_view', {
        page_path: path,
        page_title: title || document.title,
        page_location: window.location.href,
      });
    }

    // Custom page view tracking
    this.trackCustomPageView(path);
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  trackError(error: Error, _context?: Record<string, unknown>): void {
    if (!this.isEnabled) return;

    this.trackEvent({
      action: 'error',
      category: 'exception',
      label: error.message,
    });
  }

  private trackCustomEvent(event: AnalyticsEvent): void {
    // Can be extended to send to custom analytics endpoint
    console.debug('Analytics Event:', event);
  }

  private trackCustomPageView(path: string): void {
    // Can be extended to send to custom analytics endpoint
    console.debug('Page View:', path);
  }
}

export const analytics = new Analytics();

// Extend Window interface
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
  }
}

