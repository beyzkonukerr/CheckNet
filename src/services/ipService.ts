import { db } from '../db/database';

const IP_API_URL = 'https://api.ipify.org?format=json';
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

export class IPService {
  /**
   * Get IP address - from API if online, from cache if offline
   */
  static async getIPAddress(): Promise<string | null> {
    try {
      // First check cache - if valid, return cached IP
      const cached = await db.ipInfo.orderBy('timestamp').reverse().first();
      
      if (cached && (Date.now() - cached.timestamp) < CACHE_DURATION) {
        // Cache is still valid (1 hour), return cached IP
        return cached.ip;
      }
      
      // Cache expired or doesn't exist, try to get from API if online
      if (navigator.onLine) {
        try {
          const response = await fetch(IP_API_URL, {
            method: 'GET',
            headers: {
              'Accept': 'application/json',
            },
            cache: 'no-cache'
          });
          
          if (response.ok) {
            const data = await response.json();
            const ip = data.ip;
            
            // Only update if IP actually changed
            if (!cached || cached.ip !== ip) {
              // Save to IndexedDB
              await db.ipInfo.put({ ip, timestamp: Date.now() });
            }
            
            return ip;
          }
        } catch (error) {
          console.warn('Failed to fetch IP from API, using cached value...', error);
        }
      }
      
      // If offline or API failed, return cached IP even if expired (better than nothing)
      if (cached) {
        return cached.ip;
      }
      
      return null;
    } catch (error) {
      console.error('Error getting IP address:', error);
      return null;
    }
  }

  /**
   * Check if IP address is cached and valid
   */
  static async isIPCached(): Promise<boolean> {
    try {
      const cached = await db.ipInfo.orderBy('timestamp').reverse().first();
      if (!cached) return false;
      
      // Cache is valid for 24 hours
      return (Date.now() - cached.timestamp) < (CACHE_DURATION * 24);
    } catch (error) {
      return false;
    }
  }
}





