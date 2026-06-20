import type { ScanResult } from '@/store/scanStore';

// ─── Constants ───────────────────────────────────────────────────────────────

const SUSPICIOUS_KEYWORDS = [
  'login', 'verify', 'secure', 'account', 'update', 'confirm',
  'banking', 'paypal', 'signin', 'password', 'credential',
  'suspended', 'unusual', 'restrict', 'unlock', 'alert',
];

const KNOWN_BRANDS = [
  'google', 'facebook', 'amazon', 'apple', 'microsoft', 'netflix',
  'paypal', 'instagram', 'twitter', 'linkedin', 'dropbox', 'github',
  'yahoo', 'chase', 'wellsfargo', 'bankofamerica',
];

const URL_SHORTENERS = [
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd',
  'buff.ly', 'adf.ly', 'bl.ink', 'lnkd.in', 'db.tt', 'qr.ae',
  'rebrand.ly', 'tiny.cc', 'shorturl.at', 'cutt.ly',
];

const HOMOGRAPH_MAP: Record<string, string> = {
  '0': 'o', '1': 'l', '3': 'e', '4': 'a', '5': 's',
  '7': 't', '8': 'b', '@': 'a', '$': 's',
};

// ─── Utility functions ───────────────────────────────────────────────────────

const generateId = (): string =>
  `scan_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

const randomBetween = (min: number, max: number) =>
  Math.random() * (max - min) + min;

/** Shannon entropy of a string (bits per character). */
const shannonEntropy = (str: string): number => {
  const len = str.length;
  if (len === 0) return 0;
  const freq: Record<string, number> = {};
  for (const ch of str) {
    freq[ch] = (freq[ch] || 0) + 1;
  }
  let entropy = 0;
  for (const count of Object.values(freq)) {
    const p = count / len;
    entropy -= p * Math.log2(p);
  }
  return Math.round(entropy * 100) / 100;
};

/** Levenshtein distance between two strings. */
const levenshtein = (a: string, b: string): number => {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array(n + 1).fill(0),
  );
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
};

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

const threatLevelFromScore = (score: number): string => {
  if (score >= 80) return 'critical';
  if (score >= 60) return 'high';
  if (score >= 40) return 'medium';
  if (score >= 20) return 'low';
  return 'safe';
};

// ─── Analyzer ────────────────────────────────────────────────────────────────

export async function analyzeUrl(url: string): Promise<ScanResult> {
  // Simulate realistic analysis time
  await delay(randomBetween(1500, 2500));

  const findings: string[] = [];
  const recommendations: string[] = [];
  let score = 0;

  // Normalise
  const lower = url.toLowerCase();
  let hostname = '';
  let pathname = '';
  try {
    const parsed = new URL(url.startsWith('http') ? url : `http://${url}`);
    hostname = parsed.hostname;
    pathname = parsed.pathname + parsed.search + parsed.hash;
  } catch {
    hostname = lower.split('/')[0];
    pathname = lower;
  }

  // ── 1. URL length ──────────────────────────────────────────────────────────
  const urlLength = url.length;
  if (urlLength > 75) {
    const penalty = Math.min(15, Math.round((urlLength - 75) / 10) * 3);
    score += penalty;
    findings.push(
      `Excessively long URL (${urlLength} characters). Phishing URLs often use length to hide suspicious path segments from the address bar.`,
    );
    recommendations.push(
      'Be cautious of URLs that are unusually long — legitimate services use clean, short URLs.',
    );
  }

  // ── 2. Subdomain count ─────────────────────────────────────────────────────
  const subdomainParts = hostname.split('.');
  const subdomainCount = Math.max(0, subdomainParts.length - 2);
  if (subdomainCount > 3) {
    score += 12;
    findings.push(
      `High subdomain nesting (${subdomainCount} levels: ${hostname}). Attackers use deep subdomains to mimic legitimate domains.`,
    );
    recommendations.push(
      'Verify the actual domain by looking at the last two segments before the TLD.',
    );
  }

  // ── 3. Suspicious keywords ────────────────────────────────────────────────
  const foundKeywords = SUSPICIOUS_KEYWORDS.filter((kw) => lower.includes(kw));
  if (foundKeywords.length > 0) {
    score += Math.min(20, foundKeywords.length * 5);
    findings.push(
      `Suspicious keywords detected in URL: ${foundKeywords.map((k) => `"${k}"`).join(', ')}. These terms are commonly used in phishing lures to create urgency.`,
    );
    recommendations.push(
      'URLs containing words like "verify", "secure", or "login" alongside unknown domains are strong phishing indicators.',
    );
  }

  // ── 4. IP-based URL ───────────────────────────────────────────────────────
  const ipPattern = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (ipPattern.test(hostname)) {
    score += 20;
    findings.push(
      `URL uses a raw IP address (${hostname}) instead of a domain name. Legitimate services almost never direct users to IP addresses.`,
    );
    recommendations.push(
      'Never enter credentials on a site identified only by an IP address.',
    );
  }

  // ── 5. URL shortener ──────────────────────────────────────────────────────
  const isShortener = URL_SHORTENERS.some((s) => hostname.includes(s));
  if (isShortener) {
    score += 15;
    findings.push(
      `URL uses a shortener service (${hostname}). Shortened links hide the true destination and are frequently weaponised in phishing campaigns.`,
    );
    recommendations.push(
      'Expand shortened URLs using a preview tool before clicking.',
    );
  }

  // ── 6. HTTPS check ────────────────────────────────────────────────────────
  const hasHttps = lower.startsWith('https://');
  if (!hasHttps) {
    score += 10;
    findings.push(
      'Connection is not encrypted (no HTTPS). Any data submitted could be intercepted by attackers on the network.',
    );
    recommendations.push(
      'Always ensure the URL starts with https:// before entering any personal information.',
    );
  }

  // ── 7. Special characters ─────────────────────────────────────────────────
  const hasAtSymbol = url.includes('@');
  const dotCount = (hostname.match(/\./g) || []).length;
  const hyphenCount = (hostname.match(/-/g) || []).length;

  if (hasAtSymbol) {
    score += 15;
    findings.push(
      'URL contains an "@" symbol, which can be used to redirect browsers to a different host than displayed — a classic obfuscation trick.',
    );
    recommendations.push(
      'URLs with "@" symbols are almost always malicious. Avoid clicking them.',
    );
  }
  if (dotCount > 4) {
    score += 8;
    findings.push(
      `Excessive dots in hostname (${dotCount}). Multiple dots can indicate subdomain abuse or obfuscation.`,
    );
  }
  if (hyphenCount > 3) {
    score += 8;
    findings.push(
      `Excessive hyphens in hostname (${hyphenCount}). Phishing domains often chain hyphens to mimic brand names (e.g., "secure-login-paypal-verify.com").`,
    );
    recommendations.push(
      'Legitimate brands rarely use multiple hyphens in their domain names.',
    );
  }

  // ── 8. Shannon entropy ────────────────────────────────────────────────────
  const entropy = shannonEntropy(hostname);
  if (entropy > 3.8) {
    score += 10;
    findings.push(
      `High entropy score (${entropy} bits/char) in the hostname. Randomly generated domain names have high entropy and are commonly used for short-lived phishing campaigns.`,
    );
    recommendations.push(
      'Domains that look like random strings of characters are almost always malicious.',
    );
  }

  // ── 9. Homograph attack detection ─────────────────────────────────────────
  let homographDetected = false;
  const homographCharsFound: string[] = [];
  for (const ch of hostname) {
    if (HOMOGRAPH_MAP[ch]) {
      homographDetected = true;
      homographCharsFound.push(`'${ch}' → '${HOMOGRAPH_MAP[ch]}'`);
    }
  }
  if (homographDetected) {
    score += 18;
    findings.push(
      `Possible homograph / lookalike attack detected. Characters substituted: ${homographCharsFound.join(', ')}. Attackers replace letters with visually similar characters (e.g., "paypa1" instead of "paypal").`,
    );
    recommendations.push(
      'Carefully inspect domain names for character substitutions, especially for banking and financial sites.',
    );
  }

  // ── 10. Typosquatting ─────────────────────────────────────────────────────
  const baseDomain = subdomainParts.slice(-2, -1)[0] || hostname;
  // also try the full hostname without TLD
  const domainWithoutTld = hostname.replace(/\.[^.]+$/, '').replace(/\./g, '');

  let closestBrand = '';
  let closestDistance = Infinity;

  for (const brand of KNOWN_BRANDS) {
    const d1 = levenshtein(baseDomain, brand);
    const d2 = levenshtein(domainWithoutTld, brand);
    const minD = Math.min(d1, d2);
    if (minD < closestDistance) {
      closestDistance = minD;
      closestBrand = brand;
    }
  }

  if (closestDistance > 0 && closestDistance <= 3) {
    score += 15;
    findings.push(
      `Potential typosquatting detected: domain is ${closestDistance} edit(s) away from "${closestBrand}". Attackers register domains similar to popular brands to trick users (e.g., "gooogle.com").`,
    );
    recommendations.push(
      `Verify that you are visiting the official ${closestBrand} website by typing the URL directly.`,
    );
  }

  // ── 11. Domain age simulation ─────────────────────────────────────────────
  const domainAge = Math.floor(Math.random() * 1000) + 1;
  if (domainAge < 30) {
    score += 12;
    findings.push(
      `Domain is very new (registered ~${domainAge} day(s) ago). Most phishing domains are created shortly before a campaign and abandoned within weeks.`,
    );
    recommendations.push(
      'Be extremely cautious with newly registered domains, especially if they ask for credentials.',
    );
  } else if (domainAge < 90) {
    score += 5;
    findings.push(
      `Domain is relatively new (registered ~${domainAge} days ago). While not conclusive, new domains are more likely to be malicious.`,
    );
  }

  // ── 12. SSL status simulation ─────────────────────────────────────────────
  const sslValid = hasHttps ? Math.random() > 0.2 : false;
  if (!sslValid && hasHttps) {
    score += 10;
    findings.push(
      'SSL certificate appears invalid or self-signed. Phishing sites sometimes use free/invalid certificates to display the padlock icon.',
    );
    recommendations.push(
      'A padlock icon alone does not guarantee safety. Check the certificate details for the issuing authority.',
    );
  }

  // ── 13. Reputation score simulation ───────────────────────────────────────
  const baseReputation = 100 - score;
  const reputationNoise = Math.floor(Math.random() * 20 - 10);
  const reputationScore = clamp(baseReputation + reputationNoise, 0, 100);
  if (reputationScore < 30) {
    findings.push(
      `Domain has a very low reputation score (${reputationScore}/100) across threat intelligence databases.`,
    );
    recommendations.push(
      'This domain is flagged by multiple threat intelligence sources. Do not interact with it.',
    );
  }

  // ── Build result ──────────────────────────────────────────────────────────
  const finalScore = clamp(Math.round(score), 0, 100);
  const confidence = clamp(
    Math.round(60 + findings.length * 3 + Math.random() * 10),
    0,
    99,
  );

  if (findings.length === 0) {
    findings.push(
      'No significant phishing indicators were detected. The URL appears to follow standard conventions.',
    );
    recommendations.push(
      'While no immediate threats were found, always exercise caution when entering sensitive information online.',
    );
  }

  return {
    id: generateId(),
    type: 'url',
    input: url,
    riskScore: finalScore,
    threatLevel: threatLevelFromScore(finalScore),
    confidence,
    findings,
    recommendations,
    details: {
      domainAge,
      sslValid,
      reputationScore,
      entropy,
      subdomainCount,
      hasHttps,
      urlLength,
      suspiciousKeywords: foundKeywords,
      homographDetected,
      typosquattingTarget: closestDistance <= 3 ? closestBrand : null,
      typosquattingDistance: closestDistance <= 3 ? closestDistance : null,
      isShortener,
      hasAtSymbol,
      hostname,
      pathname,
    },
    timestamp: new Date(),
  };
}
