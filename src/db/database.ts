import Dexie, { Table } from 'dexie';
import { 
  OutageReport, IPInfo, RateLimitRecord, SpeedTestResult, UserStats, UserBadge, UserNotificationPreferences,
  PassiveDetection, DiagnosisResult, ETAEstimate, ISPTrustScore, CrisisAlert, UserConsent, AnonymizedReport,
  ISPAnnouncement
} from '../types';

export class CheckNetDatabase extends Dexie {
  outages!: Table<OutageReport, number>;
  ipInfo!: Table<IPInfo, string>;
  rateLimits!: Table<RateLimitRecord, string>;
  speedTests!: Table<SpeedTestResult, number>;
  userStats!: Table<UserStats, string>;
  userBadges!: Table<UserBadge, string>;
  userPreferences!: Table<UserNotificationPreferences, string>;
  // EXTREME UPGRADE TABLES
  passiveDetections!: Table<PassiveDetection, number>;
  diagnoses!: Table<DiagnosisResult, number>;
  etaEstimates!: Table<ETAEstimate, number>;
  trustScores!: Table<ISPTrustScore, string>;
  crisisAlerts!: Table<CrisisAlert, string>;
  userConsents!: Table<UserConsent, string>;
  anonymizedReports!: Table<AnonymizedReport, number>;
  announcements!: Table<ISPAnnouncement, number>;

  constructor() {
    super('CheckNetDB');
    
    this.version(1).stores({
      outages: '++id, ipAddress, timestamp, synced, isp, province, district',
      ipInfo: 'ip, timestamp',
      rateLimits: 'ip, lastReportTime'
    });

    this.version(2).stores({
      outages: '++id, ipAddress, timestamp, synced, isp, province, district',
      ipInfo: 'ip, timestamp',
      rateLimits: 'ip, lastReportTime',
      speedTests: '++id, timestamp, ping, downloadSpeed, uploadSpeed'
    });

    this.version(3).stores({
      outages: '++id, ipAddress, timestamp, synced, isp, province, district',
      ipInfo: 'ip, timestamp',
      rateLimits: 'ip, lastReportTime',
      speedTests: '++id, timestamp, ping, downloadSpeed, uploadSpeed',
      userStats: 'id',
      userBadges: 'id'
    });

    this.version(4).stores({
      outages: '++id, ipAddress, timestamp, synced, isp, province, district',
      ipInfo: 'ip, timestamp',
      rateLimits: 'ip, lastReportTime',
      speedTests: '++id, timestamp, ping, downloadSpeed, uploadSpeed',
      userStats: 'id',
      userBadges: 'id',
      userPreferences: 'id'
    });

    // Version 5: EXTREME UPGRADE - New tables
    this.version(5).stores({
      outages: '++id, ipAddress, timestamp, synced, isp, province, district',
      ipInfo: 'ip, timestamp',
      rateLimits: 'ip, lastReportTime',
      speedTests: '++id, timestamp, ping, downloadSpeed, uploadSpeed',
      userStats: 'id',
      userBadges: 'id',
      userPreferences: 'id',
      passiveDetections: '++id, detectedAt, type, severity, anonymizedIP, synced, verified',
      diagnoses: '++id, timestamp, diagnosis, confidence',
      etaEstimates: '++id, outageId, estimatedResolution, updatedAt',
      trustScores: 'isp, overallScore, lastUpdated',
      crisisAlerts: 'id, startTime, severity, notified',
      userConsents: 'id, userId, timestamp',
      anonymizedReports: '++id, anonymizedIP, timestampWindow, synced'
    });

    // Version 6: Announcements table
    this.version(6).stores({
      outages: '++id, ipAddress, timestamp, synced, isp, province, district',
      ipInfo: 'ip, timestamp',
      rateLimits: 'ip, lastReportTime',
      speedTests: '++id, timestamp, ping, downloadSpeed, uploadSpeed',
      userStats: 'id',
      userBadges: 'id',
      userPreferences: 'id',
      passiveDetections: '++id, detectedAt, type, severity, anonymizedIP, synced, verified',
      diagnoses: '++id, timestamp, diagnosis, confidence',
      etaEstimates: '++id, outageId, estimatedResolution, updatedAt',
      trustScores: 'isp, overallScore, lastUpdated',
      crisisAlerts: 'id, startTime, severity, notified',
      userConsents: 'id, userId, timestamp',
      anonymizedReports: '++id, anonymizedIP, timestampWindow, synced',
      announcements: '++id, isp, publishedAt, status, severity'
    });
  }
}

export const db = new CheckNetDatabase();





