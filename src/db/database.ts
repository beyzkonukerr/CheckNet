import Dexie, { Table } from 'dexie';
import { OutageReport, IPInfo, RateLimitRecord, SpeedTestResult, UserStats, UserBadge, UserNotificationPreferences } from '../types';

export class CheckNetDatabase extends Dexie {
  outages!: Table<OutageReport, number>;
  ipInfo!: Table<IPInfo, string>;
  rateLimits!: Table<RateLimitRecord, string>;
  speedTests!: Table<SpeedTestResult, number>;
  userStats!: Table<UserStats, string>;
  userBadges!: Table<UserBadge, string>;
  userPreferences!: Table<UserNotificationPreferences, string>;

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
  }
}

export const db = new CheckNetDatabase();





