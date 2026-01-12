/**
 * EXTREME UPGRADE: National Crisis Detection System
 * Detects large-scale outages across multiple cities and ISPs
 */

import { db } from '../db/database';
import { CrisisAlert, CrisisEvidence, OutageReport, ISP } from '../types';
import { logger } from '../utils/logger';

export class CrisisDetectionService {
  private static monitoringInterval: number | null = null;
  private static readonly CHECK_INTERVAL = 5 * 60 * 1000; // 5 minutes
  private static readonly SPIKE_WINDOW_MINUTES = 30;
  private static readonly CRISIS_THRESHOLD = 60; // Minimum score for crisis
  private static readonly MIN_CITIES = 5;
  private static readonly MIN_ISPS = 3;
  private static readonly MIN_SPIKE_REPORTS = 50;

  /**
   * Start crisis monitoring
   */
  static startMonitoring(): void {
    if (this.monitoringInterval) {
      logger.warn('Crisis monitoring already started');
      return;
    }

    logger.info('Starting national crisis detection monitoring');

    // Initial check
    this.checkForCrisis();

    // Periodic checks
    this.monitoringInterval = window.setInterval(() => {
      this.checkForCrisis();
    }, this.CHECK_INTERVAL);
  }

  /**
   * Stop crisis monitoring
   */
  static stopMonitoring(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
      logger.info('Crisis monitoring stopped');
    }
  }

  /**
   * Check for crisis conditions
   */
  static async checkForCrisis(): Promise<CrisisAlert | null> {
    try {
      const now = Date.now();
      const lastHour = now - (60 * 60 * 1000);
      const last30Minutes = now - (30 * 60 * 1000);

      // Get recent reports
      const recentReports = await db.outages
        .where('timestamp')
        .above(lastHour)
        .toArray();

      if (recentReports.length === 0) {
        return null;
      }

      // Check for anomaly (vs normal day)
      const anomalyRatio = await this.calculateAnomalyRatio(recentReports, now);

      if (anomalyRatio < 5) {
        // Not significant enough
        return null;
      }

      // Analyze crisis pattern
      const crisis = await this.analyzeCrisisPattern(recentReports, last30Minutes, now);

      if (crisis && crisis.score >= this.CRISIS_THRESHOLD) {
        // Check if we already have an active crisis
        const existingCrisis = await this.getActiveCrisis();
        
        if (!existingCrisis || existingCrisis.id !== crisis.id) {
          // New crisis detected
          await this.handleCrisisDetected(crisis);
          return crisis;
        } else {
          // Update existing crisis
          await this.updateCrisis(existingCrisis.id, crisis);
        }
      }

      return null;
    } catch (error) {
      logger.error('Crisis detection failed', { error });
      return null;
    }
  }

  /**
   * Calculate anomaly ratio (current vs normal)
   */
  private static async calculateAnomalyRatio(
    recentReports: OutageReport[],
    now: number
  ): Promise<number> {
    // Get normal hourly average for same day of week and hour
    const time = new Date(now);
    const hour = time.getHours();
    const dayOfWeek = time.getDay();

    // Get historical data from same time last week
    const sameTimeLastWeek = now - (7 * 24 * 60 * 60 * 1000);
    const weekAgo = sameTimeLastWeek - (60 * 60 * 1000); // 1 hour window

    const historicalReports = await db.outages
      .where('timestamp')
      .between(weekAgo, sameTimeLastWeek)
      .toArray();

    const normalCount = historicalReports.length;
    const currentCount = recentReports.length;

    if (normalCount === 0) {
      // No historical data, use threshold
      return currentCount >= 10 ? 10 : currentCount / 1;
    }

    return currentCount / normalCount;
  }

  /**
   * Analyze crisis pattern
   */
  private static async analyzeCrisisPattern(
    reports: OutageReport[],
    spikeWindow: number,
    now: number
  ): Promise<CrisisAlert | null> {
    // 1. City distribution
    const cityDistribution = this.groupBy(reports, 'province');
    const affectedCities = Object.keys(cityDistribution).length;

    // 2. ISP distribution
    const ispDistribution = this.groupBy(reports, 'isp');
    const affectedISPs = Object.keys(ispDistribution).length;

    // 3. Check spike in last 30 minutes
    const spikeReports = reports.filter((r) => r.timestamp >= spikeWindow);
    const spike30min = spikeReports.length >= this.MIN_SPIKE_REPORTS;

    // 4. Geographic clustering
    const geographicClustering = this.checkGeographicClustering(
      Object.keys(cityDistribution)
    );

    // 5. Time concentration
    const timeConcentration = this.calculateTimeConcentration(reports, now);

    // Build evidence
    const evidence: CrisisEvidence = {
      multiCity: affectedCities >= this.MIN_CITIES,
      multiISP: affectedISPs >= this.MIN_ISPS,
      spike30min,
      geographicClustering,
      timeConcentration,
    };

    // Calculate crisis score
    const score =
      (evidence.multiCity ? 25 : 0) +
      (evidence.multiISP ? 25 : 0) +
      (evidence.spike30min ? 20 : 0) +
      (evidence.geographicClustering ? 15 : 0) +
      (timeConcentration > 0.8 ? 15 : 0);

    if (score < this.CRISIS_THRESHOLD) {
      return null;
    }

    // Determine severity
    let severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    if (score >= 80) {
      severity = 'CRITICAL';
    } else if (score >= 70) {
      severity = 'HIGH';
    } else if (score >= 60) {
      severity = 'MEDIUM';
    } else {
      severity = 'LOW';
    }

    // Determine likely cause
    const likelyCause = this.determineLikelyCause(
      evidence,
      affectedCities,
      affectedISPs
    );

    // Generate crisis ID
    const crisisId = `crisis_${new Date(now).toISOString().split('T')[0]}_${Math.floor(now / 1000)}`;

    const crisis: CrisisAlert = {
      id: crisisId,
      type: affectedCities >= this.MIN_CITIES ? 'NATIONAL_CRISIS' : 'REGIONAL_CRISIS',
      severity,
      score,
      affectedCities: Object.keys(cityDistribution),
      affectedISPs: Object.keys(ispDistribution) as ISP[],
      startTime: Math.min(...reports.map((r) => r.timestamp)),
      likelyCause,
      evidence,
      notified: false,
    };

    return crisis;
  }

  /**
   * Check geographic clustering (fiber route analysis)
   */
  private static checkGeographicClustering(cities: string[]): boolean {
    // Turkish main fiber routes and cities they pass through
    const fiberRoutes: Record<string, string[]> = {
      'Istanbul-Ankara': ['Istanbul', 'Sakarya', 'Bolu', 'Ankara'],
      'Istanbul-Izmir': ['Istanbul', 'Bursa', 'Balikesir', 'Izmir'],
      'Ankara-Antalya': ['Ankara', 'Konya', 'Antalya'],
      'Istanbul-Bursa': ['Istanbul', 'Kocaeli', 'Bursa'],
      'Ankara-Izmir': ['Ankara', 'Afyonkarahisar', 'Izmir'],
    };

    // Check each route
    for (const [route, routeCities] of Object.entries(fiberRoutes)) {
      const affectedInRoute = cities.filter((c) => routeCities.includes(c));
      const ratio = affectedInRoute.length / routeCities.length;

      // If 60% or more of route cities are affected
      if (ratio >= 0.6) {
        return true;
      }
    }

    return false;
  }

  /**
   * Calculate time concentration (reports concentrated in short time)
   */
  private static calculateTimeConcentration(
    reports: OutageReport[],
    now: number
  ): number {
    if (reports.length === 0) return 0;

    const timestamps = reports.map((r) => r.timestamp).sort((a, b) => a - b);
    const timeSpan = timestamps[timestamps.length - 1] - timestamps[0];
    const totalWindow = now - timestamps[0];

    if (totalWindow === 0) return 1;

    // Higher concentration = more reports in shorter time
    return 1 - timeSpan / totalWindow;
  }

  /**
   * Determine likely cause based on evidence
   */
  private static determineLikelyCause(
    evidence: CrisisEvidence,
    affectedCities: number,
    affectedISPs: number
  ): string {
    if (evidence.geographicClustering && affectedISPs >= 3) {
      return 'MAIN_FIBER_CUT';
    } else if (affectedISPs >= 4 && affectedCities >= 5) {
      return 'NATIONWIDE_INFRASTRUCTURE_ISSUE';
    } else if (evidence.spike30min && affectedCities >= 3) {
      return 'REGIONAL_NETWORK_FAILURE';
    } else if (affectedISPs === 1 && affectedCities >= 3) {
      return 'ISP_SPECIFIC_CRISIS';
    } else {
      return 'UNKNOWN_LARGE_SCALE_OUTAGE';
    }
  }

  /**
   * Handle crisis detection
   */
  private static async handleCrisisDetected(crisis: CrisisAlert): Promise<void> {
    // Save to database
    await db.crisisAlerts.add(crisis);

    logger.warn('Crisis detected', {
      id: crisis.id,
      severity: crisis.severity,
      score: crisis.score,
      cities: crisis.affectedCities.length,
      isps: crisis.affectedISPs.length,
    });

    // Trigger notifications (will be implemented in notification service)
    // await NotificationService.broadcastCrisisAlert(crisis);
  }

  /**
   * Update existing crisis
   */
  private static async updateCrisis(crisisId: string, updated: CrisisAlert): Promise<void> {
    await db.crisisAlerts.update(crisisId, {
      score: updated.score,
      severity: updated.severity,
      affectedCities: updated.affectedCities,
      affectedISPs: updated.affectedISPs,
      likelyCause: updated.likelyCause,
      evidence: updated.evidence,
    });
  }

  /**
   * Get active crisis
   */
  static async getActiveCrisis(): Promise<CrisisAlert | null> {
    const now = Date.now();
    const last24Hours = now - (24 * 60 * 60 * 1000);

    // Get most recent crisis from last 24 hours
    const recentCrises = await db.crisisAlerts
      .where('startTime')
      .above(last24Hours)
      .toArray();

    if (recentCrises.length === 0) {
      return null;
    }

    // Return most recent
    return recentCrises.sort((a, b) => b.startTime - a.startTime)[0];
  }

  /**
   * Get all active crises
   */
  static async getAllActiveCrises(): Promise<CrisisAlert[]> {
    const now = Date.now();
    const last24Hours = now - (24 * 60 * 60 * 1000);

    return await db.crisisAlerts
      .where('startTime')
      .above(last24Hours)
      .toArray();
  }

  /**
   * Mark crisis as notified
   */
  static async markAsNotified(crisisId: string): Promise<void> {
    await db.crisisAlerts.update(crisisId, { notified: true });
  }

  /**
   * Helper: Group array by key
   */
  private static groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
    return array.reduce((groups, item) => {
      const groupKey = String(item[key]);
      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(item);
      return groups;
    }, {} as Record<string, T[]>);
  }
}
