import type { ScanResult } from '@/store/scanStore';

// ─── Detection patterns ─────────────────────────────────────────────────────

const URGENCY_PATTERNS = [
  'immediately', 'urgent', 'act now', 'expires', 'limited time',
  'hurry', 'deadline', 'last chance', 'final notice', 'suspended',
  'compromised', 'unauthorized',
];

const CREDENTIAL_PATTERNS = [
  'password', 'login', 'credentials', 'verify your', 'confirm your identity',
  'update your account', 'social security', 'ssn',
];

const FINANCIAL_PATTERNS = [
  'bank account', 'credit card', 'wire transfer', 'bitcoin', 'payment',
  'invoice', 'refund', 'prize', 'lottery', 'inheritance',
];

const THREAT_PATTERNS = [
  'account will be closed', 'legal action', 'police', 'arrest',
  'court order', 'law enforcement', 'criminal charges',
];

const GENERIC_GREETINGS = [
  'dear customer', 'dear user', 'dear sir', 'valued customer',
  'dear madam', 'dear account holder', 'dear member',
];

const SPOOFING_DOMAINS = [
  'noreply@', 'no-reply@', 'support@', 'security@', 'admin@',
  'helpdesk@', 'service@',
];

const GRAMMAR_INDICATORS = [
  'kindly', 'do the needful', 'revert back', 'please to',
  'we has', 'you was', 'informations', 'datas', 'would you be so kind',
  'humbly request', 'avail yourself',
];

const ATTACHMENT_KEYWORDS = [
  'attachment', 'attached', 'enclosed', '.pdf', '.doc', '.docx',
  '.xls', '.xlsx', '.zip', '.rar', '.exe',
];

// ─── Utilities ───────────────────────────────────────────────────────────────

const generateId = (): string =>
  `scan_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

const randomBetween = (min: number, max: number) =>
  Math.random() * (max - min) + min;

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

const countMatches = (text: string, patterns: string[]): string[] =>
  patterns.filter((p) => text.includes(p));

const extractUrls = (text: string): string[] => {
  const urlRegex = /https?:\/\/[^\s<>"{}|\\^`\[\]]+/gi;
  return text.match(urlRegex) || [];
};

const threatLevelFromScore = (score: number): string => {
  if (score >= 80) return 'critical';
  if (score >= 60) return 'high';
  if (score >= 40) return 'medium';
  if (score >= 20) return 'low';
  return 'safe';
};

// ─── Analyzer ────────────────────────────────────────────────────────────────

export async function analyzeEmail(emailContent: string): Promise<ScanResult> {
  await delay(randomBetween(1000, 2000));

  const lower = emailContent.toLowerCase();
  const findings: string[] = [];
  const recommendations: string[] = [];
  let score = 0;

  // ── 1. Urgency language ───────────────────────────────────────────────────
  const urgencyMatches = countMatches(lower, URGENCY_PATTERNS);
  const urgencyScore = urgencyMatches.length;
  if (urgencyMatches.length > 0) {
    const penalty = Math.min(20, urgencyMatches.length * 5);
    score += penalty;
    findings.push(
      `High-urgency language detected (${urgencyMatches.length} indicator${urgencyMatches.length > 1 ? 's' : ''}): ${urgencyMatches.map((m) => `"${m}"`).join(', ')}. Phishing emails exploit urgency to bypass rational decision-making.`,
    );
    recommendations.push(
      'Legitimate organizations rarely demand immediate action via email. Take time to verify before responding.',
    );
  }

  // ── 2. Credential requests ────────────────────────────────────────────────
  const credentialMatches = countMatches(lower, CREDENTIAL_PATTERNS);
  if (credentialMatches.length > 0) {
    score += Math.min(25, credentialMatches.length * 7);
    findings.push(
      `Credential-harvesting language detected (${credentialMatches.length} pattern${credentialMatches.length > 1 ? 's' : ''}): ${credentialMatches.map((m) => `"${m}"`).join(', ')}. This email is attempting to collect sensitive login or identity information.`,
    );
    recommendations.push(
      'No legitimate service will ask for your password or SSN via email. Never share credentials through email.',
    );
  }

  // ── 3. Financial requests ─────────────────────────────────────────────────
  const financialMatches = countMatches(lower, FINANCIAL_PATTERNS);
  if (financialMatches.length > 0) {
    score += Math.min(20, financialMatches.length * 6);
    findings.push(
      `Financial solicitation detected (${financialMatches.length} indicator${financialMatches.length > 1 ? 's' : ''}): ${financialMatches.map((m) => `"${m}"`).join(', ')}. The email references monetary transactions which is a hallmark of financial phishing.`,
    );
    recommendations.push(
      'Verify financial requests by contacting the organization directly through official channels — never through links in the email.',
    );
  }

  // ── 4. Suspicious links ───────────────────────────────────────────────────
  const urls = extractUrls(emailContent);
  const suspiciousLinkCount = urls.length;
  if (urls.length > 0) {
    score += Math.min(15, urls.length * 4);
    findings.push(
      `${urls.length} URL(s) found in the email body. Embedded links can redirect to credential-harvesting or malware distribution pages.`,
    );
    if (urls.length > 3) {
      findings.push(
        'Unusually high number of links for a transactional email — typical of mass-phishing templates.',
      );
    }
    recommendations.push(
      'Hover over links to preview the destination before clicking. Look for domain mismatches.',
    );
  }

  // ── 5. Sender spoofing indicators ─────────────────────────────────────────
  const spoofingDetected = SPOOFING_DOMAINS.some((s) => lower.includes(s));
  if (spoofingDetected) {
    score += 8;
    findings.push(
      'Email appears to originate from a no-reply or generic service address. While common for legitimate notifications, this pattern is also used to prevent recipients from replying to phishing emails.',
    );
    recommendations.push(
      'Check the full email headers to verify the actual sending domain matches the claimed organization.',
    );
  }

  // ── 6. Grammar / spelling patterns ────────────────────────────────────────
  const grammarMatches = countMatches(lower, GRAMMAR_INDICATORS);
  if (grammarMatches.length > 0) {
    score += Math.min(12, grammarMatches.length * 4);
    findings.push(
      `Unusual grammar patterns detected: ${grammarMatches.map((m) => `"${m}"`).join(', ')}. Phishing emails from non-native speakers often contain distinctive phrasing.`,
    );
    recommendations.push(
      'Professional organizations use carefully edited communications. Unusual grammar is a strong phishing indicator.',
    );
  }

  // ── 7. Threat language ────────────────────────────────────────────────────
  const threatMatches = countMatches(lower, THREAT_PATTERNS);
  const hasThreatLanguage = threatMatches.length > 0;
  if (hasThreatLanguage) {
    score += Math.min(18, threatMatches.length * 6);
    findings.push(
      `Threatening language detected: ${threatMatches.map((m) => `"${m}"`).join(', ')}. Scammers use fear of legal consequences or account closure to pressure victims.`,
    );
    recommendations.push(
      'Legitimate organizations do not threaten arrest or legal action via email. This is almost certainly a scam.',
    );
  }

  // ── 8. Generic greetings ──────────────────────────────────────────────────
  const genericGreeting = GENERIC_GREETINGS.some((g) => lower.includes(g));
  if (genericGreeting) {
    score += 8;
    findings.push(
      'Uses a generic greeting instead of your name. Legitimate companies typically personalize their emails with your real name.',
    );
    recommendations.push(
      'Emails from services you have accounts with should address you by your registered name.',
    );
  }

  // ── 9. Mismatched sender / content ────────────────────────────────────────
  const brandMentions = ['bank', 'paypal', 'amazon', 'apple', 'microsoft', 'google', 'netflix'];
  const mentionedBrands = brandMentions.filter((b) => lower.includes(b));
  if (mentionedBrands.length > 0 && urls.length > 0) {
    const mismatch = urls.some((u) => {
      const urlLower = u.toLowerCase();
      return !mentionedBrands.some((b) => urlLower.includes(b));
    });
    if (mismatch) {
      score += 15;
      findings.push(
        `Content-link mismatch: email mentions ${mentionedBrands.map((b) => `"${b}"`).join(', ')} but links point to unrelated domains. This is a strong indicator of brand impersonation phishing.`,
      );
      recommendations.push(
        'When an email claims to be from a known brand, verify that all links point to the official domain.',
      );
    }
  }

  // ── 10. Attachment mentions ───────────────────────────────────────────────
  const attachmentMatches = countMatches(lower, ATTACHMENT_KEYWORDS);
  if (attachmentMatches.length > 0) {
    score += Math.min(10, attachmentMatches.length * 3);
    findings.push(
      `References to attachments or file types detected: ${attachmentMatches.map((m) => `"${m}"`).join(', ')}. Malicious attachments are a primary vector for malware delivery.`,
    );
    recommendations.push(
      'Never open unexpected attachments, especially .exe, .zip, or macro-enabled documents (.docm, .xlsm).',
    );
  }

  // ── Build result ──────────────────────────────────────────────────────────
  const finalScore = clamp(Math.round(score), 0, 100);
  const confidence = clamp(
    Math.round(55 + findings.length * 4 + Math.random() * 10),
    0,
    99,
  );

  if (findings.length === 0) {
    findings.push(
      'No significant phishing indicators were detected in this email content.',
    );
    recommendations.push(
      'While no threats were found, always be cautious with unsolicited emails and verify the sender before taking action.',
    );
  }

  return {
    id: generateId(),
    type: 'email',
    input: emailContent.length > 200
      ? emailContent.slice(0, 200) + '…'
      : emailContent,
    riskScore: finalScore,
    threatLevel: threatLevelFromScore(finalScore),
    confidence,
    findings,
    recommendations,
    details: {
      urgencyScore,
      credentialRequestCount: credentialMatches.length,
      financialRequestCount: financialMatches.length,
      suspiciousLinkCount,
      genericGreeting,
      threatLanguage: hasThreatLanguage,
      grammarIssues: grammarMatches.length,
      attachmentReferences: attachmentMatches.length,
      extractedUrls: urls,
      mentionedBrands,
    },
    timestamp: new Date(),
  };
}
