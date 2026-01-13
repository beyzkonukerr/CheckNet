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

// ========== EXTREME UPGRADE TYPES ==========

// 1. Diagnosis System Types
export interface DiagnosisResult {
  diagnosis: 'REGIONAL' | 'PERSONAL' | 'UNCERTAIN';
  confidence: number; // 0-100
  score: {
    regional: number;
    isp: number;
    neighborhood: number;
    device: number;
  };
  evidence: DiagnosisEvidence[];
  recommendation: string;
  timestamp: number;
}

export interface DiagnosisEvidence {
  type: 'REGIONAL' | 'ISP' | 'NEIGHBORHOOD' | 'DEVICE' | 'TIME_SPIKE';
  description: string;
  impact: number; // 0-100
}

// 2. Passive Detection Types
export interface PassiveDetection {
  id?: number;
  type: 'HEALTH_CHECK' | 'OFFLINE_EVENT' | 'SPEED_ANOMALY' | 'SLOW_LOAD';
  detectedAt: number;
  healthCheck?: HealthCheckResult;
  duration?: number;
  severity: 'OUTAGE' | 'DEGRADED' | 'HEALTHY';
  anonymizedIP: string;
  province?: string;
  district?: string;
  isp?: string;
  verified: boolean;
  confidence: number;
  synced: boolean;
}

export interface HealthCheckResult {
  status: 'OUTAGE' | 'DEGRADED' | 'HEALTHY';
  successRate: number;
  checks: HealthCheckDetail[];
  timestamp: number;
}

export interface HealthCheckDetail {
  type: 'DNS' | 'HTTP' | 'API' | 'LATENCY';
  url: string;
  success: boolean;
  latency?: number;
  error?: string;
}

// 3. ETA Estimation Types
export interface ETAEstimate {
  outageId: number;
  estimatedResolution: number; // timestamp
  min: number; // earliest
  max: number; // latest
  confidence: number; // 0-100
  factors: ETAFactor[];
  updatedAt: number;
}

export interface ETAFactor {
  type: 'HISTORICAL' | 'TIME_OF_DAY' | 'DAY_OF_WEEK' | 'SEVERITY' | 'ISP_PATTERN';
  impact: number; // multiplier
  description: string;
}

// 4. ISP Trust Score Types
export interface ISPTrustScore {
  isp: ISP;
  overallScore: number; // 0-100
  components: {
    reliability: number;
    responseTime: number;
    resolutionTime: number;
    satisfaction: number;
    transparency: number;
  };
  confidence: number;
  dataPoints: number;
  regionalScore?: number;
  trend: 'IMPROVING' | 'STABLE' | 'DECLINING';
  lastUpdated: number;
}

// 5. Crisis Detection Types
export interface CrisisAlert {
  id: string;
  type: 'NATIONAL_CRISIS' | 'REGIONAL_CRISIS' | 'ISP_CRISIS';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  score: number; // 0-100
  affectedCities: string[];
  affectedISPs: ISP[];
  startTime: number;
  estimatedResolution?: number;
  likelyCause?: string;
  evidence: CrisisEvidence;
  notified: boolean;
}

export interface CrisisEvidence {
  multiCity: boolean;
  multiISP: boolean;
  spike30min: boolean;
  geographicClustering: boolean;
  timeConcentration: number;
}

// 6. KVKK/Privacy Types
export interface UserConsent {
  id?: string;
  userId: string;
  purpose: string;
  dataTypes: string[];
  retentionPeriod: string;
  sharing: {
    thirdParties: boolean;
    aggregated: boolean;
  };
  accepted: boolean;
  timestamp: number;
  version: string;
  withdrawn?: boolean;
  withdrawnAt?: number;
}

export interface AnonymizedReport {
  id?: number;
  anonymizedIP: string; // subnet-based
  generalizedLocation: string; // province or province-district
  isp: ISP;
  timestampWindow: number; // 15-minute window
  synced: boolean;
}

export interface ISPAnnouncement {
  id?: number;
  isp: ISP;
  title: string;
  content: string;
  affectedRegions?: string[]; // İl/ilçe listesi
  startTime?: number; // Arıza başlangıç zamanı (timestamp)
  estimatedEndTime?: number; // Tahmini bitiş zamanı (timestamp)
  actualEndTime?: number; // Gerçek bitiş zamanı (timestamp)
  severity: 'low' | 'medium' | 'high' | 'critical';
  sourceUrl?: string; // ISS resmi sayfasından alınan URL
  publishedAt: number; // Duyuru yayınlanma zamanı
  lastUpdated: number; // Son güncelleme zamanı
  status: 'active' | 'resolved' | 'cancelled';
}





