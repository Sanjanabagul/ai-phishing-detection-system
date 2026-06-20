import { create } from 'zustand';

export interface ThreatFeed {
  id: string;
  source: 'OpenPhish' | 'PhishTank' | 'VirusTotal' | 'Internal';
  type: string;
  indicator: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  reportedAt: Date;
  lastSeen: Date;
}

interface ThreatState {
  feeds: ThreatFeed[];
  isLoading: boolean;
  loadFeeds: () => Promise<void>;
  addFeed: (feed: ThreatFeed) => void;
}

const generateMockFeeds = (): ThreatFeed[] => {
  const now = Date.now();
  const hour = 3_600_000;
  const day = 86_400_000;

  return [
    {
      id: 'tf-001',
      source: 'OpenPhish',
      type: 'Phishing URL',
      indicator: 'https://secure-paypa1.com/signin/verify',
      severity: 'critical',
      description:
        'Active PayPal credential-harvesting page using homograph domain. Exfiltrates login data to a C2 server hosted in Eastern Europe.',
      reportedAt: new Date(now - 2 * hour),
      lastSeen: new Date(now - 15 * 60_000),
    },
    {
      id: 'tf-002',
      source: 'PhishTank',
      type: 'Brand Impersonation',
      indicator: 'amaz0n-security-alert.com',
      severity: 'high',
      description:
        'Amazon impersonation domain distributing fake order-confirmation emails with credential-stealing forms.',
      reportedAt: new Date(now - 6 * hour),
      lastSeen: new Date(now - 1 * hour),
    },
    {
      id: 'tf-003',
      source: 'VirusTotal',
      type: 'Malicious Attachment',
      indicator: 'SHA256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      severity: 'critical',
      description:
        'Macro-enabled Word document delivering Emotet trojan via obfuscated PowerShell dropper. Detected across 48/72 AV engines.',
      reportedAt: new Date(now - 1 * day),
      lastSeen: new Date(now - 3 * hour),
    },
    {
      id: 'tf-004',
      source: 'Internal',
      type: 'SMS Smishing',
      indicator: '+1-555-0142',
      severity: 'high',
      description:
        'Bulk SMS campaign impersonating USPS with fake tracking links redirecting to credential-harvesting pages.',
      reportedAt: new Date(now - 12 * hour),
      lastSeen: new Date(now - 4 * hour),
    },
    {
      id: 'tf-005',
      source: 'OpenPhish',
      type: 'Credential Harvesting',
      indicator: 'https://microsft-365-login.web.app/auth',
      severity: 'critical',
      description:
        'Firebase-hosted Microsoft 365 phishing page using valid SSL certificate. Targets enterprise users with fake MFA prompts.',
      reportedAt: new Date(now - 3 * hour),
      lastSeen: new Date(now - 30 * 60_000),
    },
    {
      id: 'tf-006',
      source: 'PhishTank',
      type: 'Phishing Email',
      indicator: 'noreply@secure-wellsfarg0.com',
      severity: 'high',
      description:
        'Wells Fargo impersonation emails claiming suspicious account activity. Links redirect through multiple URL shorteners.',
      reportedAt: new Date(now - 1 * day),
      lastSeen: new Date(now - 8 * hour),
    },
    {
      id: 'tf-007',
      source: 'VirusTotal',
      type: 'Malicious Domain',
      indicator: 'g00gle-drive-share.top',
      severity: 'medium',
      description:
        'Newly registered domain mimicking Google Drive sharing notifications. Hosting a credential-phishing kit.',
      reportedAt: new Date(now - 2 * day),
      lastSeen: new Date(now - 12 * hour),
    },
    {
      id: 'tf-008',
      source: 'Internal',
      type: 'Spear Phishing',
      indicator: 'ceo-urgent-request@protonmail.com',
      severity: 'high',
      description:
        'BEC (Business Email Compromise) campaign targeting C-suite executives with fake wire-transfer requests using CEO display name spoofing.',
      reportedAt: new Date(now - 4 * hour),
      lastSeen: new Date(now - 2 * hour),
    },
    {
      id: 'tf-009',
      source: 'OpenPhish',
      type: 'QR Phishing',
      indicator: 'https://bit.ly/3xR9fKm → chase-banking-verify.net',
      severity: 'medium',
      description:
        'QR code-based phishing (quishing) campaign distributed via printed flyers and emails. Redirects to fake Chase login page.',
      reportedAt: new Date(now - 5 * day),
      lastSeen: new Date(now - 1 * day),
    },
    {
      id: 'tf-010',
      source: 'PhishTank',
      type: 'OAuth Abuse',
      indicator: 'malicious-app-id: 847291035628',
      severity: 'critical',
      description:
        'Malicious OAuth application requesting full Gmail access permissions. Disguised as a legitimate productivity tool.',
      reportedAt: new Date(now - 8 * hour),
      lastSeen: new Date(now - 2 * hour),
    },
    {
      id: 'tf-011',
      source: 'VirusTotal',
      type: 'Phishing Kit',
      indicator: 'https://github-raw-content.pages.dev/kit-v3.zip',
      severity: 'high',
      description:
        'Phishing kit distribution via Cloudflare Pages. Kit includes templates for 12 major brands with real-time credential exfiltration via Telegram bot.',
      reportedAt: new Date(now - 3 * day),
      lastSeen: new Date(now - 6 * hour),
    },
    {
      id: 'tf-012',
      source: 'Internal',
      type: 'Vishing',
      indicator: '+1-800-555-0199',
      severity: 'medium',
      description:
        'Voice phishing campaign impersonating Apple Support. Callers claim iCloud account compromise and request remote access.',
      reportedAt: new Date(now - 7 * day),
      lastSeen: new Date(now - 2 * day),
    },
    {
      id: 'tf-013',
      source: 'OpenPhish',
      type: 'Watering Hole',
      indicator: 'compromised-news-portal.org/inject.js',
      severity: 'critical',
      description:
        'Legitimate news portal compromised with injected JavaScript performing credential harvesting via fake browser update prompts.',
      reportedAt: new Date(now - 10 * hour),
      lastSeen: new Date(now - 5 * hour),
    },
    {
      id: 'tf-014',
      source: 'PhishTank',
      type: 'Phishing URL',
      indicator: 'https://netflix-billing-update.click/renew',
      severity: 'medium',
      description:
        'Netflix subscription renewal phishing targeting users with expired credit card claims. Harvests full payment card details.',
      reportedAt: new Date(now - 4 * day),
      lastSeen: new Date(now - 1 * day),
    },
    {
      id: 'tf-015',
      source: 'VirusTotal',
      type: 'Malware Distribution',
      indicator: 'invoice_2024_final.pdf.exe',
      severity: 'critical',
      description:
        'Double-extension executable masquerading as a PDF invoice. Delivers AsyncRAT payload with keylogging and screen-capture capabilities.',
      reportedAt: new Date(now - 6 * hour),
      lastSeen: new Date(now - 1 * hour),
    },
  ];
};

export const useThreatStore = create<ThreatState>()((set) => ({
  feeds: [],
  isLoading: false,

  loadFeeds: async () => {
    set({ isLoading: true });

    return new Promise<void>((resolve) => {
      setTimeout(() => {
        set({ feeds: generateMockFeeds(), isLoading: false });
        resolve();
      }, 800);
    });
  },

  addFeed: (feed: ThreatFeed) => {
    set((state) => ({
      feeds: [feed, ...state.feeds],
    }));
  },
}));
