/**
 * ISS Duyuruları Servisi
 * ISS ana sayfalarından arıza duyurularını çekip paylaşır
 */

import { db } from '../db/database';
import { ISPAnnouncement, ISP } from '../types';
import { apiClient } from './apiClient';
import { logger } from '../utils/logger';

export class AnnouncementService {
  /**
   * Tüm duyuruları getir
   */
  static async getAllAnnouncements(): Promise<ISPAnnouncement[]> {
    try {
      // Önce local veritabanından al
      const localAnnouncements = await db.announcements
        .orderBy('publishedAt')
        .reverse()
        .toArray();

      // Eğer local'de veri yoksa, test verisi ekle (sadece ilk seferde)
      if (localAnnouncements.length === 0) {
        await this.initializeSampleAnnouncements();
        return await db.announcements
          .orderBy('publishedAt')
          .reverse()
          .toArray();
      }

      // Online ise backend'den güncel verileri çek
      if (navigator.onLine) {
        try {
          const remoteAnnouncements = await this.fetchFromBackend();
          
          // Backend'den gelen verileri local DB'ye kaydet
          if (remoteAnnouncements && remoteAnnouncements.length > 0) {
            for (const announcement of remoteAnnouncements) {
              if (announcement.id) {
                await db.announcements.put(announcement);
              } else {
                await db.announcements.add(announcement);
              }
            }
          }
          
          // Güncel verileri döndür
          return await db.announcements
            .orderBy('publishedAt')
            .reverse()
            .toArray();
        } catch (error) {
          logger.warn('Backend fetch failed, using local data', { error });
          // Backend hatası varsa local verileri kullan
        }
      }

      return localAnnouncements;
    } catch (error) {
      logger.error('Error getting announcements:', error);
      return [];
    }
  }

  /**
   * Örnek duyuruları başlat (test için)
   */
  private static async initializeSampleAnnouncements(): Promise<void> {
    const now = Date.now();
    const oneHourAgo = now - (1 * 60 * 60 * 1000);
    const twoHoursAgo = now - (2 * 60 * 60 * 1000);
    const threeHoursAgo = now - (3 * 60 * 60 * 1000);
    const oneDayAgo = now - (24 * 60 * 60 * 1000);
    const estimatedEnd1 = now + (2 * 60 * 60 * 1000);
    const estimatedEnd2 = now + (4 * 60 * 60 * 1000);

    const sampleAnnouncements: Omit<ISPAnnouncement, 'id' | 'publishedAt' | 'lastUpdated'>[] = [
      {
        isp: 'Türk Telekom',
        title: 'İstanbul bölgesinde bakım çalışması',
        content: 'İstanbul Anadolu Yakası bölgesinde planlı bakım çalışması nedeniyle internet hizmetlerinde kesintiler yaşanabilir. Çalışmaların tamamlanması tahmin edilen süre içerisinde gerçekleştirilecektir.',
        affectedRegions: ['İstanbul - Kadıköy', 'İstanbul - Üsküdar', 'İstanbul - Maltepe'],
        startTime: twoHoursAgo,
        estimatedEndTime: estimatedEnd1,
        severity: 'medium',
        status: 'active',
        sourceUrl: 'https://www.turktelekom.com.tr',
      },
      {
        isp: 'Vodafone',
        title: 'Ankara Çankaya bölgesinde teknik arıza',
        content: 'Ankara Çankaya ilçesinde yaşanan teknik arızadan dolayı internet hizmetlerinde kesinti mevcuttur. Ekiplerimiz sorunu çözmek için çalışmaktadır.',
        affectedRegions: ['Ankara - Çankaya'],
        startTime: oneHourAgo,
        estimatedEndTime: estimatedEnd2,
        severity: 'high',
        status: 'active',
        sourceUrl: 'https://www.vodafone.com.tr',
      },
      {
        isp: 'Superonline',
        title: 'İzmir bölgesinde altyapı güncellemesi',
        content: 'İzmir merkez ilçelerinde altyapı güncelleme çalışmaları yapılmaktadır. Bu süre zarfında hizmetlerde kısa süreli kesintiler görülebilir.',
        affectedRegions: ['İzmir - Konak', 'İzmir - Bornova', 'İzmir - Karşıyaka'],
        startTime: threeHoursAgo,
        estimatedEndTime: now + (1 * 60 * 60 * 1000),
        severity: 'low',
        status: 'active',
        sourceUrl: 'https://www.superonline.net',
      },
      {
        isp: 'Turkcell Superbox',
        title: 'Bursa bölgesinde çözülen arıza',
        content: 'Bursa Nilüfer ilçesinde yaşanan teknik arıza giderilmiştir. Hizmetler normale dönmüştür.',
        affectedRegions: ['Bursa - Nilüfer'],
        startTime: oneDayAgo,
        actualEndTime: now - (30 * 60 * 1000),
        severity: 'medium',
        status: 'resolved',
        sourceUrl: 'https://www.turkcell.com.tr',
      },
      {
        isp: 'Türk Telekom',
        title: 'Antalya bölgesinde planlı bakım',
        content: 'Antalya Muratpaşa ve Kepez ilçelerinde planlı bakım çalışması yapılacaktır.',
        affectedRegions: ['Antalya - Muratpaşa', 'Antalya - Kepez'],
        startTime: now - (6 * 60 * 60 * 1000),
        estimatedEndTime: now + (2 * 60 * 60 * 1000),
        severity: 'low',
        status: 'active',
        sourceUrl: 'https://www.turktelekom.com.tr',
      },
      {
        isp: 'Vodafone',
        title: 'Kocaeli bölgesinde çözülen sorun',
        content: 'Kocaeli İzmit ilçesinde yaşanan internet kesintisi giderilmiştir.',
        affectedRegions: ['Kocaeli - İzmit'],
        startTime: now - (12 * 60 * 60 * 1000),
        actualEndTime: now - (10 * 60 * 60 * 1000),
        severity: 'high',
        status: 'resolved',
        sourceUrl: 'https://www.vodafone.com.tr',
      },
    ];

    try {
      for (const announcement of sampleAnnouncements) {
        const currentTime = Date.now();
        await db.announcements.add({
          ...announcement,
          publishedAt: announcement.startTime || currentTime,
          lastUpdated: currentTime,
        });
      }
      logger.info(`Initialized ${sampleAnnouncements.length} sample announcements`);
    } catch (error) {
      logger.error('Error initializing sample announcements:', error);
    }
  }

  /**
   * Backend'den duyuruları çek
   * NOT: Gerçek ISS web sitelerinden scraping için backend API endpoint'i gerekli
   */
  private static async fetchFromBackend(): Promise<ISPAnnouncement[]> {
    try {
      // Backend API endpoint'i (örnek: /api/announcements)
      // Bu endpoint ISS web sitelerini scrape edip duyuruları döndürmeli
      const response = await apiClient.get<ISPAnnouncement[]>('/announcements', {
        params: {
          limit: 100,
        },
      });

      return response || [];
    } catch (error) {
      // Backend yoksa veya hata varsa boş array döndür
      logger.debug('Backend announcements endpoint not available', { error });
      return [];
    }
  }

  /**
   * Belirli bir ISS'nin duyurularını getir
   */
  static async getAnnouncementsByISP(isp: ISP): Promise<ISPAnnouncement[]> {
    try {
      const all = await db.announcements
        .where('isp')
        .equals(isp)
        .toArray();
      return all.sort((a, b) => b.publishedAt - a.publishedAt);
    } catch (error) {
      logger.error('Error getting announcements by ISP:', error);
      return [];
    }
  }

  /**
   * Aktif duyuruları getir
   */
  static async getActiveAnnouncements(): Promise<ISPAnnouncement[]> {
    try {
      const all = await db.announcements
        .where('status')
        .equals('active')
        .toArray();
      return all.sort((a, b) => b.publishedAt - a.publishedAt);
    } catch (error) {
      logger.error('Error getting active announcements:', error);
      return [];
    }
  }

  /**
   * Duyuruları senkronize et (manuel refresh)
   */
  static async syncAnnouncements(): Promise<void> {
    if (!navigator.onLine) {
      throw new Error('İnternet bağlantısı yok');
    }

    try {
      const remoteAnnouncements = await this.fetchFromBackend();
      
      // Tüm duyuruları güncelle
      for (const announcement of remoteAnnouncements) {
        if (announcement.id) {
          await db.announcements.put(announcement);
        } else {
          await db.announcements.add(announcement);
        }
      }

      logger.info(`Synced ${remoteAnnouncements.length} announcements`);
    } catch (error) {
      logger.error('Error syncing announcements:', error);
      throw error;
    }
  }

  /**
   * Duyuru ekle (test/mock data için)
   */
  static async addAnnouncement(announcement: Omit<ISPAnnouncement, 'id' | 'publishedAt' | 'lastUpdated'>): Promise<number> {
    try {
      const now = Date.now();
      const newAnnouncement: ISPAnnouncement = {
        ...announcement,
        publishedAt: now,
        lastUpdated: now,
      };

      return await db.announcements.add(newAnnouncement);
    } catch (error) {
      logger.error('Error adding announcement:', error);
      throw error;
    }
  }

  /**
   * Eski duyuruları temizle (30 günden eski)
   */
  static async cleanupOldAnnouncements(): Promise<void> {
    try {
      const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
      
      await db.announcements
        .where('publishedAt')
        .below(thirtyDaysAgo)
        .delete();

      logger.info('Old announcements cleaned up');
    } catch (error) {
      logger.error('Error cleaning up announcements:', error);
    }
  }
}
