export interface IPInfo {
  ip: string;
  timestamp: number;
}

export interface RateLimitRecord {
  ip: string;
  lastReportTime: number;
}

export type ISP = 
  | 'Türk Telekom'
  | 'Superonline'
  | 'Vodafone'
  | 'D-Smart'
  | 'Turkcell Superbox'
  | 'Uydunet'
  | 'Millenicom'
  | 'Diğer';

export interface Province {
  code: string;
  name: string;
  districts: string[];
}

export interface OutageStats {
  total: number;
  last24Hours: number;
  last7Days: number;
  last30Days: number;
  byProvince: Record<string, number>;
  byDistrict: Record<string, number>;
  byISP: Record<string, number>;
}

export interface MapMarker {
  id: number;
  lat: number;
  lng: number;
  province: string;
  district: string;
  isp: string;
  count: number;
}

export interface SpeedTestResult {
  id?: number;
  ping: number;
  jitter?: number;
  downloadSpeed: number; // Mbps
  uploadSpeed: number; // Mbps
  qualityScore?: number; // 0-100
  timestamp: number;
  serverLocation?: string;
  packetLoss?: number;
}

export interface SpeedTestHistory {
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
  tests: SpeedTestResult[];
}

export interface UserBadge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: number;
}

export interface UserStats {
  totalPoints: number;
  totalReports: number;
  totalSpeedTests: number;
  badges: UserBadge[];
  level: number;
  nextLevelPoints: number;
}

export interface ShareableResult {
  downloadSpeed: number;
  uploadSpeed: number;
  ping: number;
  timestamp: number;
  serverLocation?: string;
}

export type ServiceType = 'mobile' | 'wifi' | 'fixed';

export interface OutageReport {
  id?: number;
  ipAddress: string;
  isp: string;
  province: string;
  district: string;
  timestamp: number;
  synced: boolean;
  syncAttempts?: number;
  serviceType?: ServiceType;
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'assistant';
  timestamp: number;
}

export interface UserNotificationPreferences {
  id?: string;
  serviceTypes: ServiceType[];
  favoriteISPs: ISP[];
  enabled: boolean;
  lastChecked?: number;
}





