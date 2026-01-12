type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: Record<string, unknown>;
  error?: Error;
}

class Logger {
  private isDevelopment = import.meta.env.DEV;
  private isProduction = import.meta.env.PROD;
  private enableLogging = import.meta.env.VITE_ENABLE_LOGGING !== 'false';

  private formatMessage(level: LogLevel, message: string, context?: Record<string, unknown>, error?: Error): LogEntry {
    return {
      level,
      message,
      timestamp: new Date().toISOString(),
      context,
      error: error ? {
        name: error.name,
        message: error.message,
        stack: error.stack,
      } as unknown as Error : undefined,
    };
  }

  private log(level: LogLevel, message: string, context?: Record<string, unknown>, error?: Error): void {
    if (!this.enableLogging) return;

    const entry = this.formatMessage(level, message, context, error);

    // Console logging (always in development)
    if (this.isDevelopment) {
      const consoleMethod = console[level] || console.log;
      const prefix = `[${entry.timestamp}] [${level.toUpperCase()}]`;
      
      if (error) {
        consoleMethod(prefix, message, context || '', error);
      } else {
        consoleMethod(prefix, message, context || '');
      }
    }

    // Send to external logging service in production
    if (this.isProduction && level === 'error') {
      this.sendToErrorTracking(entry);
    }

    // Store in IndexedDB for offline access
    if (level === 'error' || level === 'warn') {
      this.storeLog(entry);
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private async storeLog(_entry: LogEntry): Promise<void> {
    try {
      // Store in IndexedDB if needed
      // This is optional and can be implemented with Dexie
      if (typeof window !== 'undefined' && 'indexedDB' in window) {
        // Implementation can be added if log persistence is needed
      }
    } catch (error) {
      // Silently fail - don't break app if logging fails
      console.warn('Failed to store log:', error);
    }
  }

  private sendToErrorTracking(entry: LogEntry): void {
    // Send to Sentry if available
    if (typeof window !== 'undefined' && window.Sentry) {
      if (entry.error) {
        window.Sentry.captureException(entry.error, {
          contexts: {
            custom: entry.context,
          },
          tags: {
            level: entry.level,
          },
        });
      } else {
        window.Sentry.captureMessage(entry.message, {
          level: entry.level as any,
          contexts: {
            custom: entry.context,
          },
        });
      }
    }
  }

  debug(message: string, context?: Record<string, unknown>): void {
    if (this.isDevelopment) {
      this.log('debug', message, context);
    }
  }

  info(message: string, context?: Record<string, unknown>): void {
    this.log('info', message, context);
  }

  warn(message: string, context?: Record<string, unknown>): void {
    this.log('warn', message, context);
  }

  error(message: string, error?: Error | unknown, context?: Record<string, unknown>): void {
    const errorObj = error instanceof Error ? error : new Error(String(error));
    const mergedContext = error ? {
      ...context,
      error: {
        message: errorObj.message,
        stack: errorObj.stack,
      }
    } : context;
    this.log('error', message, mergedContext, errorObj);
  }
}

export const logger = new Logger();

