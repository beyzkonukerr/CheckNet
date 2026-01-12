/**
 * Performance Monitoring and Optimization Utilities
 */

// Performance metrics
interface PerformanceMetrics {
  pageLoadTime: number;
  domContentLoaded: number;
  firstContentfulPaint?: number;
  largestContentfulPaint?: number;
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics = {
    pageLoadTime: 0,
    domContentLoaded: 0,
  };

  constructor() {
    if (typeof window !== 'undefined' && 'PerformanceObserver' in window) {
      this.observePerformance();
    }
  }

  private observePerformance(): void {
    // Observe LCP (Largest Contentful Paint)
    if ('PerformanceObserver' in window) {
      try {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1] as any;
      this.metrics.largestContentfulPaint = lastEntry.renderTime || lastEntry.loadTime;
        });

        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      } catch (e) {
        // Browser doesn't support LCP
      }

      // Observe FCP (First Contentful Paint)
      try {
        const fcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
      const firstEntry = entries[0] as any;
      this.metrics.firstContentfulPaint = firstEntry.startTime;
        });

        fcpObserver.observe({ entryTypes: ['paint'] });
      } catch (e) {
        // Browser doesn't support FCP
      }
    }

    // Measure page load time
    if (document.readyState === 'complete') {
      this.calculatePageLoadTime();
    } else {
      window.addEventListener('load', () => {
        this.calculatePageLoadTime();
      });
    }
  }

  private calculatePageLoadTime(): void {
    if ('performance' in window && 'timing' in window.performance) {
      const timing = (window.performance as any).timing;
      this.metrics.pageLoadTime = timing.loadEventEnd - timing.navigationStart;
      this.metrics.domContentLoaded = timing.domContentLoadedEventEnd - timing.navigationStart;
    }
  }

  getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  // Lazy load images
  lazyLoadImages(): void {
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target as HTMLImageElement;
            if (img.dataset.src) {
              img.src = img.dataset.src;
              img.removeAttribute('data-src');
              observer.unobserve(img);
            }
          }
        });
      });

      document.querySelectorAll('img[data-src]').forEach((img) => {
        imageObserver.observe(img);
      });
    }
  }

  // Debounce function for performance
  debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): (...args: Parameters<T>) => void {
    let timeout: ReturnType<typeof setTimeout> | null = null;
    return function executedFunction(...args: Parameters<T>) {
      const later = () => {
        timeout = null;
        func(...args);
      };
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // Throttle function for performance
  throttle<T extends (...args: any[]) => any>(
    func: T,
    limit: number
  ): (...args: Parameters<T>) => void {
    let inThrottle: boolean;
    return function executedFunction(...args: Parameters<T>) {
      if (!inThrottle) {
        func(...args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  }
}

export const performanceMonitor = new PerformanceMonitor();

// Preload critical resources
export function preloadResource(href: string, as: string): void {
  const link = document.createElement('link');
  link.rel = 'preload';
  link.href = href;
  link.as = as;
  document.head.appendChild(link);
}

// Prefetch resources
export function prefetchResource(href: string): void {
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = href;
  document.head.appendChild(link);
}

