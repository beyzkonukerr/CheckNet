/**
 * Gamification Service - Puan ve Rozet Sistemi
 */

import { db } from '../db/database';
import { UserStats, UserBadge } from '../types';

export class GamificationService {
  private static readonly USER_ID = 'default-user'; // Single user for now
  
  // Badge definitions
  private static readonly BADGES: Omit<UserBadge, 'unlockedAt'>[] = [
    {
      id: 'first-report',
      name: 'İlk Adım',
      description: 'İlk kesinti bildiriminizi yaptınız',
      icon: '🎯',
    },
    {
      id: 'reporter-10',
      name: 'Kesinti Avcısı',
      description: '10 kesinti bildirimi yaptınız',
      icon: '🏆',
    },
    {
      id: 'reporter-50',
      name: 'İstatistik Ustası',
      description: '50 kesinti bildirimi yaptınız',
      icon: '📊',
    },
    {
      id: 'reporter-100',
      name: 'Kesinti Uzmanı',
      description: '100 kesinti bildirimi yaptınız',
      icon: '👑',
    },
    {
      id: 'speed-test-10',
      name: 'Hız Testi Meraklısı',
      description: '10 hız testi yaptınız',
      icon: '⚡',
    },
    {
      id: 'speed-test-50',
      name: 'Hız Testi Uzmanı',
      description: '50 hız testi yaptınız',
      icon: '🚀',
    },
    {
      id: 'speed-test-100',
      name: 'Hız Testi Master',
      description: '100 hız testi yaptınız',
      icon: '💨',
    },
    {
      id: 'all-provinces',
      name: 'Harita Kaşifi',
      description: 'Tüm illerde kesinti bildirdiniz',
      icon: '🗺️',
    },
    {
      id: 'fast-reporter',
      name: 'Hızlı Bildirimci',
      description: 'Kesintiden 5 dakika içinde bildirim yaptınız',
      icon: '⚡',
    },
    {
      id: 'night-owl',
      name: 'Gece Kuşu',
      description: 'Gece saatlerinde 10 bildirim yaptınız',
      icon: '🦉',
    },
  ];

  /**
   * Get or create user stats
   */
  static async getUserStats(): Promise<UserStats> {
    try {
      let stats = await db.userStats.get(this.USER_ID);
      
      if (!stats) {
        stats = {
          totalPoints: 0,
          totalReports: 0,
          totalSpeedTests: 0,
          badges: [],
          level: 1,
          nextLevelPoints: 100,
        };
        await db.userStats.add(stats, this.USER_ID);
      }
      
      return stats;
    } catch (error) {
      console.error('Error getting user stats:', error);
      return {
        totalPoints: 0,
        totalReports: 0,
        totalSpeedTests: 0,
        badges: [],
        level: 1,
        nextLevelPoints: 100,
      };
    }
  }

  /**
   * Add points to user
   */
  static async addPoints(points: number): Promise<UserStats> {
    const stats = await this.getUserStats();
    const newPoints = stats.totalPoints + points;
    
    // Calculate level (every 100 points = 1 level)
    const newLevel = Math.floor(newPoints / 100) + 1;
    const nextLevelPoints = newLevel * 100;
    
    const updatedStats: UserStats = {
      ...stats,
      totalPoints: newPoints,
      level: newLevel,
      nextLevelPoints,
    };
    
    await db.userStats.put(updatedStats, this.USER_ID);
    
    // Check for new badges
    await this.checkBadges(updatedStats);
    
    return updatedStats;
  }

  /**
   * Record a report
   */
  static async recordReport(): Promise<UserStats> {
    const stats = await this.getUserStats();
    const newReports = stats.totalReports + 1;
    
    // Points: 10 points per report
    const points = 10;
    
    const updatedStats: UserStats = {
      ...stats,
      totalReports: newReports,
      totalPoints: stats.totalPoints + points,
    };
    
    // Recalculate level
    updatedStats.level = Math.floor(updatedStats.totalPoints / 100) + 1;
    updatedStats.nextLevelPoints = updatedStats.level * 100;
    
    await db.userStats.put(updatedStats, this.USER_ID);
    
    // Check for badges
    await this.checkBadges(updatedStats);
    
    return updatedStats;
  }

  /**
   * Record a speed test
   */
  static async recordSpeedTest(): Promise<UserStats> {
    const stats = await this.getUserStats();
    const newTests = stats.totalSpeedTests + 1;
    
    // Points: 5 points per test
    const points = 5;
    
    const updatedStats: UserStats = {
      ...stats,
      totalSpeedTests: newTests,
      totalPoints: stats.totalPoints + points,
    };
    
    // Recalculate level
    updatedStats.level = Math.floor(updatedStats.totalPoints / 100) + 1;
    updatedStats.nextLevelPoints = updatedStats.level * 100;
    
    await db.userStats.put(updatedStats, this.USER_ID);
    
    // Check for badges
    await this.checkBadges(updatedStats);
    
    return updatedStats;
  }

  /**
   * Check and unlock badges
   */
  private static async checkBadges(stats: UserStats): Promise<void> {
    return new Promise<void>((resolve) => {
      (async () => {
      const unlockedBadges: UserBadge[] = [];
      
      for (const badgeDef of this.BADGES) {
        // Check if already unlocked
        const alreadyUnlocked = stats.badges.some(b => b.id === badgeDef.id);
        if (alreadyUnlocked) continue;
        
        let shouldUnlock = false;
        
        switch (badgeDef.id) {
          case 'first-report':
            shouldUnlock = stats.totalReports >= 1;
            break;
          case 'reporter-10':
            shouldUnlock = stats.totalReports >= 10;
            break;
          case 'reporter-50':
            shouldUnlock = stats.totalReports >= 50;
            break;
          case 'reporter-100':
            shouldUnlock = stats.totalReports >= 100;
            break;
          case 'speed-test-10':
            shouldUnlock = stats.totalSpeedTests >= 10;
            break;
          case 'speed-test-50':
            shouldUnlock = stats.totalSpeedTests >= 50;
            break;
          case 'speed-test-100':
            shouldUnlock = stats.totalSpeedTests >= 100;
            break;
          // More complex badges can be added later
        }
        
        if (shouldUnlock) {
          unlockedBadges.push({
            ...badgeDef,
            unlockedAt: Date.now(),
          });
        }
      }
      
      if (unlockedBadges.length > 0) {
        // Save badges
        for (const badge of unlockedBadges) {
          await db.userBadges.put(badge, badge.id);
        }
        
        // Update stats
        const updatedStats: UserStats = {
          ...stats,
          badges: [...stats.badges, ...unlockedBadges],
        };
        await db.userStats.put(updatedStats, this.USER_ID);
        
        // Trigger badge unlock notification (can be handled by UI)
        if (typeof window !== 'undefined' && window.dispatchEvent) {
          window.dispatchEvent(new CustomEvent('badge-unlocked', {
            detail: unlockedBadges,
          }));
        }
      }
      
      resolve();
      })();
    });
  }

  /**
   * Get all available badges
   */
  static getAllBadges(): Omit<UserBadge, 'unlockedAt'>[] {
    return this.BADGES;
  }

  /**
   * Get leaderboard (mock - in real app would be from server)
   */
  static async getLeaderboard(): Promise<Array<{ rank: number; points: number; level: number }>> {
    const stats = await this.getUserStats();
    return [
      { rank: 1, points: stats.totalPoints, level: stats.level },
      // In real app, this would fetch from server
    ];
  }
}

