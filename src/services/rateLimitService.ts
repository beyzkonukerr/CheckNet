import { db } from '../db/database';

const RATE_LIMIT_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

export class RateLimitService {
  /**
   * Check if IP can make a report (1 report per hour per IP)
   */
  static async canReport(ipAddress: string): Promise<boolean> {
    try {
      const record = await db.rateLimits.get(ipAddress);
      
      if (!record) {
        return true; // No previous record, can report
      }
      
      const timeSinceLastReport = Date.now() - record.lastReportTime;
      
      return timeSinceLastReport >= RATE_LIMIT_DURATION;
    } catch (error) {
      console.error('Error checking rate limit:', error);
      return true; // On error, allow report
    }
  }

  /**
   * Record that an IP has made a report
   */
  static async recordReport(ipAddress: string): Promise<void> {
    try {
      await db.rateLimits.put({
        ip: ipAddress,
        lastReportTime: Date.now()
      });
    } catch (error) {
      console.error('Error recording rate limit:', error);
    }
  }

  /**
   * Get time remaining until next report is allowed
   */
  static async getTimeUntilNextReport(ipAddress: string): Promise<number> {
    try {
      const record = await db.rateLimits.get(ipAddress);
      
      if (!record) {
        return 0;
      }
      
      const timeSinceLastReport = Date.now() - record.lastReportTime;
      const timeRemaining = RATE_LIMIT_DURATION - timeSinceLastReport;
      
      return Math.max(0, timeRemaining);
    } catch (error) {
      return 0;
    }
  }
}





