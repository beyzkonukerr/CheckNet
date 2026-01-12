import { describe, it, expect } from 'vitest';
import { outageReportSchema, validateForm } from '../../utils/validation';

describe('Validation Utils', () => {
  describe('outageReportSchema', () => {
    it('validates correct outage report', () => {
      const validReport = {
        isp: 'Türk Telekom' as const,
        province: 'Ankara',
        district: 'Çankaya',
        serviceType: 'wifi' as const,
        timestamp: Date.now(),
      };

      const result = validateForm(outageReportSchema, validReport);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(validReport);
      }
    });

    it('rejects invalid ISP', () => {
      const invalidReport = {
        isp: 'Invalid ISP',
        province: 'Ankara',
        district: 'Çankaya',
        timestamp: Date.now(),
      };

      const result = validateForm(outageReportSchema, invalidReport);
      expect(result.success).toBe(false);
    });

    it('rejects empty province', () => {
      const invalidReport = {
        isp: 'Türk Telekom' as const,
        province: '',
        district: 'Çankaya',
        timestamp: Date.now(),
      };

      const result = validateForm(outageReportSchema, invalidReport);
      expect(result.success).toBe(false);
    });
  });
});

