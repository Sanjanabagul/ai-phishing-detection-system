// ===== User Types =====
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  plan: 'free' | 'pro' | 'enterprise';
  cyberSafetyScore: number;
  totalScans: number;
  threatsBlocked: number;
  joinedAt: string;
}

// ===== Scan Types =====
export type ScanType = 'url' | 'email' | 'sms' | 'website';

export type ThreatLevel = 'Safe' | 'Low Risk' | 'Medium Risk' | 'High Risk' | 'Critical';

export interface SecurityIndicator {
  label: string;
  value: boolean;
  description?: string;
}

export interface ScanResult {
  id: string;
  type: ScanType;
  input: string;
  riskScore: number;
  threatLevel: ThreatLevel;
  timestamp: string;
  findings: string[];
  recommendations: string[];
  details: Record<string, unknown>;
}

export interface UrlScanResult extends ScanResult {
  type: 'url';
  details: {
    domain: string;
    domainAge: string;
    sslStatus: 'Valid' | 'Invalid' | 'Missing';
    reputationScore: number;
    isHttps: boolean;
    isIpBased: boolean;
    isShortened: boolean;
    hasSuspiciousKeywords: boolean;
    redirectCount: number;
  };
}

export interface EmailScanResult extends ScanResult {
  type: 'email';
  details: {
    urgencyTactics: { count: number; examples: string[] };
    credentialRequests: { count: number; examples: string[] };
    financialRequests: { count: number; examples: string[] };
    suspiciousLinks: { count: number; links: string[] };
    threatLanguage: boolean;
    suspiciousPhrases: string[];
  };
}

// ===== Chart / Mock Types =====
export interface ThreatTrendPoint {
  date: string;
  threats: number;
  safe: number;
}

export interface CategoryDataPoint {
  name: string;
  value: number;
  color: string;
}
