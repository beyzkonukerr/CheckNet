/**
 * Export Service - PDF ve CSV Export Özellikleri
 */

import { OutageService } from './outageService';
import { SpeedTestService } from './speedTestService';

export class ExportService {
  /**
   * Export speed test results to CSV
   */
  static async exportSpeedTestsToCSV(): Promise<string> {
    const tests = await SpeedTestService.getTestHistory(1000);
    
    const headers = ['Tarih', 'Ping (ms)', 'Jitter (ms)', 'İndirme (Mbps)', 'Yükleme (Mbps)', 'Kalite Skoru', 'Paket Kaybı (%)', 'Sunucu'];
    const rows = tests.map(test => [
      new Date(test.timestamp).toLocaleString('tr-TR'),
      test.ping.toString(),
      test.jitter?.toString() || '',
      test.downloadSpeed.toFixed(2),
      test.uploadSpeed.toFixed(2),
      test.qualityScore?.toString() || '',
      test.packetLoss?.toString() || '',
      test.serverLocation || '',
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    return csvContent;
  }

  /**
   * Export outage reports to CSV
   */
  static async exportOutagesToCSV(): Promise<string> {
    const reports = await OutageService.getAllReports();
    
    const headers = ['Tarih', 'IP Adresi', 'ISP', 'İl', 'İlçe', 'Senkronize'];
    const rows = reports.map(report => [
      new Date(report.timestamp).toLocaleString('tr-TR'),
      report.ipAddress,
      report.isp,
      report.province,
      report.district,
      report.synced ? 'Evet' : 'Hayır',
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    return csvContent;
  }

  /**
   * Download CSV file
   */
  static downloadCSV(content: string, filename: string): void {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  }

  /**
   * Generate PDF report (using browser print)
   */
  static async generatePDFReport(type: 'speed-test' | 'outage' | 'combined'): Promise<void> {
    // Create a printable HTML document
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Popup engellendi. Lütfen popup engelleyiciyi kapatın.');
      return;
    }

    let htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>CheckNet Raporu</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { color: #2563eb; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #2563eb; color: white; }
          @media print { body { margin: 0; } }
        </style>
      </head>
      <body>
        <h1>CheckNet - İnternet Analiz Raporu</h1>
        <p>Rapor Tarihi: ${new Date().toLocaleString('tr-TR')}</p>
    `;

    if (type === 'speed-test' || type === 'combined') {
      const tests = await SpeedTestService.getTestHistory(100);
      const stats = await SpeedTestService.getTestStatistics();
      
      htmlContent += `
        <h2>Hız Testi Sonuçları</h2>
        <p><strong>Toplam Test:</strong> ${stats.totalTests}</p>
        <p><strong>Ortalama İndirme:</strong> ${stats.averageDownload.toFixed(2)} Mbps</p>
        <p><strong>Ortalama Yükleme:</strong> ${stats.averageUpload.toFixed(2)} Mbps</p>
        <p><strong>Ortalama Ping:</strong> ${stats.averagePing} ms</p>
        <table>
          <tr>
            <th>Tarih</th>
            <th>İndirme (Mbps)</th>
            <th>Yükleme (Mbps)</th>
            <th>Ping (ms)</th>
          </tr>
      `;
      
      tests.forEach(test => {
        htmlContent += `
          <tr>
            <td>${new Date(test.timestamp).toLocaleString('tr-TR')}</td>
            <td>${test.downloadSpeed.toFixed(2)}</td>
            <td>${test.uploadSpeed.toFixed(2)}</td>
            <td>${test.ping}</td>
          </tr>
        `;
      });
      
      htmlContent += '</table>';
    }

    if (type === 'outage' || type === 'combined') {
      const reports = await OutageService.getAllReports();
      const stats = await OutageService.getStatistics();
      
      htmlContent += `
        <h2>Kesinti Bildirimleri</h2>
        <p><strong>Toplam Bildirim:</strong> ${stats.total}</p>
        <p><strong>Son 24 Saat:</strong> ${stats.last24Hours}</p>
        <p><strong>Son 7 Gün:</strong> ${stats.last7Days}</p>
        <table>
          <tr>
            <th>Tarih</th>
            <th>ISP</th>
            <th>İl</th>
            <th>İlçe</th>
          </tr>
      `;
      
      reports.slice(0, 100).forEach(report => {
        htmlContent += `
          <tr>
            <td>${new Date(report.timestamp).toLocaleString('tr-TR')}</td>
            <td>${report.isp}</td>
            <td>${report.province}</td>
            <td>${report.district}</td>
          </tr>
        `;
      });
      
      htmlContent += '</table>';
    }

    htmlContent += `
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    
    // Wait for content to load, then print
    setTimeout(() => {
      printWindow.print();
    }, 250);
  }

  /**
   * Export statistics summary
   */
  static async exportStatisticsSummary(): Promise<string> {
    const speedStats = await SpeedTestService.getTestStatistics();
    const outageStats = await OutageService.getStatistics();
    
    return `
CheckNet İstatistik Özeti
========================

Hız Testi İstatistikleri:
- Toplam Test: ${speedStats.totalTests}
- Ortalama İndirme: ${speedStats.averageDownload.toFixed(2)} Mbps
- Ortalama Yükleme: ${speedStats.averageUpload.toFixed(2)} Mbps
- Ortalama Ping: ${speedStats.averagePing} ms
- En İyi İndirme: ${speedStats.bestDownload.toFixed(2)} Mbps
- En İyi Yükleme: ${speedStats.bestUpload.toFixed(2)} Mbps

Kesinti İstatistikleri:
- Toplam Bildirim: ${outageStats.total}
- Son 24 Saat: ${outageStats.last24Hours}
- Son 7 Gün: ${outageStats.last7Days}
- Son 30 Gün: ${outageStats.last30Days}

Rapor Tarihi: ${new Date().toLocaleString('tr-TR')}
    `.trim();
  }
}

