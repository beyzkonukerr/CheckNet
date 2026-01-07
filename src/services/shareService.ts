/**
 * Share Service - Sosyal Paylaşım Özellikleri
 */

import { SpeedTestResult } from '../types';

export class ShareService {
  /**
   * Generate shareable image for speed test results
   */
  static async generateShareImage(result: SpeedTestResult): Promise<string> {
    // Create canvas for image generation
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 630; // Social media image size
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      throw new Error('Canvas context not available');
    }
    
    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, 1200, 630);
    gradient.addColorStop(0, '#2563eb');
    gradient.addColorStop(1, '#10b981');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1200, 630);
    
    // Title
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('İnternet Hız Testi Sonuçları', 600, 100);
    
    // Results
    ctx.font = '36px Arial';
    ctx.fillText(`İndirme: ${result.downloadSpeed.toFixed(2)} Mbps`, 300, 250);
    ctx.fillText(`Yükleme: ${result.uploadSpeed.toFixed(2)} Mbps`, 900, 250);
    ctx.fillText(`Ping: ${result.ping} ms`, 600, 350);
    
    if (result.serverLocation) {
      ctx.font = '24px Arial';
      ctx.fillText(`Sunucu: ${result.serverLocation}`, 600, 450);
    }
    
    // Footer
    ctx.font = '20px Arial';
    ctx.fillText('CheckNet - İnternet Kesinti Analiz Platformu', 600, 580);
    
    return canvas.toDataURL('image/png');
  }

  /**
   * Share to Twitter
   */
  static shareToTwitter(result: SpeedTestResult): void {
    const text = `İnternet hız testi sonuçlarım: ${result.downloadSpeed.toFixed(2)} Mbps indirme, ${result.uploadSpeed.toFixed(2)} Mbps yükleme, ${result.ping} ms ping. @CheckNet`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'width=550,height=420');
  }

  /**
   * Share to Facebook
   */
  static shareToFacebook(result: SpeedTestResult): void {
    const text = `İnternet hız testi sonuçlarım: ${result.downloadSpeed.toFixed(2)} Mbps indirme, ${result.uploadSpeed.toFixed(2)} Mbps yükleme`;
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}&quote=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'width=550,height=420');
  }

  /**
   * Copy results to clipboard
   */
  static async copyToClipboard(result: SpeedTestResult): Promise<boolean> {
    const text = `İnternet Hız Testi Sonuçları:
📥 İndirme: ${result.downloadSpeed.toFixed(2)} Mbps
📤 Yükleme: ${result.uploadSpeed.toFixed(2)} Mbps
⏱️ Ping: ${result.ping} ms
${result.serverLocation ? `📍 Sunucu: ${result.serverLocation}` : ''}
${result.qualityScore ? `⭐ Kalite Skoru: ${result.qualityScore}/100` : ''}

Test Tarihi: ${new Date(result.timestamp).toLocaleString('tr-TR')}`;

    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      console.error('Clipboard error:', error);
      return false;
    }
  }

  /**
   * Generate shareable URL (for future backend integration)
   */
  static generateShareUrl(result: SpeedTestResult): string {
    // In a real app, this would create a shareable link on the server
    const params = new URLSearchParams({
      d: result.downloadSpeed.toFixed(2),
      u: result.uploadSpeed.toFixed(2),
      p: result.ping.toString(),
      t: result.timestamp.toString(),
    });
    
    return `${window.location.origin}/share?${params.toString()}`;
  }

  /**
   * Share via Web Share API (mobile)
   */
  static async shareNative(result: SpeedTestResult): Promise<boolean> {
    if (!navigator.share) {
      return false;
    }

    try {
      const shareData = {
        title: 'İnternet Hız Testi Sonuçları',
        text: `İnternet hız testi: ${result.downloadSpeed.toFixed(2)} Mbps indirme, ${result.uploadSpeed.toFixed(2)} Mbps yükleme, ${result.ping} ms ping`,
        url: window.location.href,
      };

      await navigator.share(shareData);
      return true;
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Share error:', error);
      }
      return false;
    }
  }
}

