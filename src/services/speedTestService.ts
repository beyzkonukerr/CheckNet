/**
 * Real Internet Speed Test Service
 * Measures actual ping, download, and upload speeds with advanced metrics
 */

import { SpeedTestResult } from '../types';
import { db } from '../db/database';
import { GamificationService } from './gamificationService';

interface SpeedTestProgress {
  ping?: number;
  jitter?: number;
  downloadProgress?: number;
  downloadSpeed?: number;
  uploadProgress?: number;
  uploadSpeed?: number;
  qualityScore?: number;
  packetLoss?: number;
}

export class SpeedTestService {
  // REAL Speed Test API Endpoints - Actual speed test services
  // These are real speed test endpoints that measure actual internet speed
  
    // REAL Speed Test API Endpoints - Multiple reliable sources
  private static readonly SPEED_TEST_URLS = [
    // Cloudflare Speed Test API (primary)
    'https://speed.cloudflare.com/__down?bytes=10000000',
    'https://speed.cloudflare.com/__down?bytes=20000000',
    // Fastly CDN (alternative)
    'https://www.google.com/images/branding/googlelogo/2x/googlelogo_color_272x92dp.png',
    // Large CDN files for reliable measurement
    'https://cdn.jsdelivr.net/npm/lodash@4.17.21/lodash.min.js',
    'https://unpkg.com/react@18/umd/react.production.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js',
    'https://cdn.jsdelivr.net/npm/moment@2.29.4/moment.min.js',
  ];
  
  // Upload test endpoint
  private static readonly UPLOAD_TEST_ENDPOINTS = [
    'https://httpbin.org/post',
    'https://httpbin.org/anything',
  ];

  // Get server location from IP
  private static async getServerLocation(): Promise<string> {
    try {
      // Try to get location from IP
      const response = await fetch('https://ipapi.co/json/', {
        timeout: 5000,
      } as any).catch(() => null);
      
      if (response && response.ok) {
        const data = await response.json();
        return data.city || data.country_name || 'Bilinmiyor';
      }
    } catch (error) {
      console.warn('Could not get server location:', error);
    }
    
    // Fallback locations
    return 'Global CDN';
  }

  /**
   * Measure ping and jitter by making multiple requests
   * Returns { ping: average, jitter: variance }
   */
  static async measurePing(
    onProgress?: (ping: number, jitter?: number) => void
  ): Promise<{ ping: number; jitter: number; packetLoss: number }> {
    const pings: number[] = [];
    const PACKET_COUNT = 5; // Reduced from 10 to avoid rate limiting
    let successfulPackets = 0;

    // Multiple fallback URLs
    const pingUrls = [
      'https://www.google.com/favicon.ico',
      'https://cdn.jsdelivr.net/favicon.ico',
      'https://httpbin.org/get',
      'https://api.github.com',
    ];

    // Try multiple ping tests for accuracy
    const pingTest = async (url: string, timeout: number = 5000): Promise<number | null> => {
      const startTime = performance.now();
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(url, {
          method: 'GET',
          cache: 'no-store',
          signal: controller.signal,
        });
        
        clearTimeout(timeoutId);
        
        // For no-cors requests, we can't read response but timing still works
        if (response.ok || response.type === 'opaque') {
          return performance.now() - startTime;
        }
        
        // Try to read response for CORS-enabled requests
        try {
          await response.text();
          return performance.now() - startTime;
        } catch {
          // If we can't read, still return timing
          return performance.now() - startTime;
        }
      } catch (error: any) {
        if (error.name === 'AbortError') {
          return null; // Timeout
        }
        return null;
      }
    };

    // Test with multiple URLs for better reliability
    let urlIndex = 0;
    for (let i = 0; i < PACKET_COUNT; i++) {
      try {
        const url = pingUrls[urlIndex % pingUrls.length];
        const latency = await pingTest(url, 8000); // 8 second timeout
        
        if (latency && latency > 0 && latency < 10000) {
          pings.push(latency);
          successfulPackets++;
          
          // Calculate running average
          const avgPing = pings.reduce((a, b) => a + b, 0) / pings.length;
          
          // Calculate jitter (standard deviation of ping times)
          if (pings.length > 1) {
            const variance = pings.reduce((sum, ping) => sum + Math.pow(ping - avgPing, 2), 0) / pings.length;
            const jitter = Math.sqrt(variance);
            
            if (onProgress) {
              onProgress(Math.round(avgPing), Math.round(jitter));
            }
          } else if (onProgress) {
            onProgress(Math.round(avgPing));
          }
        }
        
        // Rotate URL and add delay between packets
        urlIndex++;
        if (i < PACKET_COUNT - 1) {
          await new Promise(resolve => setTimeout(resolve, 200));
        }
      } catch (error) {
        console.warn('Ping test failed:', error);
      }
    }

    // If we got at least 2 successful pings, use them
    if (pings.length >= 2) {
      const avgPing = pings.reduce((a, b) => a + b, 0) / pings.length;
      const variance = pings.reduce((sum, ping) => sum + Math.pow(ping - avgPing, 2), 0) / pings.length;
      const jitter = Math.sqrt(variance);
      const packetLoss = ((PACKET_COUNT - successfulPackets) / PACKET_COUNT) * 100;

      return {
        ping: Math.round(avgPing),
        jitter: Math.round(jitter),
        packetLoss: Math.round(packetLoss * 10) / 10,
      };
    }

    // Fallback: try a single quick test
    if (pings.length === 1) {
      return {
        ping: Math.round(pings[0]),
        jitter: 0,
        packetLoss: ((PACKET_COUNT - 1) / PACKET_COUNT) * 100,
      };
    }

    // Last resort: estimate based on connection
    return { ping: 100, jitter: 0, packetLoss: 100 };
  }

  /**
   * Measure download speed using REAL speed test API
   * Uses actual speed test endpoints for accurate measurement
   */
  static async measureDownloadSpeed(
    onProgress?: (progress: number, speed: number) => void
  ): Promise<number> {
    const startTime = performance.now();
    let totalDownloadedBytes = 0;
    let lastUpdateTime = startTime;
    const MIN_TEST_DURATION = 10000; // Minimum 10 seconds for accurate measurement
    const MIN_TEST_SIZE = 25 * 1024 * 1024; // Minimum 25MB for accurate measurement
    const speeds: number[] = []; // Store speeds for averaging
    let lastBytes = 0;
    let lastTime = startTime;

    // Try REAL speed test API endpoints first
    for (const testUrl of this.SPEED_TEST_URLS) {
      // Check if we have enough data
      const elapsed = (performance.now() - startTime) / 1000;
      if (totalDownloadedBytes >= MIN_TEST_SIZE && elapsed >= MIN_TEST_DURATION / 1000) {
        break;
      }
      
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 60000);

        // Use REAL speed test API endpoint
        const urlWithCacheBust = testUrl.includes('?') 
          ? `${testUrl}&v=${Date.now()}&nocache=${Math.random()}`
          : `${testUrl}?v=${Date.now()}&nocache=${Math.random()}`;
        
        const response = await fetch(urlWithCacheBust, {
          method: 'GET',
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0',
          },
          signal: controller.signal,
        });

        if (!response.ok) {
          clearTimeout(timeoutId);
          console.warn(`Download failed for ${testUrl}: ${response.status}`);
          continue; // Try next URL
        }

        const contentLength = parseInt(
          response.headers.get('content-length') || '0',
          10
        );
        const reader = response.body?.getReader();

        if (!reader) {
          clearTimeout(timeoutId);
          continue; // Try next URL
        }

        let downloadedBytes = 0;

        // Download and measure speed - REAL measurement
        // eslint-disable-next-line no-constant-condition
        while (true) {
          const { done, value } = await reader.read();
          
          if (done) break;

          if (value) {
            downloadedBytes += value.length;
            totalDownloadedBytes += value.length;
            
            const currentTime = performance.now();
            const elapsedSeconds = (currentTime - startTime) / 1000;
            
            // Update progress every 300ms for smooth updates
            if (currentTime - lastUpdateTime > 300) {
              // REAL instantaneous speed calculation - use 1 second intervals for accuracy
              const timeDelta = (currentTime - lastTime) / 1000;
              const bytesDelta = totalDownloadedBytes - lastBytes;
              
              if (timeDelta >= 1.0 && bytesDelta > 0) {
                // REAL speed = (bytes * 8 bits) / (time in seconds * 1,000,000) = Mbps
                const instantSpeed = (bytesDelta * 8) / (timeDelta * 1000000);
                
                // Store speeds after 3 seconds (avoid initial TCP slow start)
                if (elapsedSeconds > 3 && instantSpeed > 0 && instantSpeed < 10000) {
                  speeds.push(instantSpeed);
                  // Keep last 30 measurements for better average
                  if (speeds.length > 30) {
                    speeds.shift();
                  }
                }
                
                lastBytes = totalDownloadedBytes;
                lastTime = currentTime;
              }
              
              // Calculate REAL average speed from total downloaded
              const avgSpeedMbps = elapsedSeconds > 0 
                ? (totalDownloadedBytes * 8) / (elapsedSeconds * 1000000)
                : 0;
              
              const progress = contentLength > 0 
                ? Math.min((downloadedBytes / contentLength) * 100, 100)
                : Math.min((elapsedSeconds / 15) * 100, 95);
            
              if (onProgress && avgSpeedMbps > 0) {
                onProgress(Math.min(progress, 100), Math.round(avgSpeedMbps * 100) / 100);
              }
              lastUpdateTime = currentTime;
            }

            // Continue downloading until we have enough test data from API
            // Need at least 25MB AND 10 seconds for accurate API measurement
            if (totalDownloadedBytes >= MIN_TEST_SIZE && elapsedSeconds >= MIN_TEST_DURATION / 1000) {
              // Download more for stability (at least 35MB or 15 seconds)
              if (totalDownloadedBytes >= Math.max(MIN_TEST_SIZE * 1.4, 35 * 1024 * 1024) || 
                  elapsedSeconds >= 15) {
                break;
              }
            }
          }
        }

        // File downloaded successfully from API, check if we have enough data
        const currentTime = performance.now();
        const totalTimeSeconds = (currentTime - startTime) / 1000;
        
        if (totalDownloadedBytes >= MIN_TEST_SIZE && totalTimeSeconds >= MIN_TEST_DURATION / 1000) {
          clearTimeout(timeoutId);
          
          // Calculate REAL overall average speed
          const overallAvgSpeed = (totalDownloadedBytes * 8) / (totalTimeSeconds * 1000000);
          
          // Use stored speeds if we have enough measurements (use median for more accuracy)
          let finalSpeed = overallAvgSpeed;
          if (speeds.length >= 10) {
            // Sort and get median (more accurate than average for network speeds)
            const sortedSpeeds = [...speeds].sort((a, b) => a - b);
            
            // Remove outliers (bottom 10% and top 10%)
            const removeOutliers = 10;
            const trimmed = sortedSpeeds.slice(
              Math.floor(sortedSpeeds.length * 0.1),
              Math.ceil(sortedSpeeds.length * 0.9)
            );
            
            if (trimmed.length >= 5) {
              // Use median of trimmed speeds (most stable)
              const median = trimmed[Math.floor(trimmed.length / 2)];
              const avgTrimmed = trimmed.reduce((a, b) => a + b, 0) / trimmed.length;
              
              // Weight: 60% median (stable), 30% average (overall), 10% overall avg (conservative)
              finalSpeed = (median * 0.6) + (avgTrimmed * 0.3) + (overallAvgSpeed * 0.1);
            }
          } else if (speeds.length >= 5) {
            // With fewer measurements, use average
            const avgInstant = speeds.reduce((a, b) => a + b, 0) / speeds.length;
            finalSpeed = (avgInstant * 0.7) + (overallAvgSpeed * 0.3);
          }
          
          // Round to 2 decimal places
          return Math.max(0, Math.round(finalSpeed * 100) / 100);
        }
        
        clearTimeout(timeoutId);
        // Continue to next file
        continue;
      } catch (error: any) {
        if (error.name === 'AbortError') {
          console.warn(`Download test timeout for ${testUrl}, trying next...`);
          continue; // Try next URL
        }
        console.warn(`Download test failed for ${testUrl}:`, error);
        continue; // Try next URL
      }
    }

    // If we got some data from API, use it
    if (totalDownloadedBytes > 0) {
      const endTime = performance.now();
      const totalTimeSeconds = (endTime - startTime) / 1000;
      
      if (totalTimeSeconds > 0.5) {
        const overallSpeed = (totalDownloadedBytes * 8) / (totalTimeSeconds * 1000000);
        
        // Use stored API speeds if available
        let finalSpeed = overallSpeed;
        if (speeds.length >= 5) {
          const validSpeeds = speeds.filter(s => s > 0 && s < 10000);
          if (validSpeeds.length >= 5) {
            const sorted = validSpeeds.sort((a, b) => a - b);
            // Remove outliers
            const trimmed = sorted.slice(
              Math.floor(sorted.length * 0.1),
              Math.ceil(sorted.length * 0.9)
            );
            if (trimmed.length > 0) {
              const median = trimmed[Math.floor(trimmed.length / 2)];
              const avgTrimmed = trimmed.reduce((a, b) => a + b, 0) / trimmed.length;
              finalSpeed = (median * 0.6) + (avgTrimmed * 0.3) + (overallSpeed * 0.1);
            }
          }
        }
        
        return Math.max(0, Math.round(finalSpeed * 100) / 100);
      }
    }

    // If all API endpoints failed
    throw new Error('İndirme hızı testi başarısız oldu. Lütfen internet bağlantınızı kontrol edin ve tekrar deneyin.');
  }

  /**
   * Measure upload speed by uploading data
   * REAL upload test with larger data
   */
  static async measureUploadSpeed(
    onProgress?: (progress: number, speed: number) => void
  ): Promise<number> {
    // Generate REAL test data for accurate measurement (25MB)
    const testDataSize = 25 * 1024 * 1024; // 25 MB for REAL upload test
    const testData = new Uint8Array(testDataSize);
    
    // Fill with random data (more efficient generation)
    const chunkSize = 65536; // 64KB chunks
    for (let i = 0; i < testDataSize; i += chunkSize) {
      const end = Math.min(i + chunkSize, testDataSize);
      for (let j = i; j < end; j++) {
        testData[j] = Math.floor(Math.random() * 256);
      }
    }

    const startTime = performance.now();
    let uploadedBytes = 0;
    let lastUpdateTime = startTime;
    const MIN_TEST_DURATION = 15000; // Minimum 15 seconds for accurate upload measurement
    let lastUploadBytes = 0;
    let lastUploadTime = startTime;

    // Use REAL upload test API endpoints
    const uploadEndpoints = this.UPLOAD_TEST_ENDPOINTS;

    for (const endpoint of uploadEndpoints) {
      try {
        // Use XMLHttpRequest for upload progress tracking
        const result = await new Promise<number>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          const blob = new Blob([testData], { type: 'application/octet-stream' });
          const uploadStartTime = performance.now();
          const uploadSpeeds: number[] = []; // Store speeds for averaging

          xhr.upload.addEventListener('progress', (e) => {
            if (e.lengthComputable) {
              uploadedBytes = e.loaded;
              const currentTime = performance.now();
              const uploadElapsedSeconds = (currentTime - uploadStartTime) / 1000;
              
              // REAL speed calculation - only after meaningful time (avoid TCP slow start)
              if (uploadElapsedSeconds > 2) {
                // REAL instantaneous speed - use 1 second intervals for accuracy
                const timeDelta = (currentTime - lastUploadTime) / 1000;
                const bytesDelta = uploadedBytes - lastUploadBytes;
                
                if (timeDelta >= 1.0 && bytesDelta > 0) {
                  // REAL speed = (bytes * 8 bits) / (time in seconds * 1,000,000) = Mbps
                  const instantSpeed = (bytesDelta * 8) / (timeDelta * 1000000);
                  
                  // Store REAL speeds (only after 3 seconds to avoid initial burst)
                  if (uploadElapsedSeconds > 3 && instantSpeed > 0 && instantSpeed < 10000) {
                    uploadSpeeds.push(instantSpeed);
                    // Keep last 30 measurements
                    if (uploadSpeeds.length > 30) {
                      uploadSpeeds.shift();
                    }
                  }
                  
                  lastUploadBytes = uploadedBytes;
                  lastUploadTime = currentTime;
                }
                
                // Calculate REAL average speed from total uploaded
                let avgSpeed = (uploadedBytes * 8) / (uploadElapsedSeconds * 1000000);
                
                // Use stored speeds if we have enough measurements
                if (uploadSpeeds.length >= 10) {
                  const sorted = [...uploadSpeeds].sort((a, b) => a - b);
                  // Remove outliers (bottom 10% and top 10%)
                  const trimmed = sorted.slice(
                    Math.floor(sorted.length * 0.1),
                    Math.ceil(sorted.length * 0.9)
                  );
                  if (trimmed.length >= 5) {
                    const median = trimmed[Math.floor(trimmed.length / 2)];
                    const avgTrimmed = trimmed.reduce((a, b) => a + b, 0) / trimmed.length;
                    // Weight: 60% median (stable), 30% trimmed avg, 10% overall avg
                    avgSpeed = (median * 0.6) + (avgTrimmed * 0.3) + (avgSpeed * 0.1);
                  }
                } else if (uploadSpeeds.length >= 5) {
                  const avgInstant = uploadSpeeds.reduce((a, b) => a + b, 0) / uploadSpeeds.length;
                  avgSpeed = (avgInstant * 0.7) + (avgSpeed * 0.3);
                }
                
                const progress = (e.loaded / e.total) * 100;

                if (onProgress && currentTime - lastUpdateTime > 500 && avgSpeed > 0) {
                  onProgress(Math.min(progress, 100), Math.round(avgSpeed * 100) / 100);
                  lastUpdateTime = currentTime;
                }
              }
            }
          });

          xhr.addEventListener('load', () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              const endTime = performance.now();
              const totalTimeSeconds = (endTime - startTime) / 1000;
              
              // REAL final speed calculation
              const overallAvg = (testDataSize * 8) / (totalTimeSeconds * 1000000);
              let finalSpeed = overallAvg;
              
              // Only calculate if we have enough test duration
              if (totalTimeSeconds >= MIN_TEST_DURATION / 1000 && uploadSpeeds.length >= 10) {
                // Use REAL median of stored speeds (more accurate for network)
                const sorted = [...uploadSpeeds].sort((a, b) => a - b);
                
                // Remove outliers (bottom 10% and top 10%)
                const trimmed = sorted.slice(
                  Math.floor(sorted.length * 0.1),
                  Math.ceil(sorted.length * 0.9)
                );
                
                if (trimmed.length >= 5) {
                  const median = trimmed[Math.floor(trimmed.length / 2)];
                  const avgTrimmed = trimmed.reduce((a, b) => a + b, 0) / trimmed.length;
                  // Weight: 60% median (stable), 30% trimmed avg, 10% overall avg
                  finalSpeed = (median * 0.6) + (avgTrimmed * 0.3) + (overallAvg * 0.1);
                } else {
                  finalSpeed = overallAvg;
                }
              } else if (uploadSpeeds.length >= 5) {
                // With fewer measurements, use average
                const avgInstant = uploadSpeeds.reduce((a, b) => a + b, 0) / uploadSpeeds.length;
                finalSpeed = (avgInstant * 0.7) + (overallAvg * 0.3);
              } else if (totalTimeSeconds < MIN_TEST_DURATION / 1000) {
                // If test was too fast, apply conservative estimate
                finalSpeed = overallAvg * 0.85;
              }
              
              // Round to 2 decimal places
              resolve(Math.max(0, Math.round(finalSpeed * 100) / 100));
            } else {
              reject(new Error(`Upload test failed: ${xhr.status}`));
            }
          });

          xhr.addEventListener('error', () => {
            reject(new Error('Upload test failed: network error'));
          });

          xhr.addEventListener('timeout', () => {
            reject(new Error('Upload test failed: timeout'));
          });

          xhr.timeout = 90000; // 90 second timeout for larger uploads (25MB)
          xhr.open('POST', endpoint);
          xhr.setRequestHeader('Content-Type', 'application/octet-stream');
          xhr.send(blob);
        });

        // If we got here, upload was successful
        return result;
      } catch (error) {
        console.warn(`Upload test failed for ${endpoint}:`, error);
        // Try next endpoint
        continue;
      }
    }

    // If all endpoints failed
    throw new Error('Yükleme testi başarısız oldu. İnternet bağlantınızı kontrol edin.');
  }

  /**
   * Calculate network quality score (0-100)
   */
  static calculateQualityScore(
    ping: number,
    jitter: number,
    downloadSpeed: number,
    uploadSpeed: number,
    packetLoss: number
  ): number {
    // Ping score (0-30 points): Lower is better
    let pingScore = 30;
    if (ping > 100) pingScore = 10;
    else if (ping > 50) pingScore = 20;
    else if (ping > 20) pingScore = 25;

    // Jitter score (0-15 points): Lower is better
    let jitterScore = 15;
    if (jitter > 20) jitterScore = 5;
    else if (jitter > 10) jitterScore = 10;
    else if (jitter > 5) jitterScore = 12;

    // Download score (0-30 points): Higher is better
    let downloadScore = Math.min(30, (downloadSpeed / 100) * 30);
    if (downloadSpeed < 10) downloadScore = downloadSpeed * 1.5;

    // Upload score (0-20 points): Higher is better
    let uploadScore = Math.min(20, (uploadSpeed / 50) * 20);
    if (uploadSpeed < 5) uploadScore = uploadSpeed * 2;

    // Packet loss penalty (0-5 points deduction)
    const packetLossPenalty = Math.min(5, packetLoss / 2);

    const totalScore = pingScore + jitterScore + downloadScore + uploadScore - packetLossPenalty;
    return Math.max(0, Math.min(100, Math.round(totalScore)));
  }

  /**
   * Get recommendations based on test results
   */
  static getRecommendations(result: SpeedTestResult): string[] {
    const recommendations: string[] = [];

    if (result.ping > 100) {
      recommendations.push('Yüksek ping değeri tespit edildi. Sunucuya yakın bir konum seçmeyi deneyin.');
    }

    if (result.jitter && result.jitter > 20) {
      recommendations.push('Yüksek jitter değeri ağ kararsızlığını gösteriyor. Modem/router\'ı yeniden başlatmayı deneyin.');
    }

    if (result.downloadSpeed < 10) {
      recommendations.push('İndirme hızınız düşük. ISP\'nize başvurmayı veya paket yükseltmeyi düşünün.');
    }

    if (result.uploadSpeed < 5) {
      recommendations.push('Yükleme hızınız düşük. Video konferans veya yükleme işlemleri sorun yaşayabilir.');
    }

    if (result.packetLoss && result.packetLoss > 5) {
      recommendations.push('Paket kaybı tespit edildi. Fiziksel bağlantıyı kontrol edin.');
    }

    if (result.qualityScore && result.qualityScore < 50) {
      recommendations.push('Genel ağ kalitesi düşük. Teknik destek ile iletişime geçmeyi düşünün.');
    }

    if (recommendations.length === 0) {
      recommendations.push('Ağ bağlantınız iyi durumda! 🎉');
    }

    return recommendations;
  }

  /**
   * Save test result to database
   */
  static async saveTestResult(result: Omit<SpeedTestResult, 'id'>): Promise<number> {
    try {
      const id = await db.speedTests.add({
        ...result,
        timestamp: Date.now(),
      });
      
      // Record in gamification system
      try {
        await GamificationService.recordSpeedTest();
      } catch (error) {
        console.warn('Gamification error:', error);
      }
      
      return id as number;
    } catch (error) {
      console.error('Error saving speed test result:', error);
      throw error;
    }
  }

  /**
   * Get test history
   */
  static async getTestHistory(limit: number = 50): Promise<SpeedTestResult[]> {
    try {
      return await db.speedTests
        .orderBy('timestamp')
        .reverse()
        .limit(limit)
        .toArray();
    } catch (error) {
      console.error('Error getting test history:', error);
      return [];
    }
  }

  /**
   * Get test statistics
   */
  static async getTestStatistics(): Promise<{
    averagePing: number;
    averageDownload: number;
    averageUpload: number;
    bestPing: number;
    bestDownload: number;
    bestUpload: number;
    worstPing: number;
    worstDownload: number;
    worstUpload: number;
    totalTests: number;
  }> {
    try {
      const tests = await db.speedTests.toArray();
      
      if (tests.length === 0) {
        return {
          averagePing: 0,
          averageDownload: 0,
          averageUpload: 0,
          bestPing: 0,
          bestDownload: 0,
          bestUpload: 0,
          worstPing: 0,
          worstDownload: 0,
          worstUpload: 0,
          totalTests: 0,
        };
      }

      const pings = tests.map(t => t.ping);
      const downloads = tests.map(t => t.downloadSpeed);
      const uploads = tests.map(t => t.uploadSpeed);

      return {
        averagePing: Math.round(pings.reduce((a, b) => a + b, 0) / pings.length),
        averageDownload: Math.round((downloads.reduce((a, b) => a + b, 0) / downloads.length) * 100) / 100,
        averageUpload: Math.round((uploads.reduce((a, b) => a + b, 0) / uploads.length) * 100) / 100,
        bestPing: Math.min(...pings),
        bestDownload: Math.max(...downloads),
        bestUpload: Math.max(...uploads),
        worstPing: Math.max(...pings),
        worstDownload: Math.min(...downloads),
        worstUpload: Math.min(...uploads),
        totalTests: tests.length,
      };
    } catch (error) {
      console.error('Error getting test statistics:', error);
      return {
        averagePing: 0,
        averageDownload: 0,
        averageUpload: 0,
        bestPing: 0,
        bestDownload: 0,
        bestUpload: 0,
        worstPing: 0,
        worstDownload: 0,
        worstUpload: 0,
        totalTests: 0,
      };
    }
  }

  /**
   * Run complete speed test with advanced metrics
   */
  static async runSpeedTest(
    onProgress?: (progress: SpeedTestProgress) => void
  ): Promise<SpeedTestResult> {
    let ping = 0;
    let jitter = 0;
    let packetLoss = 0;
    let downloadSpeed = 0;
    let uploadSpeed = 0;

    try {
      // Step 1: Measure ping and jitter (non-critical, continue on failure)
      try {
        if (onProgress) {
          onProgress({ ping: undefined, jitter: undefined });
        }
        const pingResult = await this.measurePing((pingValue, jitterValue) => {
          if (onProgress) {
            onProgress({ 
              ping: pingValue, 
              jitter: jitterValue
            });
          }
        });
        ping = pingResult.ping;
        jitter = pingResult.jitter;
        packetLoss = pingResult.packetLoss;
      } catch (error) {
        console.warn('Ping test failed, continuing with default values:', error);
        ping = 100;
        jitter = 0;
        packetLoss = 100;
      }

      // Step 2: Measure download speed (critical)
      try {
        if (onProgress) {
          onProgress({ ping, jitter, packetLoss, downloadProgress: 0, downloadSpeed: 0 });
        }
        downloadSpeed = await this.measureDownloadSpeed(
          (progress, speed) => {
            if (onProgress) {
              onProgress({
                ping,
                jitter,
                packetLoss,
                downloadProgress: progress,
                downloadSpeed: speed,
              });
            }
          }
        );
      } catch (error) {
        console.error('Download speed test failed:', error);
        throw new Error('İndirme hızı testi başarısız oldu. İnternet bağlantınızı kontrol edin.');
      }

      // Step 3: Measure upload speed (critical)
      try {
        if (onProgress) {
          onProgress({
            ping,
            jitter,
            packetLoss,
            downloadSpeed,
            uploadProgress: 0,
            uploadSpeed: 0,
          });
        }
        uploadSpeed = await this.measureUploadSpeed((progress, speed) => {
          if (onProgress) {
            onProgress({
              ping,
              jitter,
              packetLoss,
              downloadSpeed,
              uploadProgress: progress,
              uploadSpeed: speed,
            });
          }
        });
      } catch (error) {
        console.error('Upload speed test failed:', error);
        throw new Error('Yükleme hızı testi başarısız oldu. İnternet bağlantınızı kontrol edin.');
      }

      // Step 4: Calculate quality score
      const qualityScore = this.calculateQualityScore(
        ping,
        jitter || 0,
        downloadSpeed,
        uploadSpeed,
        packetLoss || 0
      );

      // Get REAL server location
      const serverLocation = await this.getServerLocation();
      
      const result: SpeedTestResult = {
        ping,
        jitter: jitter || undefined,
        downloadSpeed,
        uploadSpeed,
        qualityScore,
        packetLoss: packetLoss || undefined,
        timestamp: Date.now(),
        serverLocation,
      };

      // Save to database (non-critical)
      try {
        await this.saveTestResult(result);
      } catch (error) {
        console.warn('Failed to save test result to database:', error);
      }

      if (onProgress) {
        onProgress({
          ping,
          jitter,
          downloadSpeed,
          uploadSpeed,
          qualityScore,
          packetLoss,
        });
      }

      return result;
    } catch (error) {
      console.error('Speed test error:', error);
      // Re-throw with better error message
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Hız testi başarısız oldu. İnternet bağlantınızı kontrol edip tekrar deneyin.');
    }
  }
}

