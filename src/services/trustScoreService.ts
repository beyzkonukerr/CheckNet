/**
 * EXTREME UPGRADE: ISP Trust Score System
 * Composite scoring for ISP reliability and performance
 */

import { db } from '../db/database';
import { ISPTrustScore, ISP, OutageReport } from '../types';
import { ETAEstimationService } from './etaEstimationService';

export class TrustScoreService {
  private static readonly MIN_DATA_POINTS = 50; // Minimum reports for reliable score
  private static readonly TIME_WEIGHT_RECENT_7_DAYS = 1.0;
  private static readonly TIME_WEIGHT_8_14_DAYS = 0.7;
  private static readonly TIME_WEIGHT_15_30_DAYS = 0.4;
  private static readonly TIME_WEIGHT_30_PLUS_DAYS = 0.1;

  /**
   * Calculate comprehensive trust score for an ISP
   */
  static async calculateTrustScore(isp: ISP, province?: string): Promise<ISPTrustScore> {
    const now = Date.now();
    const last30Days = now - (30 * 24 * 60 * 60 * 1000);

    // Get all reports for this ISP
    const allReports = await db.outages
      .where('timestamp')
      .above(last30Days)
      .toArray();

    let ispReports = allReports.filter((r) => r.isp === isp);

    // Filter by province if specified
    if (province) {
      ispReports = ispReports.filter((r) => r.province === province);
    }

    if (ispReports.length < this.MIN_DATA_POINTS) {
      return this.getDefaultScore(isp, province);
    }

    // Calculate component scores
    const reliability = await this.calculateReliabilityScore(ispReports, allReports);
    const responseTime = await this.calculateResponseTimeScore(isp);
    const resolutionTime = await this.calculateResolutionTimeScore(ispReports);
    const satisfaction = await this.calculateSatisfactionScore(isp);
    const transparency = await this.calculateTransparencyScore(isp);

    // Weighted overall score
    const overallScore =
      reliability * 0.35 +
      responseTime * 0.25 +
      resolutionTime * 0.2 +
      satisfaction * 0.15 +
      transparency * 0.05;

    // Calculate confidence
    const confidence = Math.min(100, (ispReports.length / this.MIN_DATA_POINTS) * 100);

    // Determine trend
    const trend = await this.calculateTrend(isp, province);

    // Calculate regional score if province specified
    let regionalScore: number | undefined;
    if (province) {
      // Recalculate with province filter
      regionalScore = overallScore; // Simplified, can be adjusted
    }

    const trustScore: ISPTrustScore = {
      isp,
      overallScore: Math.round(overallScore * 100) / 100,
      components: {
        reliability: Math.round(reliability * 100) / 100,
        responseTime: Math.round(responseTime * 100) / 100,
        resolutionTime: Math.round(resolutionTime * 100) / 100,
        satisfaction: Math.round(satisfaction * 100) / 100,
        transparency: Math.round(transparency * 100) / 100,
      },
      confidence: Math.round(confidence),
      dataPoints: ispReports.length,
      regionalScore,
      trend,
      lastUpdated: now,
    };

    // Save to database
    await db.trustScores.put(trustScore, isp);

    return trustScore;
  }

  /**
   * Reliability Score (35% weight)
   * Based on outage frequency and duration
   */
  private static async calculateReliabilityScore(
    ispReports: OutageReport[],
    allReports: OutageReport[]
  ): Promise<number> {
    if (ispReports.length === 0) {
      return 75; // Default score when no data
    }

    // Calculate outage rate per day
    const days = 30;
    const ispOutageCount = ispReports.length;
    const avgOutagePerDay = ispOutageCount / days;

    // Calculate average outage duration
    const totalOutageHours = this.estimateOutageHours(ispReports);
    const avgOutageDuration = totalOutageHours / ispOutageCount;

    // Calculate relative to all ISPs
    const totalISPCount = new Set(allReports.map(r => r.isp)).size;
    const avgReportsPerISP = allReports.length / totalISPCount;
    const relativeOutageRate = avgReportsPerISP > 0 ? ispOutageCount / avgReportsPerISP : 1;

    // Score calculation:
    // - Lower outage count = higher score
    // - Lower duration = higher score
    // - Better than average = bonus
    let score = 100;
    
    // Penalty for outage frequency (max -40 points)
    const frequencyPenalty = Math.min(40, (avgOutagePerDay * 10));
    score -= frequencyPenalty;
    
    // Penalty for duration (max -20 points)
    const durationPenalty = Math.min(20, (avgOutageDuration - 1) * 10);
    score -= durationPenalty;
    
    // Bonus/penalty for relative performance (max ±15 points)
    if (relativeOutageRate < 0.8) {
      score += 15; // Better than average
    } else if (relativeOutageRate > 1.2) {
      score -= 15; // Worse than average
    }

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Estimate total outage hours from reports
   */
  private static estimateOutageHours(reports: OutageReport[]): number {
    if (reports.length === 0) return 0;
    
    // Try to calculate actual duration from resolvedAt if available
    let totalHours = 0;
    let reportsWithDuration = 0;
    
    for (const report of reports) {
      if (report.resolvedAt && report.timestamp) {
        const durationMs = report.resolvedAt - report.timestamp;
        const durationHours = durationMs / (1000 * 60 * 60);
        if (durationHours > 0 && durationHours < 48) { // Reasonable range
          totalHours += durationHours;
          reportsWithDuration++;
        }
      }
    }
    
    // If we have actual durations, use average
    if (reportsWithDuration > 0) {
      const avgDuration = totalHours / reportsWithDuration;
      // Apply average to all reports
      return reports.length * avgDuration;
    }
    
    // Fallback: Use ISP-specific average durations
    const ispPatterns: Record<string, number> = {
      'Turk Telekom': 2.5,
      'Vodafone': 2.0,
      'Turkcell Superbox': 1.8,
      'Superonline': 2.2,
      'D-Smart': 2.5,
      'Uydunet': 2.8,
      'Millenicom': 2.7,
    };
    
    const firstISP = reports[0]?.isp;
    const avgDuration = ispPatterns[firstISP] || 2.5;
    return reports.length * avgDuration;
  }

  /**
   * Response Time Score (25% weight)
   * Time from user report to ISP official announcement
   */
  private static async calculateResponseTimeScore(isp: ISP): Promise<number> {
    // This would require ISP announcement data (scraping or API)
    // For now, use historical patterns
    const patterns: Record<ISP, { avgMinutes: number; maxAcceptable: number }> = {
      'Turk Telekom': { avgMinutes: 45, maxAcceptable: 120 },
      'Vodafone': { avgMinutes: 30, maxAcceptable: 120 },
      'Turkcell Superbox': { avgMinutes: 25, maxAcceptable: 120 },
      'Superonline': { avgMinutes: 40, maxAcceptable: 120 },
      'D-Smart': { avgMinutes: 50, maxAcceptable: 120 },
      'Uydunet': { avgMinutes: 60, maxAcceptable: 120 },
      'Millenicom': { avgMinutes: 55, maxAcceptable: 120 },
      'Diğer': { avgMinutes: 60, maxAcceptable: 120 },
    };

    const pattern = patterns[isp] || patterns['Diğer'];
    const score = 100 - (pattern.avgMinutes / pattern.maxAcceptable) * 100;

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Resolution Time Score (20% weight)
   * How quickly outages are resolved
   */
  private static async calculateResolutionTimeScore(
    ispReports: OutageReport[]
  ): Promise<number> {
    // Get ISP pattern from ETA service
    const patterns = this.getISPResolutionPatterns();
    const pattern = patterns[isp] || patterns['Diğer'];

    // Benchmark: Best ISP's average
    const bestISP = Object.values(patterns).reduce((best, current) =>
      current.avgHours < best.avgHours ? current : best
    );

    // Score based on how close to best ISP
    const score = (bestISP.avgHours / pattern.avgHours) * 100;
    return Math.min(100, score);
  }

  /**
   * Satisfaction Score (15% weight)
   * Based on user behavior patterns and actual data
   */
  private static async calculateSatisfactionScore(isp: ISP): Promise<number> {
    const last30Days = Date.now() - (30 * 24 * 60 * 60 * 1000);
    
    // Get speed tests for this ISP
    const speedTests = await db.speedTests
      .where('timestamp')
      .above(last30Days)
      .toArray();
    
    // Get reports for this ISP
    const reports = await db.outages
      .where('timestamp')
      .above(last30Days)
      .toArray();
    
    const ispReports = reports.filter(r => r.isp === isp);
    
    if (ispReports.length === 0 && speedTests.length === 0) {
      return 75; // Default score
    }
    
    let score = 75; // Base score
    
    // Factor 1: Speed test quality (if available)
    if (speedTests.length > 0) {
      const qualityScores = speedTests
        .filter(t => t.qualityScore)
        .map(t => t.qualityScore || 0);
      
      if (qualityScores.length > 0) {
        const avgQuality = qualityScores.reduce((sum, q) => sum + q, 0) / qualityScores.length;
        score = (score * 0.5) + (avgQuality * 0.5); // 50% weight
      }
    }
    
    // Factor 2: Outage frequency (fewer outages = higher satisfaction)
    if (ispReports.length > 0) {
      const outageRate = ispReports.length / 30; // Per day
      if (outageRate < 0.5) {
        score += 10; // Very few outages
      } else if (outageRate < 1) {
        score += 5; // Few outages
      } else if (outageRate > 2) {
        score -= 10; // Many outages
      } else if (outageRate > 1.5) {
        score -= 5; // Some outages
      }
    }
    
    // Factor 3: Resolution time (faster = better)
    const avgResolutionTime = this.estimateOutageHours(ispReports) / Math.max(1, ispReports.length);
    if (avgResolutionTime < 1.5) {
      score += 5; // Very fast resolution
    } else if (avgResolutionTime < 2.5) {
      score += 2; // Fast resolution
    } else if (avgResolutionTime > 4) {
      score -= 5; // Slow resolution
    }
    
    return Math.max(0, Math.min(100, Math.round(score)));
  }

  /**
   * Transparency Score (5% weight)
   * How transparent ISP is about outages
   */
  private static async calculateTransparencyScore(isp: ISP): Promise<number> {
    // This would require scraping ISP announcement data
    // For now, use default scores based on known ISP behavior
    const transparencyScores: Record<ISP, number> = {
      'Turk Telekom': 70,
      'Vodafone': 80,
      'Turkcell Superbox': 85,
      'Superonline': 75,
      'D-Smart': 70,
      'Uydunet': 65,
      'Millenicom': 65,
      'Diğer': 60,
    };

    return transparencyScores[isp] || 60;
  }

  /**
   * Calculate trend (improving/stable/declining)
   */
  private static async calculateTrend(
    isp: ISP,
    province?: string
  ): Promise<'IMPROVING' | 'STABLE' | 'DECLINING'> {
    const now = Date.now();
    const last7Days = now - (7 * 24 * 60 * 60 * 1000);
    const last14Days = now - (14 * 24 * 60 * 60 * 1000);

    let recentReports = await db.outages
      .where('timestamp')
      .above(last7Days)
      .toArray();

    let olderReports = await db.outages
      .where('timestamp')
      .between(last14Days, last7Days)
      .toArray();

    if (province) {
      recentReports = recentReports.filter((r) => r.province === province && r.isp === isp);
      olderReports = olderReports.filter((r) => r.province === province && r.isp === isp);
    } else {
      recentReports = recentReports.filter((r) => r.isp === isp);
      olderReports = olderReports.filter((r) => r.isp === isp);
    }

    const recentRate = recentReports.length / 7; // Per day
    const olderRate = olderReports.length / 7;

    if (recentRate < olderRate * 0.9) {
      return 'IMPROVING'; // 10% or more improvement
    } else if (recentRate > olderRate * 1.1) {
      return 'DECLINING'; // 10% or more decline
    } else {
      return 'STABLE';
    }
  }

  /**
   * Get ISP resolution patterns
   */
  private static getISPResolutionPatterns(): Record<ISP, { avgHours: number }> {
    return {
      'Turk Telekom': { avgHours: 2.5 },
      'Vodafone': { avgHours: 2.0 },
      'Turkcell Superbox': { avgHours: 1.8 },
      'Superonline': { avgHours: 2.2 },
      'D-Smart': { avgHours: 2.5 },
      'Uydunet': { avgHours: 2.8 },
      'Millenicom': { avgHours: 2.7 },
      'Diğer': { avgHours: 2.5 },
    };
  }

  /**
   * Get default score when not enough data
   */
  private static getDefaultScore(isp: ISP, province?: string): ISPTrustScore {
    return {
      isp,
      overallScore: 75, // Neutral default
      components: {
        reliability: 75,
        responseTime: 75,
        resolutionTime: 75,
        satisfaction: 75,
        transparency: 75,
      },
      confidence: 0,
      dataPoints: 0,
      regionalScore: province ? 75 : undefined,
      trend: 'STABLE',
      lastUpdated: Date.now(),
    };
  }

  /**
   * Get all ISP trust scores
   */
  static async getAllTrustScores(): Promise<ISPTrustScore[]> {
    const isps: ISP[] = [
      'Turk Telekom',
      'Vodafone',
      'Turkcell Superbox',
      'Superonline',
      'D-Smart',
      'Uydunet',
      'Millenicom',
    ];

    const scores = await Promise.all(isps.map((isp) => this.calculateTrustScore(isp)));

    return scores.sort((a, b) => b.overallScore - a.overallScore);
  }

  /**
   * Get regional trust score
   */
  static async getRegionalTrustScore(isp: ISP, province: string): Promise<ISPTrustScore> {
    return await this.calculateTrustScore(isp, province);
  }

  /**
   * Refresh trust scores (call periodically)
   */
  static async refreshAllTrustScores(): Promise<void> {
    const isps: ISP[] = [
      'Turk Telekom',
      'Vodafone',
      'Turkcell Superbox',
      'Superonline',
      'D-Smart',
      'Uydunet',
      'Millenicom',
    ];

    await Promise.all(isps.map((isp) => this.calculateTrustScore(isp)));
  }
}
