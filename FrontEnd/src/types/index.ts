export interface User {
  id: number;
  username: string;
  email: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  username: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

export interface ThreatReport {
  id: number;
  type: 'URL' | 'SMS' | 'WHATSAPP' | 'EMAIL' | 'JOB_OFFER';
  content: string;
  title: string | null;
  riskScore: number;
  threatLevel: 'LOW_RISK' | 'MEDIUM_RISK' | 'HIGH_RISK';
  explanation: string | null;
  createdAt: string;
}

export interface ScamPattern {
  id: number;
  type: 'KEYWORD' | 'REGEX' | 'DOMAIN';
  pattern: string;
  riskWeight: number;
  description: string | null;
  createdAt: string;
}

export interface DailyAnalytic {
  date: string;
  count: number;
}

export interface AdminDashboardStats {
  totalUsers: number;
  totalScans: number;
  highRiskScans: number;
  recentThreats: ThreatReport[];
  dailyAnalytics: Record<string, unknown>[];
}
