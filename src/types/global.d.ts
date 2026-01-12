/**
 * Global Type Definitions
 */

// Sentry global
declare global {
  interface Window {
    Sentry?: {
      captureException: (error: Error, options?: any) => void;
      captureMessage: (message: string, options?: any) => void;
    };
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
  }
}

// Environment variables
declare module 'import.meta' {
  interface Env {
    readonly VITE_API_BASE_URL?: string;
    readonly VITE_API_VERSION?: string;
    readonly VITE_OPENAI_API_KEY?: string;
    readonly VITE_GA_TRACKING_ID?: string;
    readonly VITE_SENTRY_DSN?: string;
    readonly VITE_ENABLE_ANALYTICS?: string;
    readonly VITE_ENABLE_ERROR_TRACKING?: string;
    readonly VITE_ENABLE_I18N?: string;
    readonly VITE_ENABLE_LOGGING?: string;
    readonly VITE_BACKEND_URL?: string;
    readonly VITE_SITE_URL?: string;
    readonly VITE_APP_VERSION?: string;
    readonly MODE: 'development' | 'production' | 'test';
    readonly DEV: boolean;
    readonly PROD: boolean;
    readonly SSR: boolean;
  }
}

// Module declarations
declare module '*.svg' {
  const content: string;
  export default content;
}

declare module '*.png' {
  const content: string;
  export default content;
}

declare module '*.jpg' {
  const content: string;
  export default content;
}

declare module '*.jpeg' {
  const content: string;
  export default content;
}

declare module '*.gif' {
  const content: string;
  export default content;
}

declare module '*.webp' {
  const content: string;
  export default content;
}

declare module '*.css' {
  const content: Record<string, string>;
  export default content;
}

export {};
