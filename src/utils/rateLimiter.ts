interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

interface RequestRecord {
  timestamps: number[];
}

class RateLimiter {
  private records: Map<string, RequestRecord> = new Map();
  private cleanupInterval: ReturnType<typeof setInterval> | null = null;

  constructor(private config: RateLimitConfig) {
    // Cleanup old records every minute
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 60000);
  }

  isAllowed(identifier: string): boolean {
    const now = Date.now();
    const record = this.records.get(identifier) || { timestamps: [] };

    // Remove timestamps outside the window
    const windowStart = now - this.config.windowMs;
    record.timestamps = record.timestamps.filter(
      (timestamp) => timestamp > windowStart
    );

    // Check if limit is exceeded
    if (record.timestamps.length >= this.config.maxRequests) {
      return false;
    }

    // Add current timestamp
    record.timestamps.push(now);
    this.records.set(identifier, record);

    return true;
  }

  getRemaining(identifier: string): number {
    const record = this.records.get(identifier);
    if (!record) {
      return this.config.maxRequests;
    }

    const now = Date.now();
    const windowStart = now - this.config.windowMs;
    const validRequests = record.timestamps.filter(
      (timestamp) => timestamp > windowStart
    ).length;

    return Math.max(0, this.config.maxRequests - validRequests);
  }

  getResetTime(identifier: string): number {
    const record = this.records.get(identifier);
    if (!record || record.timestamps.length === 0) {
      return Date.now();
    }

    const oldestTimestamp = Math.min(...record.timestamps);
    return oldestTimestamp + this.config.windowMs;
  }

  private cleanup(): void {
    const now = Date.now();
    const windowStart = now - this.config.windowMs;

    for (const [identifier, record] of this.records.entries()) {
      const validTimestamps = record.timestamps.filter(
        (timestamp) => timestamp > windowStart
      );

      if (validTimestamps.length === 0) {
        this.records.delete(identifier);
      } else {
        record.timestamps = validTimestamps;
        this.records.set(identifier, record);
      }
    }
  }

  reset(identifier: string): void {
    this.records.delete(identifier);
  }

  resetAll(): void {
    this.records.clear();
  }

  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    this.records.clear();
  }
}

// Default rate limiters
export const apiRateLimiter = new RateLimiter({
  maxRequests: 100,
  windowMs: 60000, // 1 minute
});

export const reportRateLimiter = new RateLimiter({
  maxRequests: 1,
  windowMs: 3600000, // 1 hour (existing rate limit)
});

