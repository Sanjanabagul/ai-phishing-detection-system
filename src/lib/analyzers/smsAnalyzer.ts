import type { ScanResult } from '@/store/scanStore';

// ─── Scam category patterns ─────────────────────────────────────────────────

const BANKING_PATTERNS = [
  'bank', 'account blocked', 'suspicious transaction', 'verify',
  'debit card', 'credit card', 'account locked', 'unauthorized transaction',
  'banking alert', 'atm',
];

const DELIVERY_PATTERNS = [
  'package', 'delivery', 'tracking', 'shipment', 'customs',
  'usps', 'fedex', 'ups', 'dhl', 'amazon delivery', 'parcel',
  'shipping fee', 'failed delivery',
];

const OTP_PATTERNS = [
  'otp', 'verification code', 'one-time', 'pin', 'code is',
  'security code', 'auth code', '2fa', 'two-factor',
];

const PRIZE_PATTERNS = [
  'congratulations', 'winner', 'prize', 'lottery', 'claim',
  'reward', 'gift card', 'you won', 'selected', 'lucky',
];

const SUSPENSION_PATTERNS = [
  'suspended', 'disabled', 'locked', 'unusual activity',
  'unauthorized', 'restricted', 'deactivated', 'terminated',
];

const TAX_PATTERNS = [
  'irs', 'tax refund', 'tax return', 'stimulus', 'government payment',
  'hmrc', 'tax rebate',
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

const threatLevelFromScore = (score: number): string => {
  if (score >= 80) return 'critical';
  if (score >= 60) return 'high';
  if (score >= 40) return 'medium';
  if (score >= 20) return 'low';
  return 'safe';
};

// ─── Category detection ──────────────────────────────────────────────────────

interface CategoryResult {
  category: string;
  matches: string[];
  weight: number;
  finding: string;
  recommendation: string;
}

const detectCategories = (text: string): CategoryResult[] => {
  const results: CategoryResult[] = [];

  const bankMatches = countMatches(text, BANKING_PATTERNS);
  if (bankMatches.length > 0) {
    results.push({
      category: 'Banking Scam',
      matches: bankMatches,
      weight: 18,
      finding: `Banking scam indicators detected: ${bankMatches.map((m) => `"${m}"`).join(', ')}. Fraudulent SMS messages impersonating financial institutions are used to steal account credentials and card details.`,
      recommendation: 'Your bank will never ask you to verify account details via text message. Contact your bank directly using the number on your card.',
    });
  }

  const deliveryMatches = countMatches(text, DELIVERY_PATTERNS);
  if (deliveryMatches.length > 0) {
    results.push({
      category: 'Delivery Scam',
      matches: deliveryMatches,
      weight: 15,
      finding: `Delivery scam indicators detected: ${deliveryMatches.map((m) => `"${m}"`).join(', ')}. Fake delivery notifications are one of the most common SMS scams, designed to harvest personal information through fake tracking pages.`,
      recommendation: 'Track packages only through the official carrier website or app. Never click links in delivery SMS messages.',
    });
  }

  const otpMatches = countMatches(text, OTP_PATTERNS);
  if (otpMatches.length > 0) {
    results.push({
      category: 'OTP / Code Interception',
      matches: otpMatches,
      weight: 20,
      finding: `OTP interception attempt detected: ${otpMatches.map((m) => `"${m}"`).join(', ')}. Attackers may be trying to intercept two-factor authentication codes or trick you into sharing verification codes.`,
      recommendation: 'Never share OTP or verification codes with anyone, even if they claim to be from your bank or a tech company.',
    });
  }

  const prizeMatches = countMatches(text, PRIZE_PATTERNS);
  if (prizeMatches.length > 0) {
    results.push({
      category: 'Prize / Lottery Scam',
      matches: prizeMatches,
      weight: 20,
      finding: `Prize/lottery scam detected: ${prizeMatches.map((m) => `"${m}"`).join(', ')}. "You've won!" messages are a classic social engineering tactic — there is no prize. The goal is to collect personal information or advance fees.`,
      recommendation: 'You cannot win a contest you never entered. Delete these messages immediately.',
    });
  }

  const suspensionMatches = countMatches(text, SUSPENSION_PATTERNS);
  if (suspensionMatches.length > 0) {
    results.push({
      category: 'Account Suspension Scam',
      matches: suspensionMatches,
      weight: 16,
      finding: `Account suspension scare tactics detected: ${suspensionMatches.map((m) => `"${m}"`).join(', ')}. These messages create panic about account access to pressure victims into clicking malicious links.`,
      recommendation: 'Log in to your account directly through the official website to check its actual status. Never use links from text messages.',
    });
  }

  const taxMatches = countMatches(text, TAX_PATTERNS);
  if (taxMatches.length > 0) {
    results.push({
      category: 'Tax / Government Scam',
      matches: taxMatches,
      weight: 18,
      finding: `Tax/government impersonation detected: ${taxMatches.map((m) => `"${m}"`).join(', ')}. Government agencies (IRS, HMRC) never communicate via SMS about refunds, debts, or legal action.`,
      recommendation: 'The IRS and other tax agencies do not initiate contact via text message. Report these to the relevant authorities.',
    });
  }

  return results;
};

// ─── Analyzer ────────────────────────────────────────────────────────────────

export async function analyzeSms(message: string): Promise<ScanResult> {
  await delay(randomBetween(800, 1500));

  const lower = message.toLowerCase();
  const findings: string[] = [];
  const recommendations: string[] = [];
  let score = 0;

  // ── Category-based detection ──────────────────────────────────────────────
  const categories = detectCategories(lower);
  const detectedCategories: string[] = [];

  for (const cat of categories) {
    score += cat.weight;
    findings.push(cat.finding);
    recommendations.push(cat.recommendation);
    detectedCategories.push(cat.category);
  }

  // ── 7. URL in SMS ─────────────────────────────────────────────────────────
  const urlRegex = /https?:\/\/[^\s]+/gi;
  const urls = message.match(urlRegex) || [];
  const hasUrl = urls.length > 0;

  // Also check for partial URL patterns (without http)
  const partialUrlRegex = /(?:www\.|bit\.ly|tinyurl|t\.co)[^\s]+/gi;
  const partialUrls = message.match(partialUrlRegex) || [];

  const totalUrlCount = urls.length + partialUrls.length;

  if (totalUrlCount > 0) {
    score += 18;
    findings.push(
      `${totalUrlCount} URL(s) detected in the SMS message. Links in text messages are a primary vector for mobile phishing (smishing). Clicking them can lead to credential theft or malware installation.`,
    );
    recommendations.push(
      'Never tap links in unexpected text messages. If the message claims to be from a company, open their official app or website directly.',
    );
  }

  // ── 8. Phone number requests ──────────────────────────────────────────────
  const phoneRequest = /(?:call|text|dial|ring|contact)\s*(?:us|me|back)?\s*(?:at|on)?\s*[\d\-+()]{7,}/i;
  const hasPhoneRequest = phoneRequest.test(message);
  if (hasPhoneRequest) {
    score += 10;
    findings.push(
      'Message requests you to call or text a phone number. Scammers operate premium-rate numbers or social-engineer additional information over the phone.',
    );
    recommendations.push(
      'Never call numbers provided in suspicious text messages. Look up the official number independently.',
    );
  }

  // ── 9. Short / urgent messages ────────────────────────────────────────────
  const wordCount = message.trim().split(/\s+/).length;
  const hasUrgency = /(?:immediately|urgent|asap|right now|now!|act fast|expire)/i.test(message);

  if (wordCount < 15 && hasUrgency) {
    score += 10;
    findings.push(
      `Very short and urgent message (${wordCount} words). Scam SMS messages are typically brief and use urgency to prevent careful consideration.`,
    );
    recommendations.push(
      'Short, alarming messages are designed to trigger impulsive reactions. Take a moment to think before acting.',
    );
  } else if (hasUrgency) {
    score += 6;
    findings.push(
      'Message uses urgent language designed to pressure the recipient into acting quickly without thinking.',
    );
  }

  // ── 10. Unknown sender indicators ─────────────────────────────────────────
  const unknownSenderPatterns = [
    'this is', 'we are', 'from:', 'sent by', 'automated message',
    'do not reply', 'auto-generated',
  ];
  const unknownSenderMatches = countMatches(lower, unknownSenderPatterns);
  if (unknownSenderMatches.length > 0) {
    score += 5;
    findings.push(
      'Message contains automated/system message indicators that suggest it was sent from a bulk-messaging platform commonly used in scam campaigns.',
    );
    recommendations.push(
      'Legitimate automated messages from companies you have accounts with will identify themselves clearly. Verify with the company directly.',
    );
  }

  // ── Build result ──────────────────────────────────────────────────────────
  const finalScore = clamp(Math.round(score), 0, 100);
  const confidence = clamp(
    Math.round(50 + findings.length * 5 + Math.random() * 12),
    0,
    99,
  );

  const primaryCategory =
    detectedCategories.length > 0
      ? detectedCategories[0]
      : finalScore >= 40
        ? 'Suspicious SMS'
        : 'No Threat Detected';

  if (findings.length === 0) {
    findings.push(
      'No significant smishing (SMS phishing) indicators were detected in this message.',
    );
    recommendations.push(
      'While no threats were found, always be cautious with messages from unknown senders.',
    );
  }

  return {
    id: generateId(),
    type: 'sms',
    input: message,
    riskScore: finalScore,
    threatLevel: threatLevelFromScore(finalScore),
    confidence,
    findings,
    recommendations,
    details: {
      scamCategory: primaryCategory,
      allCategories: detectedCategories,
      hasUrl,
      urlCount: totalUrlCount,
      extractedUrls: [...urls, ...partialUrls],
      hasPhoneRequest,
      messageLength: message.length,
      wordCount,
      hasUrgency,
    },
    timestamp: new Date(),
  };
}
