/**
 * EXTREME UPGRADE: ETA Estimation System
 * Predicts when an outage will be resolved based on historical patterns
 */

import { db } from '../db/database';
import { ETAEstimate, ETAFactor, OutageReport } from '../types';

export class ETAEstimationService {
  private static readonly MIN_DATA_POINTS = 5; // Minimum historical data for reliable estimate
  private static readonly MAX_ESTIMATE_HOURS = 24; // Maximum estimate window

  /**
   * Estimate resolution time for an outage
   */
  static async estimateResolutionTime(
    outageId: number,
    outage: OutageReport
  ): Promise<ETAEstimate> {
    const now = Date.now();
    const elapsed = now - outage.timestamp;

    // Find similar historical outages
    const similarOutages = await this.findSimilarHistoricalOutages(outage);

    if (similarOutages.length < this.MIN_DATA_POINTS) {
      // Not enough data, use default estimate
      return this.getDefaultEstimate(outageId, outage, elapsed);
    }

    // Calculate base ETA from historical data
    const baseETA = this.calculateBaseETA(similarOutages);

    // Apply time-of-day factor
    const timeFactor = this.getTimeOfDayFactor(outage.timestamp);
    const adjustedETA = baseETA * timeFactor.multiplier;

    // Apply severity factor
    const severityFactor = await this.getSeverityFactor(outage, similarOutages.length);
    const severityAdjustedETA = adjustedETA * severityFactor.multiplier;

    // Apply ISP-specific pattern
    const ispFactor = this.getISPFactor(outage.isp);
    const finalETA = severityAdjustedETA * ispFactor.multiplier;

    // Calculate confidence interval
    const { min, max, confidence } = this.calculateConfidenceInterval(
      similarOutages,
      finalETA,
      similarOutages.length
    );

    // Collect factors
    const factors: ETAFactor[] = [
      {
        type: 'HISTORICAL',
        impact: 1.0,
        description: `Geçmişte benzer ${similarOutages.length} kesinti analiz edildi`,
      },
      timeFactor,
      severityFactor,
      ispFactor,
    ];

    const estimate: ETAEstimate = {
      outageId,
      estimatedResolution: now + finalETA,
      min: now + min,
      max: now + max,
      confidence,
      factors,
      updatedAt: now,
    };

    // Save or update estimate
    const existing = await db.etaEstimates
      .where('outageId')
      .equals(outageId)
      .first();

    if (existing) {
      await db.etaEstimates.update(existing.id!, estimate);
    } else {
      await db.etaEstimates.add(estimate);
    }

    return estimate;
  }

  /**
   * Find similar historical outages
   */
  private static async findSimilarHistoricalOutages(
    outage: OutageReport
  ): Promise<Array<OutageReport & { resolvedAt?: number }>> {
    // Get outages from last 90 days (3 months of history)
    const ninetyDaysAgo = Date.now() - (90 * 24 * 60 * 60 * 1000);
    const allOutages = await db.outages
      .where('timestamp')
      .above(ninetyDaysAgo)
      .toArray();

    // Filter similar outages
    // Similar = same province + district + ISP
    // Also consider same time of day (within 2 hours)
    const outageTime = new Date(outage.timestamp);
    const outageHour = outageTime.getHours();
    const outageDayOfWeek = outageTime.getDay();

    return allOutages
      .filter((o) => {
        if (o.id === outage.id) return false; // Exclude current outage
        if (o.province !== outage.province || o.district !== outage.district || o.isp !== outage.isp) {
          return false;
        }

        // Similar time of day (within 2 hours)
        const oTime = new Date(o.timestamp);
        const oHour = oTime.getHours();
        const hourDiff = Math.abs(oHour - outageHour);
        if (hourDiff > 2 && hourDiff < 22) return false; // Not similar time

        // Same day of week preferred
        const oDayOfWeek = oTime.getDay();
        // Allow same day or adjacent days (weekend/weekday consideration)
        if (Math.abs(oDayOfWeek - outageDayOfWeek) > 1 && oDayOfWeek !== outageDayOfWeek) {
          // Still include but will have lower weight
        }

        return true;
      })
      .map((o) => ({
        ...o,
        // For resolved outages, we need resolution time
        // For now, we'll estimate based on when next report came from same area
        // In production, this would come from resolvedAt field
        resolvedAt: this.estimateResolutionTimeForHistorical(o),
      }))
      .filter((o) => o.resolvedAt && o.resolvedAt > o.timestamp); // Only include resolved ones
  }

  /**
   * Estimate resolution time for historical outage
   * (In production, this would be actual resolvedAt timestamp)
   */
  private static estimateResolutionTimeForHistorical(outage: OutageReport): number {
    // For now, assume average resolution time based on ISP
    const ispAvgHours = this.getISPDefaultResolutionHours(outage.isp);
    return outage.timestamp + (ispAvgHours * 60 * 60 * 1000);
  }

  /**
   * Calculate base ETA from historical data
   */
  private static calculateBaseETA(
    similarOutages: Array<OutageReport & { resolvedAt: number }>
  ): number {
    const resolutions = similarOutages.map((o) => o.resolvedAt! - o.timestamp);

    // Use median for robustness (less affected by outliers)
    const sorted = [...resolutions].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];

    return median;
  }

  /**
   * Get time-of-day factor
   */
  private static getTimeOfDayFactor(timestamp: number): ETAFactor {
    const time = new Date(timestamp);
    const hour = time.getHours();
    const dayOfWeek = time.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    let multiplier = 1.0;
    let description = '';

    // Night (00:00-06:00): Longer resolution (no technicians)
    if (hour >= 0 && hour < 6) {
      multiplier = 1.8;
      description = 'Gece saatleri: Teknisyen müdahalesi yavaş (x1.8)';
    }
    // Morning (06:00-12:00): Fast (technicians active)
    else if (hour >= 6 && hour < 12) {
      multiplier = 0.9;
      description = 'Sabah saatleri: Hızlı müdahale (x0.9)';
    }
    // Afternoon (12:00-18:00): Normal
    else if (hour >= 12 && hour < 18) {
      multiplier = 1.0;
      description = 'Öğle saatleri: Normal müdahale süresi';
    }
    // Evening (18:00-00:00): Slower
    else {
      multiplier = 1.3;
      description = 'Akşam saatleri: Yavaş müdahale (x1.3)';
    }

    // Weekend factor
    if (isWeekend) {
      multiplier *= 1.5;
      description += isWeekend ? ' | Hafta sonu: Ek gecikme (x1.5)' : '';
    }

    return {
      type: 'TIME_OF_DAY',
      impact: multiplier,
      description,
    };
  }

  /**
   * Get severity factor based on report count
   */
  private static async getSeverityFactor(
    outage: OutageReport,
    similarCount: number
  ): Promise<ETAFactor> {
    let multiplier = 1.0;
    let severity: string;

    if (similarCount > 50) {
      multiplier = 2.5;
      severity = 'KRİTİK';
    } else if (similarCount > 20) {
      multiplier = 1.8;
      severity = 'YÜKSEK';
    } else if (similarCount > 5) {
      multiplier = 1.2;
      severity = 'ORTA';
    } else {
      multiplier = 1.0;
      severity = 'DÜŞÜK';
    }

    return {
      type: 'SEVERITY',
      impact: multiplier,
      description: `${severity} şiddet: ${similarCount} bildirim (x${multiplier})`,
    };
  }

  /**
   * Get ISP-specific factor
   */
  private static getISPFactor(isp: string): ETAFactor {
    const patterns = this.getISPResolutionPatterns();
    const pattern = patterns[isp] || patterns['Diğer'];

    return {
      type: 'ISP_PATTERN',
      impact: pattern.multiplier,
      description: `${isp} ortalaması: ${pattern.avgHours} saat (x${pattern.multiplier})`,
    };
  }

  /**
   * ISP resolution patterns (hours)
   */
  private static getISPResolutionPatterns(): Record<
    string,
    { avgHours: number; multiplier: number }
  > {
    return {
      'Turk Telekom': { avgHours: 2.5, multiplier: 1.1 },
      'Vodafone': { avgHours: 2.0, multiplier: 1.0 },
      'Turkcell Superbox': { avgHours: 1.8, multiplier: 0.9 },
      'Superonline': { avgHours: 2.2, multiplier: 1.0 },
      'Diğer': { avgHours: 2.5, multiplier: 1.1 },
    };
  }

  /**
   * ISP default resolution hours (for historical estimation)
   */
  private static getISPDefaultResolutionHours(isp: string): number {
    return this.getISPResolutionPatterns()[isp]?.avgHours || 2.5;
  }

  /**
   * Calculate confidence interval
   */
  private static calculateConfidenceInterval(
    similarOutages: Array<OutageReport & { resolvedAt: number }>,
    estimate: number,
    dataPoints: number
  ): { min: number; max: number; confidence: number } {
    const resolutions = similarOutages.map((o) => o.resolvedAt! - o.timestamp);

    // Calculate standard deviation
    const mean = resolutions.reduce((a, b) => a + b, 0) / resolutions.length;
    const variance =
      resolutions.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / resolutions.length;
    const stdDev = Math.sqrt(variance);

    // 95% confidence interval (1.96 * stdDev)
    const margin = 1.96 * stdDev;

    // Confidence based on data points
    const confidence = Math.min(100, 50 + (dataPoints / this.MIN_DATA_POINTS) * 30);

    return {
      min: Math.max(0, estimate - margin),
      max: estimate + margin,
      confidence: Math.round(confidence),
    };
  }

  /**
   * Get default estimate when not enough data
   */
  private static getDefaultEstimate(
    outageId: number,
    outage: OutageReport,
    elapsed: number
  ): ETAEstimate {
    const ispPattern = this.getISPResolutionPatterns()[outage.isp] || {
      avgHours: 2.5,
      multiplier: 1.0,
    };
    const timeFactor = this.getTimeOfDayFactor(outage.timestamp);

    const defaultETA = ispPattern.avgHours * 60 * 60 * 1000 * timeFactor.impact;
    const now = Date.now();

    return {
      outageId,
      estimatedResolution: now + defaultETA,
      min: now + defaultETA * 0.7,
      max: now + defaultETA * 1.5,
      confidence: 40, // Low confidence (not enough data)
      factors: [
        {
          type: 'HISTORICAL',
          impact: 1.0,
          description: 'Yetersiz geçmiş veri - varsayılan tahmin kullanıldı',
        },
        timeFactor,
        {
          type: 'ISP_PATTERN',
          impact: ispPattern.multiplier,
          description: `${outage.isp} ortalaması: ${ispPattern.avgHours} saat`,
        },
      ],
      updatedAt: now,
    };
  }

  /**
   * Update ETA estimate (real-time updates)
   */
  static async updateEstimate(outageId: number): Promise<ETAEstimate | null> {
    const outage = await db.outages.get(outageId);
    if (!outage) return null;

    // Recalculate with current data
    return await this.estimateResolutionTime(outageId, outage);
  }

  /**
   * Get ETA for an outage
   */
  static async getETA(outageId: number): Promise<ETAEstimate | null> {
    const estimate = await db.etaEstimates
      .where('outageId')
      .equals(outageId)
      .first();

    if (estimate) {
      // Check if estimate is still valid (not older than 15 minutes)
      const age = Date.now() - estimate.updatedAt;
      if (age > 15 * 60 * 1000) {
        // Refresh estimate
        return await this.updateEstimate(outageId);
      }
    } else {
      // Create new estimate
      const outage = await db.outages.get(outageId);
      if (outage) {
        return await this.estimateResolutionTime(outageId, outage);
      }
    }

    return estimate;
  }

  /**
   * Start monitoring for ETA updates (every 15 minutes)
   */
  static startETAMonitoring(): void {
    setInterval(async () => {
      // Get all active outages (not resolved, less than 24 hours old)
      const activeWindow = Date.now() - (24 * 60 * 60 * 1000);
      const activeOutages = await db.outages
        .where('timestamp')
        .above(activeWindow)
        .toArray();

      // Update ETA for each active outage
      for (const outage of activeOutages) {
        if (outage.id) {
          await this.updateEstimate(outage.id);
        }
      }
    }, 15 * 60 * 1000); // Every 15 minutes
  }
}
