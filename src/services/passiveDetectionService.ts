/**
 * EXTREME UPGRADE: Passive + Active Outage Detection
 * Background monitoring without user interaction
 */

import { db } from '../db/database';
import { PassiveDetection, HealthCheckResult, HealthCheckDetail } from '../types';
import { IPService } from './ipService';
import { logger } from '../utils/logger';
import { DiagnosisService } from './diagnosisService';

export class PassiveDetectionService {
  private static healthCheckInterval: number | null = null;
  private static readonly CHECK_INTERVAL = 60 * 1000; // 1 minute
  private static readonly OFFLINE_TRACKING_THRESHOLD = 60 * 1000; // 1 minute offline = outage

  /**
   * Start passive monitoring (background health checks)
   */
  static startMonitoring(): void {
    if (this.healthCheckInterval) {
      logger.warn('Passive monitoring already started');
      return;
    }

    logger.info('Starting passive outage detection monitoring');

    // Initial health check
    this.performHealthCheck();

    // Periodic health checks
    this.healthCheckInterval = window.setInterval(() => {
      this.performHealthCheck();
    }, this.CHECK_INTERVAL);

    // Listen for online/offline events
    this.setupNetworkListeners();
  }

  /**
   * Stop passive monitoring
   */
  static stopMonitoring(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
      logger.info('Passive monitoring stopped');
    }
  }

  /**
   * Perform background health check
   */
  private static async performHealthCheck(): Promise<void> {
    try {
      const health = await this.checkHealth();

      if (health.status === 'OUTAGE' || health.status === 'DEGRADED') {
        await this.recordPassiveDetection(health);
      }
    } catch (error) {
      logger.error('Health check failed', { error });
    }
  }

  /**
   * Comprehensive health check
   */
  static async checkHealth(): Promise<HealthCheckResult> {
    const checks: Promise<HealthCheckDetail>[] = [
      this.checkDNS('google.com'),
      this.checkHTTP('https://www.google.com/favicon.ico'),
      this.checkHTTP('https://1.1.1.1'), // Cloudflare DNS
      this.checkHTTP('https://8.8.8.8'), // Google DNS
      this.measureLatency('https://www.google.com'),
    ];

    const results = await Promise.allSettled(checks);
    const checkDetails: HealthCheckDetail[] = results.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        return {
          type: ['DNS', 'HTTP', 'HTTP', 'HTTP', 'LATENCY'][index] as any,
          url: 'unknown',
          success: false,
          error: result.reason?.message || 'Unknown error',
        };
      }
    });

    const successCount = checkDetails.filter((c) => c.success).length;
    const successRate = successCount / checkDetails.length;

    let status: 'OUTAGE' | 'DEGRADED' | 'HEALTHY';
    if (successRate < 0.3) {
      status = 'OUTAGE';
    } else if (successRate < 0.7) {
      status = 'DEGRADED';
    } else {
      status = 'HEALTHY';
    }

    return {
      status,
      successRate,
      checks: checkDetails,
      timestamp: Date.now(),
    };
  }

  /**
   * DNS resolution check
   */
  private static async checkDNS(hostname: string): Promise<HealthCheckDetail> {
    const startTime = performance.now();
    try {
      // DNS check via fetch (will resolve DNS)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      await fetch(`https://${hostname}`, {
        method: 'HEAD',
        mode: 'no-cors',
        signal: controller.signal,
        cache: 'no-store',
      });

      clearTimeout(timeoutId);
      const latency = performance.now() - startTime;

      return {
        type: 'DNS',
        url: hostname,
        success: true,
        latency: Math.round(latency),
      };
    } catch (error: any) {
      return {
        type: 'DNS',
        url: hostname,
        success: false,
        error: error.message || 'DNS resolution failed',
      };
    }
  }

  /**
   * HTTP connectivity check
   */
  private static async checkHTTP(url: string): Promise<HealthCheckDetail> {
    const startTime = performance.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(url, {
        method: 'HEAD',
        cache: 'no-store',
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const latency = performance.now() - startTime;

      return {
        type: 'HTTP',
        url,
        success: response.ok || response.type === 'opaque', // CORS ok
        latency: Math.round(latency),
      };
    } catch (error: any) {
      return {
        type: 'HTTP',
        url,
        success: false,
        error: error.message || 'HTTP request failed',
      };
    }
  }

  /**
   * Latency measurement
   */
  private static async measureLatency(url: string): Promise<HealthCheckDetail> {
    const latencies: number[] = [];
    const attempts = 3;

    for (let i = 0; i < attempts; i++) {
      const startTime = performance.now();
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000);

        await fetch(url, {
          method: 'HEAD',
          mode: 'no-cors',
          cache: 'no-store',
          signal: controller.signal,
        });

        clearTimeout(timeoutId);
        latencies.push(performance.now() - startTime);
      } catch (error) {
        // Failed attempt, continue
      }
    }

    if (latencies.length === 0) {
      return {
        type: 'LATENCY',
        url,
        success: false,
        error: 'All latency measurements failed',
      };
    }

    const avgLatency = latencies.reduce((a, b) => a + b, 0) / latencies.length;

    return {
      type: 'LATENCY',
      url,
      success: true,
      latency: Math.round(avgLatency),
    };
  }

  /**
   * Record passive detection
   */
  private static async recordPassiveDetection(health: HealthCheckResult): Promise<void> {
    try {
      // Get IP info for anonymization
      const ipAddress = await IPService.getIPAddress();
      const anonymizedIP = ipAddress ? this.anonymizeIP(ipAddress) : '';

      const detection: PassiveDetection = {
        type: 'HEALTH_CHECK',
        detectedAt: Date.now(),
        healthCheck: health,
        severity: health.status === 'OUTAGE' ? 'OUTAGE' : 'DEGRADED',
        anonymizedIP,
        verified: false, // Not yet verified by user
        confidence: health.successRate < 0.3 ? 0.8 : 0.6, // High confidence for outage, medium for degraded
        synced: false,
      };

      await db.passiveDetections.add(detection);

      logger.info('Passive detection recorded', {
        type: detection.type,
        severity: detection.severity,
        confidence: detection.confidence,
      });

      // If outage detected, try to get location info for better diagnosis
      if (health.status === 'OUTAGE' && ipInfo) {
        // Try to trigger diagnosis if we have location data
        // This will be done when user opens the app
      }
    } catch (error) {
      logger.error('Failed to record passive detection', { error });
    }
  }

  /**
   * Setup network status listeners
   */
  private static setupNetworkListeners(): void {
    let offlineStartTime: number | null = null;

    window.addEventListener('offline', () => {
      offlineStartTime = Date.now();
      logger.info('Network offline detected');
    });

    window.addEventListener('online', async () => {
      if (offlineStartTime) {
        const duration = Date.now() - offlineStartTime;
        logger.info('Network online restored', { duration });

        if (duration >= this.OFFLINE_TRACKING_THRESHOLD) {
          await this.recordOfflineEvent(duration, offlineStartTime);
        }

        offlineStartTime = null;

        // Trigger health check after coming online
        setTimeout(() => {
          this.performHealthCheck();
        }, 2000); // Wait 2 seconds for connection to stabilize
      }
    });
  }

  /**
   * Record offline event as passive detection
   */
  private static async recordOfflineEvent(
    duration: number,
    startTime: number
  ): Promise<void> {
    try {
      const ipInfo = await IPService.getIPInfo();
      const anonymizedIP = ipInfo ? this.anonymizeIP(ipInfo.ip) : '';

      const detection: PassiveDetection = {
        type: 'OFFLINE_EVENT',
        detectedAt: startTime,
        duration,
        severity: 'OUTAGE',
        anonymizedIP,
        verified: false,
        confidence: 0.9, // High confidence for offline events
        synced: false,
      };

      await db.passiveDetections.add(detection);
      logger.info('Offline event recorded', { duration });
    } catch (error) {
      logger.error('Failed to record offline event', { error });
    }
  }

  /**
   * Record speed test anomaly
   */
  static async recordSpeedAnomaly(
    speedTestResult: {
      downloadSpeed: number;
      ping: number;
      packetLoss?: number;
    }
  ): Promise<void> {
    const isAnomaly =
      speedTestResult.downloadSpeed < 0.5 ||
      speedTestResult.ping > 2000 ||
      (speedTestResult.packetLoss && speedTestResult.packetLoss > 50);

    if (isAnomaly) {
      try {
        const ipAddress = await IPService.getIPAddress();
        const anonymizedIP = ipAddress ? this.anonymizeIP(ipAddress) : '';

        const detection: PassiveDetection = {
          type: 'SPEED_ANOMALY',
          detectedAt: Date.now(),
          severity: 'DEGRADED',
          anonymizedIP,
          verified: false,
          confidence: 0.7,
          synced: false,
        };

        await db.passiveDetections.add(detection);
        logger.info('Speed anomaly recorded', speedTestResult);
      } catch (error) {
        logger.error('Failed to record speed anomaly', { error });
      }
    }
  }

  /**
   * Get unsynced passive detections
   */
  static async getUnsyncedDetections(): Promise<PassiveDetection[]> {
    return await db.passiveDetections
      .where('synced')
      .equals(false)
      .toArray();
  }

  /**
   * Mark detection as synced
   */
  static async markAsSynced(id: number): Promise<void> {
    await db.passiveDetections.update(id, { synced: true });
  }

  /**
   * Get passive detection history
   */
  static async getDetectionHistory(limit: number = 50): Promise<PassiveDetection[]> {
    return await db.passiveDetections
      .orderBy('detectedAt')
      .reverse()
      .limit(limit)
      .toArray();
  }

  /**
   * Helper: Anonymize IP
   */
  private static anonymizeIP(ip: string): string {
    const parts = ip.split('.');
    if (parts.length === 4) {
      parts[3] = '0';
      return parts.join('.');
    }
    return ip;
  }

  /**
   * Verify passive detection (user confirms)
   */
  static async verifyDetection(
    id: number,
    province: string,
    district: string,
    isp: string
  ): Promise<void> {
    await db.passiveDetections.update(id, {
      verified: true,
      province,
      district,
      isp,
      confidence: 0.9, // High confidence after verification
    });
  }

  /**
   * Group similar passive detections (for hybrid detection)
   */
  static async findSimilarDetections(
    detection: PassiveDetection
  ): Promise<PassiveDetection[]> {
    const timeWindow = 30 * 60 * 1000; // 30 minutes
    const allDetections = await db.passiveDetections
      .where('detectedAt')
      .above(Date.now() - timeWindow)
      .toArray();

    return allDetections.filter(
      (d) =>
        d.anonymizedIP === detection.anonymizedIP &&
        d.type === detection.type &&
        d.id !== detection.id
    );
  }
}
