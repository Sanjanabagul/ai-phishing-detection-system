import type { ScanResult } from '@/store/scanStore';
import type { ThreatFeed } from '@/store/threatStore';

// ─── Helpers ─────────────────────────────────────────────────────────────────

const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000);
const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000);
const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000);

const threatLevel = (score: number): string => {
  if (score >= 80) return 'critical';
  if (score >= 60) return 'high';
  if (score >= 40) return 'medium';
  if (score >= 20) return 'low';
  return 'safe';
};

// ═════════════════════════════════════════════════════════════════════════════
// 1. Mock Scan History — 20 realistic results
// ═════════════════════════════════════════════════════════════════════════════

export const mockScanHistory: ScanResult[] = [
  {
    id: 'scan-001',
    type: 'url',
    input: 'https://paypa1-secure.verify-account.com/login',
    riskScore: 92,
    threatLevel: 'critical',
    confidence: 97,
    findings: [
      'Homograph attack: "paypa1" uses numeral "1" instead of letter "l" to impersonate PayPal.',
      'Domain "verify-account.com" is not owned by PayPal — classic subdomain impersonation.',
      'URL contains high-risk keywords: "secure", "verify", "account", "login".',
    ],
    recommendations: [
      'Do not enter any credentials. Navigate to paypal.com directly.',
      'Report this URL to PayPal\'s phishing team at spoof@paypal.com.',
    ],
    details: { domainAge: 3, sslValid: true, reputationScore: 8 },
    timestamp: hoursAgo(2),
  },
  {
    id: 'scan-002',
    type: 'email',
    input: 'Subject: Your Amazon Account Has Been Suspended — Verify Immediately\n\nDear Valued Customer, We detected unusual activity on your account. Click here to verify...',
    riskScore: 85,
    threatLevel: 'critical',
    confidence: 94,
    findings: [
      'Uses generic greeting "Dear Valued Customer" instead of recipient name.',
      'High-urgency language: "Suspended", "Immediately", "unusual activity".',
      'Credential-harvesting request: asks to "verify" account via link.',
    ],
    recommendations: [
      'Log in to Amazon directly to check your account status.',
      'Do not click any links in this email.',
    ],
    details: { urgencyScore: 4, genericGreeting: true, threatLanguage: true },
    timestamp: hoursAgo(5),
  },
  {
    id: 'scan-003',
    type: 'sms',
    input: 'USPS: Your package is being held due to an unpaid shipping fee of $1.99. Pay now: https://usps-delivery-fee.top/pay',
    riskScore: 88,
    threatLevel: 'critical',
    confidence: 95,
    findings: [
      'Delivery scam impersonating USPS.',
      'Suspicious URL uses .top TLD — not an official USPS domain.',
      'Small payment request ($1.99) designed to harvest credit card details.',
    ],
    recommendations: [
      'USPS does not request payments via text message.',
      'Track packages at usps.com using your tracking number.',
    ],
    details: { scamCategory: 'Delivery Scam', hasUrl: true },
    timestamp: hoursAgo(8),
  },
  {
    id: 'scan-004',
    type: 'website',
    input: 'https://microsft-365-login.web.app/auth',
    riskScore: 91,
    threatLevel: 'critical',
    confidence: 96,
    findings: [
      'Typosquatting: "microsft" is 1 edit away from "microsoft".',
      'Hosted on Firebase (web.app) — free hosting commonly used for phishing.',
      'Login form detected targeting Microsoft 365 credentials.',
    ],
    recommendations: [
      'Official Microsoft login is at login.microsoftonline.com.',
      'Enable MFA on your Microsoft account.',
    ],
    details: { hasLoginForm: true, brandImpersonation: 'microsoft', sslValid: true, domainAge: 5 },
    timestamp: hoursAgo(12),
  },
  {
    id: 'scan-005',
    type: 'url',
    input: 'https://www.google.com/search?q=weather',
    riskScore: 5,
    threatLevel: 'safe',
    confidence: 98,
    findings: ['No phishing indicators detected. URL belongs to the verified Google domain.'],
    recommendations: ['This URL appears safe to visit.'],
    details: { domainAge: 9500, sslValid: true, reputationScore: 99 },
    timestamp: daysAgo(1),
  },
  {
    id: 'scan-006',
    type: 'email',
    input: 'Subject: URGENT: Wire Transfer Required\n\nHi, I need you to process a wire transfer of $45,000 to the following account immediately. This is confidential. — CEO',
    riskScore: 82,
    threatLevel: 'critical',
    confidence: 91,
    findings: [
      'Business Email Compromise (BEC) pattern: urgent wire transfer request.',
      'Impersonates CEO with urgency and confidentiality demands.',
      'Financial request: "wire transfer", "$45,000".',
    ],
    recommendations: [
      'Verify all wire transfer requests directly with the sender via phone.',
      'Never process urgent financial requests received only by email.',
    ],
    details: { urgencyScore: 5, financialRequestCount: 2, credentialRequestCount: 0 },
    timestamp: daysAgo(1),
  },
  {
    id: 'scan-007',
    type: 'sms',
    input: 'Your bank account has been compromised. Call 1-800-555-0199 immediately to secure your account.',
    riskScore: 76,
    threatLevel: 'high',
    confidence: 89,
    findings: [
      'Banking scam: "bank account", "compromised".',
      'Requests calling a phone number — likely a social-engineering trap.',
      'Uses urgency language: "immediately".',
    ],
    recommendations: [
      'Call your bank using the number on the back of your debit card.',
      'Never call numbers provided in suspicious text messages.',
    ],
    details: { scamCategory: 'Banking Scam', hasPhoneRequest: true },
    timestamp: daysAgo(2),
  },
  {
    id: 'scan-008',
    type: 'url',
    input: 'http://192.168.1.105/admin/login.php',
    riskScore: 68,
    threatLevel: 'high',
    confidence: 85,
    findings: [
      'URL uses raw IP address instead of a domain name.',
      'No HTTPS encryption — credentials transmitted in plaintext.',
      'Contains login keywords suggesting a credential-harvesting page.',
    ],
    recommendations: [
      'Never enter credentials on IP-addressed websites.',
      'Verify the server identity through your IT department.',
    ],
    details: { domainAge: null, sslValid: false, hasHttps: false },
    timestamp: daysAgo(3),
  },
  {
    id: 'scan-009',
    type: 'website',
    input: 'https://chase-online-banking-secure.xyz/login',
    riskScore: 89,
    threatLevel: 'critical',
    confidence: 96,
    findings: [
      'Brand impersonation: domain mimics Chase bank.',
      'Suspicious TLD: .xyz is frequently used for phishing.',
      'Multiple security-related keywords: "secure", "banking", "login".',
      'Domain registered 4 days ago.',
    ],
    recommendations: [
      'Chase\'s official website is chase.com.',
      'Report this site to Chase at abuse@chase.com.',
    ],
    details: { hasLoginForm: true, brandImpersonation: 'chase', sslValid: false, domainAge: 4 },
    timestamp: daysAgo(3),
  },
  {
    id: 'scan-010',
    type: 'email',
    input: 'Congrats! You\'ve been selected for a $500 Walmart gift card. Click here to claim: http://walmart-giftcard-promo.click/claim',
    riskScore: 79,
    threatLevel: 'high',
    confidence: 92,
    findings: [
      'Prize/reward scam with fake gift card offer.',
      'Suspicious link uses .click TLD.',
      'Domain "walmart-giftcard-promo" impersonates Walmart.',
    ],
    recommendations: [
      'Walmart does not distribute gift cards via unsolicited email.',
      'Do not click the link or provide any personal information.',
    ],
    details: { urgencyScore: 1, suspiciousLinkCount: 1, genericGreeting: false },
    timestamp: daysAgo(5),
  },
  {
    id: 'scan-011',
    type: 'sms',
    input: 'Congratulations! You\'ve won $10,000 in the National Lottery. Send your details to claim: bit.ly/3xK9mLz',
    riskScore: 90,
    threatLevel: 'critical',
    confidence: 97,
    findings: [
      'Prize/lottery scam — unsolicited lottery win notification.',
      'Uses URL shortener (bit.ly) to hide the destination.',
      'Requests personal details for "claiming" a non-existent prize.',
    ],
    recommendations: [
      'You cannot win a lottery you did not enter. This is a scam.',
      'Never click shortened links from unknown senders.',
    ],
    details: { scamCategory: 'Prize / Lottery Scam', hasUrl: true },
    timestamp: daysAgo(6),
  },
  {
    id: 'scan-012',
    type: 'url',
    input: 'https://github.com/microsoft/vscode',
    riskScore: 3,
    threatLevel: 'safe',
    confidence: 99,
    findings: ['Verified GitHub repository URL. No phishing indicators detected.'],
    recommendations: ['This URL appears safe.'],
    details: { domainAge: 5840, sslValid: true, reputationScore: 100 },
    timestamp: daysAgo(7),
  },
  {
    id: 'scan-013',
    type: 'website',
    input: 'https://netflix-billing-update.click/renew',
    riskScore: 84,
    threatLevel: 'critical',
    confidence: 93,
    findings: [
      'Brand impersonation targeting Netflix users.',
      'Suspicious TLD: .click.',
      'Likely harvesting payment card information through fake renewal page.',
    ],
    recommendations: [
      'Manage your Netflix subscription at netflix.com/YourAccount.',
      'Never enter payment details on unfamiliar domains.',
    ],
    details: { hasLoginForm: true, brandImpersonation: 'netflix', sslValid: true, domainAge: 11 },
    timestamp: daysAgo(8),
  },
  {
    id: 'scan-014',
    type: 'email',
    input: 'Subject: Invoice #INV-29481 Attached\n\nPlease find the attached invoice for $2,340.00. Payment is due immediately. Open the attached PDF to review.\n\nAttachment: invoice_final.pdf.exe',
    riskScore: 87,
    threatLevel: 'critical',
    confidence: 95,
    findings: [
      'Malicious attachment: file uses double extension (.pdf.exe) to disguise an executable as a PDF.',
      'Unsolicited invoice with urgency: "Payment is due immediately".',
      'Financial scam pattern: fake invoice for an unrecognized amount.',
    ],
    recommendations: [
      'Never open .exe files received via email, especially with double extensions.',
      'Verify invoices directly with the purported sender through official channels.',
    ],
    details: { urgencyScore: 3, financialRequestCount: 1, attachmentReferences: 3 },
    timestamp: daysAgo(10),
  },
  {
    id: 'scan-015',
    type: 'sms',
    input: 'Your verification code is 482916. If you did not request this, someone may be trying to access your account.',
    riskScore: 45,
    threatLevel: 'medium',
    confidence: 72,
    findings: [
      'Contains OTP/verification code — could be legitimate or a social-engineering setup.',
      'If you did not request this code, someone may have your password.',
    ],
    recommendations: [
      'Never share verification codes with anyone.',
      'If you didn\'t request this, change your password immediately.',
    ],
    details: { scamCategory: 'OTP / Code Interception', hasUrl: false },
    timestamp: daysAgo(12),
  },
  {
    id: 'scan-016',
    type: 'url',
    input: 'https://dropb0x.com-file-share.info/document/view',
    riskScore: 86,
    threatLevel: 'critical',
    confidence: 94,
    findings: [
      'Homograph attack: "dropb0x" uses "0" instead of "o".',
      'Domain "com-file-share.info" is not affiliated with Dropbox.',
      'Typosquatting targeting Dropbox users.',
    ],
    recommendations: [
      'Dropbox shares always originate from dropbox.com.',
      'Do not download any files from this URL.',
    ],
    details: { domainAge: 7, sslValid: true, reputationScore: 12 },
    timestamp: daysAgo(14),
  },
  {
    id: 'scan-017',
    type: 'email',
    input: 'Dear User, We have detected unauthorized access to your Apple ID. Your account will be locked within 24 hours unless you verify your identity. Click here: https://apple-id-verify.support-center.xyz',
    riskScore: 88,
    threatLevel: 'critical',
    confidence: 95,
    findings: [
      'Apple brand impersonation with account-lock threat.',
      'Generic greeting "Dear User".',
      'Urgency: 24-hour deadline to create panic.',
      'Suspicious URL with .xyz TLD.',
    ],
    recommendations: [
      'Apple communicates account issues at appleid.apple.com.',
      'Forward phishing emails to reportphishing@apple.com.',
    ],
    details: { urgencyScore: 3, genericGreeting: true, suspiciousLinkCount: 1 },
    timestamp: daysAgo(18),
  },
  {
    id: 'scan-018',
    type: 'website',
    input: 'https://www.amazon.com/dp/B0CSWLM3RH',
    riskScore: 2,
    threatLevel: 'safe',
    confidence: 99,
    findings: ['Official Amazon product page. No threats detected.'],
    recommendations: ['This website appears safe to browse and purchase from.'],
    details: { hasLoginForm: false, brandImpersonation: null, sslValid: true, domainAge: 10200 },
    timestamp: daysAgo(20),
  },
  {
    id: 'scan-019',
    type: 'sms',
    input: 'IRS Notice: You are eligible for a tax refund of $3,247.00. File your claim before it expires: https://irs-refund-claim.top/file',
    riskScore: 91,
    threatLevel: 'critical',
    confidence: 96,
    findings: [
      'IRS/tax scam: the IRS never sends refund notifications via SMS.',
      'Suspicious .top domain.',
      'Financial lure with specific dollar amount to increase credibility.',
    ],
    recommendations: [
      'Check your tax status only at irs.gov.',
      'Report IRS scams to phishing@irs.gov.',
    ],
    details: { scamCategory: 'Tax / Government Scam', hasUrl: true },
    timestamp: daysAgo(22),
  },
  {
    id: 'scan-020',
    type: 'url',
    input: 'https://linkedin.com/in/john-doe-123456',
    riskScore: 4,
    threatLevel: 'safe',
    confidence: 98,
    findings: ['Standard LinkedIn profile URL. No phishing indicators detected.'],
    recommendations: ['This URL appears safe.'],
    details: { domainAge: 8200, sslValid: true, reputationScore: 99 },
    timestamp: daysAgo(28),
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// 2. Mock Threat Feeds — 15 entries
// ═════════════════════════════════════════════════════════════════════════════

export const mockThreatFeeds: ThreatFeed[] = [
  {
    id: 'tf-m01',
    source: 'OpenPhish',
    type: 'Phishing URL',
    indicator: 'https://secure-paypa1.com/signin/verify',
    severity: 'critical',
    description: 'Active PayPal credential harvester with homograph domain.',
    reportedAt: hoursAgo(2),
    lastSeen: minutesAgo(15),
  },
  {
    id: 'tf-m02',
    source: 'PhishTank',
    type: 'Brand Impersonation',
    indicator: 'amaz0n-security-alert.com',
    severity: 'high',
    description: 'Amazon impersonation distributing fake order-confirmation emails.',
    reportedAt: hoursAgo(6),
    lastSeen: hoursAgo(1),
  },
  {
    id: 'tf-m03',
    source: 'VirusTotal',
    type: 'Malicious Attachment',
    indicator: 'SHA256:e3b0c44298fc1c149afb…',
    severity: 'critical',
    description: 'Emotet-delivering macro document. 48/72 AV detections.',
    reportedAt: daysAgo(1),
    lastSeen: hoursAgo(3),
  },
  {
    id: 'tf-m04',
    source: 'Internal',
    type: 'SMS Smishing',
    indicator: '+1-555-0142',
    severity: 'high',
    description: 'Bulk SMS campaign impersonating USPS with fake tracking links.',
    reportedAt: hoursAgo(12),
    lastSeen: hoursAgo(4),
  },
  {
    id: 'tf-m05',
    source: 'OpenPhish',
    type: 'Credential Harvesting',
    indicator: 'microsft-365-login.web.app/auth',
    severity: 'critical',
    description: 'Firebase-hosted M365 phishing page with valid SSL.',
    reportedAt: hoursAgo(3),
    lastSeen: minutesAgo(30),
  },
  {
    id: 'tf-m06',
    source: 'PhishTank',
    type: 'Phishing Email',
    indicator: 'noreply@secure-wellsfarg0.com',
    severity: 'high',
    description: 'Wells Fargo impersonation with URL shortener redirects.',
    reportedAt: daysAgo(1),
    lastSeen: hoursAgo(8),
  },
  {
    id: 'tf-m07',
    source: 'VirusTotal',
    type: 'Malicious Domain',
    indicator: 'g00gle-drive-share.top',
    severity: 'medium',
    description: 'Google Drive phishing kit hosted on newly registered domain.',
    reportedAt: daysAgo(2),
    lastSeen: hoursAgo(12),
  },
  {
    id: 'tf-m08',
    source: 'Internal',
    type: 'Spear Phishing',
    indicator: 'ceo-urgent-request@protonmail.com',
    severity: 'high',
    description: 'BEC campaign targeting C-suite with wire-transfer fraud.',
    reportedAt: hoursAgo(4),
    lastSeen: hoursAgo(2),
  },
  {
    id: 'tf-m09',
    source: 'OpenPhish',
    type: 'QR Phishing',
    indicator: 'bit.ly/3xR9fKm → chase-banking-verify.net',
    severity: 'medium',
    description: 'Quishing campaign via printed flyers targeting Chase customers.',
    reportedAt: daysAgo(5),
    lastSeen: daysAgo(1),
  },
  {
    id: 'tf-m10',
    source: 'PhishTank',
    type: 'OAuth Abuse',
    indicator: 'App ID: 847291035628',
    severity: 'critical',
    description: 'Malicious OAuth app requesting full Gmail read/write access.',
    reportedAt: hoursAgo(8),
    lastSeen: hoursAgo(2),
  },
  {
    id: 'tf-m11',
    source: 'VirusTotal',
    type: 'Phishing Kit',
    indicator: 'github-raw-content.pages.dev/kit-v3.zip',
    severity: 'high',
    description: 'Phishing kit with 12 brand templates, Telegram exfiltration.',
    reportedAt: daysAgo(3),
    lastSeen: hoursAgo(6),
  },
  {
    id: 'tf-m12',
    source: 'Internal',
    type: 'Vishing',
    indicator: '+1-800-555-0199',
    severity: 'medium',
    description: 'Voice phishing impersonating Apple Support for iCloud access.',
    reportedAt: daysAgo(7),
    lastSeen: daysAgo(2),
  },
  {
    id: 'tf-m13',
    source: 'OpenPhish',
    type: 'Watering Hole',
    indicator: 'compromised-news-portal.org/inject.js',
    severity: 'critical',
    description: 'Legitimate portal compromised with JS credential harvester.',
    reportedAt: hoursAgo(10),
    lastSeen: hoursAgo(5),
  },
  {
    id: 'tf-m14',
    source: 'PhishTank',
    type: 'Phishing URL',
    indicator: 'netflix-billing-update.click/renew',
    severity: 'medium',
    description: 'Netflix renewal phishing harvesting payment card details.',
    reportedAt: daysAgo(4),
    lastSeen: daysAgo(1),
  },
  {
    id: 'tf-m15',
    source: 'VirusTotal',
    type: 'Malware Distribution',
    indicator: 'invoice_2024_final.pdf.exe',
    severity: 'critical',
    description: 'Double-extension executable delivering AsyncRAT with keylogger.',
    reportedAt: hoursAgo(6),
    lastSeen: hoursAgo(1),
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// 3. Mock Threat Trends — 30 days of chart data
// ═════════════════════════════════════════════════════════════════════════════

export const mockThreatTrends: { date: string; threats: number; safe: number }[] =
  Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    const threats = Math.floor(Math.random() * 18) + 2;
    const safe = Math.floor(Math.random() * 40) + 20;
    return {
      date: d.toISOString().slice(0, 10),
      threats,
      safe,
    };
  });

// ═════════════════════════════════════════════════════════════════════════════
// 4. Mock Category Data — for pie / bar charts
// ═════════════════════════════════════════════════════════════════════════════

export const mockCategoryData: { name: string; value: number }[] = [
  { name: 'URL Phishing', value: 342 },
  { name: 'Email Phishing', value: 287 },
  { name: 'SMS Scam', value: 198 },
  { name: 'Website Fraud', value: 156 },
  { name: 'Brand Impersonation', value: 124 },
];

// ═════════════════════════════════════════════════════════════════════════════
// 5. Mock Weekly Activity — 7 days
// ═════════════════════════════════════════════════════════════════════════════

export const mockWeeklyActivity: { day: string; scans: number; threats: number }[] = [
  { day: 'Mon', scans: 45, threats: 8 },
  { day: 'Tue', scans: 62, threats: 12 },
  { day: 'Wed', scans: 38, threats: 5 },
  { day: 'Thu', scans: 71, threats: 15 },
  { day: 'Fri', scans: 56, threats: 9 },
  { day: 'Sat', scans: 23, threats: 3 },
  { day: 'Sun', scans: 18, threats: 2 },
];

// ═════════════════════════════════════════════════════════════════════════════
// 6. Mock Testimonials
// ═════════════════════════════════════════════════════════════════════════════

export const mockTestimonials: {
  name: string;
  role: string;
  company: string;
  quote: string;
  avatar: string;
}[] = [
  {
    name: 'Sarah Chen',
    role: 'Chief Information Security Officer',
    company: 'Meridian Financial Group',
    quote:
      'PhishGuard caught a sophisticated BEC attack that bypassed our legacy email gateway. The real-time threat intelligence feed is genuinely best-in-class — it detected a brand-new phishing domain within 4 minutes of registration.',
    avatar: 'SC',
  },
  {
    name: 'Marcus Thompson',
    role: 'VP of Engineering',
    company: 'CloudNova Technologies',
    quote:
      'We integrated PhishGuard\'s API into our internal Slack workflows. Our team now scans every suspicious link in seconds. Phishing click-through rates dropped 94% in the first quarter. The ROI speaks for itself.',
    avatar: 'MT',
  },
  {
    name: 'Dr. Priya Nair',
    role: 'Director of Cybersecurity',
    company: 'HealthBridge Medical Systems',
    quote:
      'In healthcare, a single phishing breach can compromise thousands of patient records. PhishGuard\'s email analyzer flagged a credential-harvesting campaign targeting our clinicians that our existing tools missed entirely.',
    avatar: 'PN',
  },
  {
    name: 'James Rodriguez',
    role: 'IT Security Manager',
    company: 'Apex Retail Holdings',
    quote:
      'The SMS scam detection alone justified the subscription. During Black Friday, PhishGuard identified and blocked over 200 smishing attempts targeting our customers. The dashboard gives our SOC team incredible visibility.',
    avatar: 'JR',
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// 7. Mock Pricing Plans
// ═════════════════════════════════════════════════════════════════════════════

export const mockPricingPlans: {
  name: string;
  price: number;
  period: string;
  description: string;
  features: string[];
  highlighted: boolean;
  cta: string;
}[] = [
  {
    name: 'Free',
    price: 0,
    period: 'forever',
    description: 'Essential protection for individuals',
    features: [
      '10 scans per day',
      'URL & email analysis',
      'Basic threat detection',
      'Community threat feed',
      'Browser extension',
      'Email support',
    ],
    highlighted: false,
    cta: 'Get Started Free',
  },
  {
    name: 'Pro',
    price: 29,
    period: 'month',
    description: 'Advanced protection for professionals',
    features: [
      'Unlimited scans',
      'All scan types (URL, email, SMS, website)',
      'Real-time threat intelligence',
      'API access (10,000 calls/mo)',
      'Detailed analysis reports',
      'Priority threat alerts',
      'Scan history & analytics',
      'Slack & Teams integration',
      'Priority email & chat support',
    ],
    highlighted: true,
    cta: 'Start Pro Trial',
  },
  {
    name: 'Enterprise',
    price: 99,
    period: 'month',
    description: 'Complete security for organizations',
    features: [
      'Everything in Pro',
      'Unlimited API access',
      'Custom threat rules & policies',
      'Team management & RBAC',
      'SIEM integration (Splunk, QRadar)',
      'SOC dashboard & war room',
      'Custom brand monitoring',
      'Dedicated threat analyst',
      'On-call incident response',
      '99.99% SLA',
      'SSO / SAML authentication',
    ],
    highlighted: false,
    cta: 'Contact Sales',
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// 8. Mock Recent Alerts
// ═════════════════════════════════════════════════════════════════════════════

export const mockRecentAlerts: {
  id: string;
  type: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
}[] = [
  {
    id: 'alert-001',
    type: 'Phishing Campaign',
    message: 'New PayPal credential-harvesting campaign detected across 47 domains. Homograph attack using "paypa1" variant.',
    severity: 'critical',
    timestamp: minutesAgo(12),
  },
  {
    id: 'alert-002',
    type: 'Brand Impersonation',
    message: 'Microsoft 365 phishing kit deployed on 8 new Firebase-hosted domains in the last hour.',
    severity: 'high',
    timestamp: minutesAgo(34),
  },
  {
    id: 'alert-003',
    type: 'Malware Distribution',
    message: 'AsyncRAT payload detected in email attachments using double-extension obfuscation (.pdf.exe). 23 samples collected.',
    severity: 'critical',
    timestamp: hoursAgo(1),
  },
  {
    id: 'alert-004',
    type: 'SMS Smishing',
    message: 'USPS delivery scam campaign surge: 340% increase in smishing messages targeting US users this week.',
    severity: 'high',
    timestamp: hoursAgo(3),
  },
  {
    id: 'alert-005',
    type: 'Threat Intelligence',
    message: 'New phishing-as-a-service platform identified on dark web marketplace. Offering pre-built kits for 15 major brands at $49/month.',
    severity: 'medium',
    timestamp: hoursAgo(6),
  },
];
