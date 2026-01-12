import { db } from '../db/database';
import { OutageReport, OutageStats, MapMarker } from '../types';
import { provinceCoordinates } from '../data/provinces';
import { GamificationService } from './gamificationService';
import { PrivacyService } from './privacyService';
import { ETAEstimationService } from './etaEstimationService';
import { DiagnosisService } from './diagnosisService';

export class OutageService {
  /**
   * Save outage report to IndexedDB
   * EXTREME UPGRADE: Also creates anonymized version for KVKK compliance
   */
  static async saveReport(report: Omit<OutageReport, 'id' | 'synced'>): Promise<number> {
    try {
      const id = await db.outages.add({
        ...report,
        synced: false,
        syncAttempts: 0
      });
      
      // EXTREME UPGRADE: Create anonymized report for KVKK compliance
      try {
        const fullReport: OutageReport = {
          ...report,
          id: id as number,
          synced: false,
        };
        await PrivacyService.anonymizeAndSaveReport(fullReport);
      } catch (error) {
        console.warn('Failed to create anonymized report:', error);
        // Non-critical, continue
      }

      // EXTREME UPGRADE: Trigger ETA estimation
      try {
        if (id) {
          const fullReport: OutageReport = {
            ...report,
            id: id as number,
            synced: false,
          };
          await ETAEstimationService.estimateResolutionTime(id as number, fullReport);
        }
      } catch (error) {
        console.warn('Failed to estimate ETA:', error);
        // Non-critical, continue
      }

      // EXTREME UPGRADE: Trigger diagnosis update
      try {
        await DiagnosisService.quickDiagnosis(
          report.province,
          report.district,
          report.isp,
          report.ipAddress
        );
      } catch (error) {
        console.warn('Failed to update diagnosis:', error);
        // Non-critical, continue
      }
      
      // Record in gamification system
      try {
        await GamificationService.recordReport();
      } catch (error) {
        console.warn('Gamification error:', error);
      }
      
      return id as number;
    } catch (error) {
      console.error('Error saving report:', error);
      throw error;
    }
  }

  /**
   * Get all unsynced reports
   */
  static async getUnsyncedReports(): Promise<OutageReport[]> {
    try {
      return await db.outages.filter(report => report.synced === false).toArray();
    } catch (error) {
      console.error('Error getting unsynced reports:', error);
      return [];
    }
  }

  /**
   * Mark report as synced
   */
  static async markAsSynced(id: number): Promise<void> {
    try {
      await db.outages.update(id, { synced: true });
    } catch (error) {
      console.error('Error marking report as synced:', error);
    }
  }

  /**
   * Increment sync attempts
   */
  static async incrementSyncAttempts(id: number): Promise<void> {
    try {
      const report = await db.outages.get(id);
      if (report) {
        await db.outages.update(id, { 
          syncAttempts: (report.syncAttempts || 0) + 1 
        });
      }
    } catch (error) {
      console.error('Error incrementing sync attempts:', error);
    }
  }

  /**
   * Get all reports (for local display)
   */
  static async getAllReports(): Promise<OutageReport[]> {
    try {
      return await db.outages.orderBy('timestamp').reverse().toArray();
    } catch (error) {
      console.error('Error getting all reports:', error);
      return [];
    }
  }

  /**
   * Get reports by date range
   */
  static async getReportsByDateRange(startDate: number, endDate: number): Promise<OutageReport[]> {
    try {
      return await db.outages
        .where('timestamp')
        .between(startDate, endDate)
        .toArray();
    } catch (error) {
      console.error('Error getting reports by date range:', error);
      return [];
    }
  }

  /**
   * Calculate statistics
   */
  static async getStatistics(): Promise<OutageStats> {
    try {
      const allReports = await this.getAllReports();
      const now = Date.now();
      const last24Hours = now - (24 * 60 * 60 * 1000);
      const last7Days = now - (7 * 24 * 60 * 60 * 1000);
      const last30Days = now - (30 * 24 * 60 * 60 * 1000);

      const stats: OutageStats = {
        total: allReports.length,
        last24Hours: allReports.filter(r => r.timestamp >= last24Hours).length,
        last7Days: allReports.filter(r => r.timestamp >= last7Days).length,
        last30Days: allReports.filter(r => r.timestamp >= last30Days).length,
        byProvince: {},
        byDistrict: {},
        byISP: {}
      };

      allReports.forEach(report => {
        // By province
        stats.byProvince[report.province] = (stats.byProvince[report.province] || 0) + 1;
        
        // By district
        const districtKey = `${report.province}-${report.district}`;
        stats.byDistrict[districtKey] = (stats.byDistrict[districtKey] || 0) + 1;
        
        // By ISP
        stats.byISP[report.isp] = (stats.byISP[report.isp] || 0) + 1;
      });

      return stats;
    } catch (error) {
      console.error('Error calculating statistics:', error);
      return {
        total: 0,
        last24Hours: 0,
        last7Days: 0,
        last30Days: 0,
        byProvince: {},
        byDistrict: {},
        byISP: {}
      };
    }
  }

  /**
   * Get map markers for display
   */
  static async getMapMarkers(): Promise<MapMarker[]> {
    try {
      const allReports = await this.getAllReports();
      const markerMap = new Map<string, MapMarker>();

      allReports.forEach(report => {
        const key = `${report.province}-${report.district}`;
        const coords = provinceCoordinates[report.province] || [39.9334, 32.8597]; // Default to Ankara
        
        if (markerMap.has(key)) {
          const existing = markerMap.get(key)!;
          existing.count += 1;
        } else {
          markerMap.set(key, {
            id: markerMap.size,
            lat: coords[0] + (Math.random() - 0.5) * 0.1, // Small random offset
            lng: coords[1] + (Math.random() - 0.5) * 0.1,
            province: report.province,
            district: report.district,
            isp: report.isp,
            count: 1
          });
        }
      });

      return Array.from(markerMap.values());
    } catch (error) {
      console.error('Error getting map markers:', error);
      return [];
    }
  }

  /**
   * Sync reports to server (mock implementation)
   * In production, this would send to a real API
   */
  static async syncReports(): Promise<void> {
    if (!navigator.onLine) {
      console.log('Offline, cannot sync');
      return;
    }

    const unsynced = await this.getUnsyncedReports();
    
    for (const report of unsynced) {
      try {
        // In production, replace with actual API call
        // await fetch('/api/reports', { method: 'POST', body: JSON.stringify(report) });
        
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Mark as synced
        if (report.id) {
          await this.markAsSynced(report.id);
        }
      } catch (error) {
        console.error('Error syncing report:', error);
        if (report.id) {
          await this.incrementSyncAttempts(report.id);
        }
      }
    }
  }
}





