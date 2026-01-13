/**
 * EXTREME UPGRADE: "Sorun Bende Mi?" - One-Click Diagnosis System
 * Multi-factor analysis to determine if outage is regional or personal
 */

import { db } from '../db/database';
import { DiagnosisResult, DiagnosisEvidence, OutageReport } from '../types';
import { IPService } from './ipService';

export class DiagnosisService {
  // Threshold configurations
  private static readonly REGIONAL_THRESHOLD = 5; // Minimum reports for regional detection
  private static readonly TIME_WINDOW_HOURS = 2; // Last 2 hours
  private static readonly SPIKE_WINDOW_MINUTES = 30; // 30-minute spike detection
  private static readonly MIN_CONFIDENCE = 60; // Minimum confidence for diagnosis

  /**
   * Quick diagnosis: "Sorun bende mi?"
   * Returns diagnosis result with confidence and evidence
   */
  static async quickDiagnosis(
    province: string,
    district: string,
    isp: string,
    userIP?: string
  ): Promise<DiagnosisResult> {
    const now = Date.now();
    const timeWindow = now - (this.TIME_WINDOW_HOURS * 60 * 60 * 1000);

    // Get IP if not provided
    let anonymizedIP = '';
    if (userIP) {
      anonymizedIP = this.anonymizeIP(userIP);
    } else {
      const ipAddress = await IPService.getIPAddress();
      if (ipAddress) {
        anonymizedIP = this.anonymizeIP(ipAddress);
      }
    }

    // 1. REGIONAL FACTOR (40% weight)
    const regionalFactor = await this.calculateRegionalFactor(
      province,
      district,
      isp,
      timeWindow
    );

    // 2. ISP FACTOR (30% weight)
    const ispFactor = await this.calculateISPFactor(isp, timeWindow);

    // 3. NEIGHBORHOOD FACTOR (20% weight)
    const neighborhoodFactor = await this.calculateNeighborhoodFactor(
      anonymizedIP,
      province,
      district,
      timeWindow
    );

    // 4. DEVICE FACTOR (10% weight) - Optional, based on recent speed tests
    const deviceFactor = await this.calculateDeviceFactor();

    // Calculate weighted diagnosis score
    const diagnosisScore =
      regionalFactor.score * 0.4 +
      ispFactor.score * 0.3 +
      neighborhoodFactor.score * 0.2 +
      deviceFactor.score * 0.1;

    // Time spike bonus
    const spikeBonus = await this.checkTimeSpike(province, district, isp, now);
    const adjustedScore = Math.min(100, diagnosisScore + spikeBonus.bonus);

    // Determine diagnosis
    let diagnosis: 'REGIONAL' | 'PERSONAL' | 'UNCERTAIN';
    let confidence = this.calculateConfidence(regionalFactor, ispFactor, neighborhoodFactor);

    if (adjustedScore >= 70) {
      diagnosis = 'REGIONAL';
    } else if (adjustedScore <= 30) {
      diagnosis = 'PERSONAL';
    } else {
      diagnosis = 'UNCERTAIN';
      confidence = Math.max(confidence - 20, 30); // Lower confidence for uncertain
    }

    // Collect evidence
    const evidence: DiagnosisEvidence[] = [
      ...regionalFactor.evidence,
      ...ispFactor.evidence,
      ...neighborhoodFactor.evidence,
      ...deviceFactor.evidence,
      ...spikeBonus.evidence,
    ];

    // Generate recommendation
    const recommendation = this.generateRecommendation(
      diagnosis,
      adjustedScore,
      evidence
    );

    const result: DiagnosisResult = {
      diagnosis,
      confidence: Math.min(confidence, 100),
      score: {
        regional: regionalFactor.score,
        isp: ispFactor.score,
        neighborhood: neighborhoodFactor.score,
        device: deviceFactor.score,
      },
      evidence,
      recommendation,
      timestamp: now,
    };

    // Save to database
    await db.diagnoses.add(result);

    return result;
  }

  /**
   * Regional Factor: Similar reports in same area
   */
  private static async calculateRegionalFactor(
    province: string,
    district: string,
    isp: string,
    timeWindow: number
  ): Promise<{ score: number; evidence: DiagnosisEvidence[] }> {
    const allReports = await db.outages
      .where('timestamp')
      .above(timeWindow)
      .toArray();

    // Filter reports in same area
    const similarReports = allReports.filter(
      (r) =>
        r.province === province &&
        r.district === district &&
        r.isp === isp
    );

    // Calculate historical average for baseline
    const historicalAvg = await this.getHistoricalAverage(province, district, isp);
    const threshold = Math.max(3, historicalAvg * 2);

    const regionalFactor = Math.min(100, (similarReports.length / threshold) * 100);

    const evidence: DiagnosisEvidence[] = [];
    if (similarReports.length >= threshold) {
      evidence.push({
        type: 'REGIONAL',
        description: `Son 2 saatte ${similarReports.length} benzer bildirim (${province}/${district}/${isp})`,
        impact: regionalFactor,
      });
    } else if (similarReports.length > 0) {
      evidence.push({
        type: 'REGIONAL',
        description: `Son 2 saatte ${similarReports.length} benzer bildirim (normal seviyede)`,
        impact: regionalFactor * 0.5,
      });
    }

    return {
      score: regionalFactor,
      evidence,
    };
  }

  /**
   * ISP Factor: General outage rate for this ISP
   */
  private static async calculateISPFactor(
    isp: string,
    timeWindow: number
  ): Promise<{ score: number; evidence: DiagnosisEvidence[] }> {
    const allReports = await db.outages
      .where('timestamp')
      .above(timeWindow)
      .toArray();

    const ispReports = allReports.filter((r) => r.isp === isp);
    const allISPReports = allReports.length;

    // Calculate ISP outage rate
    const ispOutageRate = allISPReports > 0 ? ispReports.length / allISPReports : 0;

    // Historical ISP average
    const historicalISPAvg = await this.getHistoricalISPAverage(isp);
    const ispFactor = historicalISPAvg > 0
      ? Math.min(100, (ispOutageRate / historicalISPAvg) * 100)
      : 0;

    const evidence: DiagnosisEvidence[] = [];
    if (ispFactor > 80) {
      evidence.push({
        type: 'ISP',
        description: `${isp} için kesinti oranı normalden ${Math.round(ispFactor)}% daha yüksek`,
        impact: ispFactor,
      });
    }

    return {
      score: ispFactor,
      evidence,
    };
  }

  /**
   * Neighborhood Factor: Same IP subnet (same neighborhood)
   */
  private static async calculateNeighborhoodFactor(
    anonymizedIP: string,
    province: string,
    district: string,
    timeWindow: number
  ): Promise<{ score: number; evidence: DiagnosisEvidence[] }> {
    if (!anonymizedIP) {
      return { score: 0, evidence: [] };
    }

    const allReports = await db.outages
      .where('timestamp')
      .above(timeWindow)
      .toArray();

    // Find reports with same anonymized IP (same subnet)
    const sameSubnetReports = allReports.filter((r) => {
      const reportAnonymizedIP = this.anonymizeIP(r.ipAddress);
      return reportAnonymizedIP === anonymizedIP;
    });

    const neighborhoodFactor = sameSubnetReports.length > 0 ? 80 : 0;

    const evidence: DiagnosisEvidence[] = [];
    if (sameSubnetReports.length > 0) {
      evidence.push({
        type: 'NEIGHBORHOOD',
        description: `Aynı bölgede (subnet) ${sameSubnetReports.length} bildirim`,
        impact: neighborhoodFactor,
      });
    }

    return {
      score: neighborhoodFactor,
      evidence,
    };
  }

  /**
   * Device Factor: Recent speed test anomalies
   */
  private static async calculateDeviceFactor(): Promise<{ score: number; evidence: DiagnosisEvidence[] }> {
    // Get last speed test
    const lastTest = await db.speedTests
      .orderBy('timestamp')
      .reverse()
      .first();

    if (!lastTest || Date.now() - lastTest.timestamp > 60 * 60 * 1000) {
      // No recent test or test is older than 1 hour
      return { score: 0, evidence: [] };
    }

    let deviceFactor = 0;
    const evidence: DiagnosisEvidence[] = [];

    // Check ping
    if (lastTest.ping > 500) {
      deviceFactor += 30;
      evidence.push({
        type: 'DEVICE',
        description: `Yüksek ping: ${lastTest.ping}ms (kişisel sorun olabilir)`,
        impact: 30,
      });
    }

    // Check download speed
    if (lastTest.downloadSpeed < 1) {
      deviceFactor += 50;
      evidence.push({
        type: 'DEVICE',
        description: `Çok düşük indirme hızı: ${lastTest.downloadSpeed} Mbps`,
        impact: 50,
      });
    }

    // Check packet loss
    if (lastTest.packetLoss && lastTest.packetLoss > 10) {
      deviceFactor += 20;
      evidence.push({
        type: 'DEVICE',
        description: `Yüksek paket kaybı: %${lastTest.packetLoss}`,
        impact: 20,
      });
    }

    return {
      score: Math.min(100, deviceFactor),
      evidence,
    };
  }

  /**
   * Check for time spike: Sudden increase in reports
   */
  private static async checkTimeSpike(
    province: string,
    district: string,
    isp: string,
    now: number
  ): Promise<{ bonus: number; evidence: DiagnosisEvidence[] }> {
    const spikeWindow = now - (this.SPIKE_WINDOW_MINUTES * 60 * 1000);
    const allReports = await db.outages
      .where('timestamp')
      .above(spikeWindow)
      .toArray();

    const spikeReports = allReports.filter(
      (r) =>
        r.province === province &&
        r.district === district &&
        r.isp === isp
    );

    let bonus = 0;
    const evidence: DiagnosisEvidence[] = [];

    if (spikeReports.length >= 5) {
      bonus = 30; // Significant spike bonus
      evidence.push({
        type: 'TIME_SPIKE',
        description: `Son 30 dakikada ${spikeReports.length} bildirim patlaması`,
        impact: 30,
      });
    } else if (spikeReports.length >= 3) {
      bonus = 15;
      evidence.push({
        type: 'TIME_SPIKE',
        description: `Son 30 dakikada ${spikeReports.length} bildirim`,
        impact: 15,
      });
    }

    return { bonus, evidence };
  }

  /**
   * Calculate confidence based on data availability
   */
  private static calculateConfidence(
    regional: { score: number; evidence: DiagnosisEvidence[] },
    isp: { score: number; evidence: DiagnosisEvidence[] },
    neighborhood: { score: number; evidence: DiagnosisEvidence[] }
  ): number {
    let confidence = 50; // Base confidence

    // More evidence = higher confidence
    const totalEvidence = regional.evidence.length + isp.evidence.length + neighborhood.evidence.length;
    confidence += Math.min(30, totalEvidence * 10);

    // Data points availability
    const hasRegionalData = regional.evidence.length > 0;
    const hasISPData = isp.evidence.length > 0;
    const hasNeighborhoodData = neighborhood.evidence.length > 0;

    if (hasRegionalData && hasISPData) confidence += 10;
    if (hasNeighborhoodData) confidence += 10;

    return Math.min(100, confidence);
  }

  /**
   * Generate user-friendly recommendation
   */
  private static generateRecommendation(
    diagnosis: 'REGIONAL' | 'PERSONAL' | 'UNCERTAIN',
    score: number,
    evidence: DiagnosisEvidence[]
  ): string {
    switch (diagnosis) {
      case 'REGIONAL':
        const regionalEvidence = evidence.filter(e => e.type === 'REGIONAL');
        const regionalCount = regionalEvidence.length > 0 
          ? regionalEvidence[0].description.match(/\d+/)?.[0] || 'birkaç'
          : 'birkaç';
        return `Bu bir bölgesel kesinti gibi görünüyor (${Math.round(score)}% olasılık). ` +
          `Benzer konumlarda ${regionalCount} bildirim var. ` +
          `ISP'nizden haber bekleyin veya teknik desteği arayın.`;

      case 'PERSONAL':
        const personalScore = Math.round(100 - score);
        return `Bu muhtemelen kişisel bir sorun (${personalScore}% olasılık). ` +
          `Modem/router'ı yeniden başlatmayı deneyin. Sorun devam ederse ISP teknik desteği ile iletişime geçin.`;

      case 'UNCERTAIN':
        return `Durum belirsiz. Daha fazla veri toplamak için birkaç dakika bekleyin. ` +
          `Eğer sorun devam ederse bildirim yapın - bu veriler analizi iyileştirmeye yardımcı olur.`;

      default:
        return 'Analiz tamamlandı. Detaylı bilgi için evidence bölümüne bakın.';
    }
  }

  /**
   * Helper: Get historical average for baseline
   */
  private static async getHistoricalAverage(
    province: string,
    district: string,
    isp: string
  ): Promise<number> {
    // Get reports from last 7 days (same day of week, same hour)
    const now = new Date();
    const sameTimeLastWeek = now.getTime() - (7 * 24 * 60 * 60 * 1000);
    const weekAgo = sameTimeLastWeek - (2 * 60 * 60 * 1000); // 2 hours window

    const historicalReports = await db.outages
      .where('timestamp')
      .between(weekAgo, sameTimeLastWeek)
      .toArray();

    const similarHistorical = historicalReports.filter(
      (r) => r.province === province && r.district === district && r.isp === isp
    );

    return similarHistorical.length / 7; // Average per day
  }

  /**
   * Helper: Get historical ISP average
   */
  private static async getHistoricalISPAverage(isp: string): Promise<number> {
    const now = Date.now();
    const last7Days = now - (7 * 24 * 60 * 60 * 1000);

    const allHistorical = await db.outages
      .where('timestamp')
      .above(last7Days)
      .toArray();

    const ispHistorical = allHistorical.filter((r) => r.isp === isp);

    return allHistorical.length > 0 ? ispHistorical.length / allHistorical.length : 0;
  }

  /**
   * Helper: Anonymize IP (subnet-based)
   */
  private static anonymizeIP(ip: string): string {
    const parts = ip.split('.');
    if (parts.length === 4) {
      // IPv4: Set last octet to 0
      parts[3] = '0';
      return parts.join('.');
    }
    return ip; // Return as-is for IPv6 or invalid IPs
  }

  /**
   * Get diagnosis history for a user
   */
  static async getDiagnosisHistory(limit: number = 10): Promise<DiagnosisResult[]> {
    return await db.diagnoses
      .orderBy('timestamp')
      .reverse()
      .limit(limit)
      .toArray();
  }

  /**
   * Get latest diagnosis
   */
  static async getLatestDiagnosis(): Promise<DiagnosisResult | null> {
    return await db.diagnoses
      .orderBy('timestamp')
      .reverse()
      .first() || null;
  }
}
