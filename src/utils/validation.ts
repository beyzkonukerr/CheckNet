import { z } from 'zod';

// Outage Report Validation Schema
export const outageReportSchema = z.object({
  isp: z.enum(['Türk Telekom', 'Vodafone', 'Turkcell Superonline', 'D-Smart', 'Milleni.com', 'Diğer'], {
    errorMap: () => ({ message: 'Lütfen geçerli bir ISS seçin' }),
  }),
  province: z.string().min(1, 'Lütfen bir il seçin'),
  district: z.string().min(1, 'Lütfen bir ilçe seçin'),
  serviceType: z.enum(['mobile', 'wifi', 'fixed']).optional(),
  ipAddress: z.string().min(1, 'IP adresi gerekli'),
  timestamp: z.number().positive(),
});

export type OutageReportInput = z.infer<typeof outageReportSchema>;

// Speed Test Result Validation Schema
export const speedTestResultSchema = z.object({
  downloadSpeed: z.number().min(0).max(10000, 'İndirme hızı çok yüksek'),
  uploadSpeed: z.number().min(0).max(10000, 'Yükleme hızı çok yüksek'),
  ping: z.number().min(0).max(10000, 'Ping değeri çok yüksek'),
  jitter: z.number().min(0).optional(),
  packetLoss: z.number().min(0).max(100, 'Paket kaybı %0-100 arasında olmalı').optional(),
  timestamp: z.number().positive(),
});

export type SpeedTestResultInput = z.infer<typeof speedTestResultSchema>;

// User Notification Preferences Validation Schema
export const notificationPreferencesSchema = z.object({
  enabled: z.boolean(),
  favoriteISPs: z.array(z.string()).min(0),
  favoriteServiceTypes: z.array(z.enum(['mobile', 'wifi', 'fixed'])).min(0),
  windowMinutes: z.number().min(1).max(1440, 'Pencere süresi 1-1440 dakika arasında olmalı'),
  minReports: z.number().min(1).max(100, 'Minimum bildirim sayısı 1-100 arasında olmalı'),
});

export type NotificationPreferencesInput = z.infer<typeof notificationPreferencesSchema>;

// Chat Message Validation Schema
export const chatMessageSchema = z.object({
  text: z.string().min(1, 'Mesaj boş olamaz').max(1000, 'Mesaj çok uzun'),
  sender: z.enum(['user', 'assistant']),
  timestamp: z.number().positive(),
});

export type ChatMessageInput = z.infer<typeof chatMessageSchema>;

// Form validation helper
export function validateForm<T>(schema: z.ZodSchema<T>, data: unknown): {
  success: boolean;
  data?: T;
  errors?: z.ZodError;
} {
  const result = schema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  } else {
    return { success: false, errors: result.error };
  }
}

// Get formatted error messages
export function getFormattedErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  
  error.errors.forEach((err) => {
    const path = err.path.join('.');
    errors[path] = err.message;
  });
  
  return errors;
}

