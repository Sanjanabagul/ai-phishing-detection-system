import type { ScanResult } from '@/store/scanStore';

// ─── Constants ───────────────────────────────────────────────────────────────

const KNOWN_BRANDS = [
  'google', 'facebook', 'amazon', 'apple', 'microsoft', 'netflix',
  'paypal', 'instagram', 'twitter', 'linkedin', 'dropbox', 'github',
  'yahoo', 'chase', 'wellsfargo', 'bankofamerica', 'citibank',
  'adobe', 'spotify', 'zoom', 'slack', 'salesforce',
];

const SUSPICIOUS_TLDS = [
  '.xyz', '.top', '.club', '.click', '.link', '.info', '.online',
  '.site', '.website', '.space', '.fun', '.icu', '.buzz', '.tk',
  '.ml', '.ga', '.cf', '.gq',
];

const SUSPICIOUS_KEYWORDS = [
  'login', 'signin', 'verify', 'secure', 'account', 'update',
  'confirm', 'banking', 'password', 'credential', 'auth',
];

const HOMOGRAPH_MAP: Record<string, string> = {
  '0': 'o', '1': 'l', '3': 'e', '4': 'a', '5': 's',
  '7': 't', '8': 'b', '@': 'a', '$': 's',
};

// ─── Utilities ───────────────────────────────────────────────────────────────

const generateId = (): string =>
  `scan_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

const randomBetween = (min: number, max: number) =>
  Math.random() * (max - min) + min;

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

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

const shannonEntropy = (str: string): number => {
  const len = str.length;
  if (len === 0) return 0;
  const freq: Record<string, number> = {};
  for (const ch of str) freq[ch] = (freq[ch] || 0) + 1;
  let entropy = 0;
  for (const count of Object.values(freq)) {
    const p = count / len;
    entropy -= p * Math.log2(p);
  }
  return Math.round(entropy * 100) / 100;
};

const threatLevelFromScore = (score: number): string => {
  if (score >= 80) return 'critical';
  if (score >= 60) return 'high';
  if (score >= 40) return 'medium';
  if (score >= 20) return 'low';
  return 'safe';
};

// ─── Analyzer ────────────────────────────────────────────────────────────────

export async function analyzeWebsite(url: string): Promise<ScanResult> {
  // Website analysis takes longer
  await delay(randomBetween(2000, 3000));

  const findings: string[] = [];
  const recommendations: string[] = [];
  let score = 0;

  // Parse URL
  let hostname = '';
  let pathname = '';
  try {
    const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
    hostname = parsed.hostname;
    pathname = parsed.pathname;
  } catch {
    hostname = url.split('/')[0];
    pathname = '/';
  }

  const lower = url.toLowerCase();
  const hostLower = hostname.toLowerCase();

  // ── 1. Domain analysis ────────────────────────────────────────────────────
  const subdomainParts = hostLower.split('.');
  const subdomainCount = Math.max(0, subdomainParts.length - 2);
  const tld = '.' + subdomainParts[subdomainParts.length - 1];
  const isSuspiciousTld = SUSPICIOUS_TLDS.includes(tld);
  const entropy = shannonEntropy(hostLower);

  if (subdomainCount > 3) {
    score += 10;
    findings.push(
      `Excessive subdomain nesting detected (${subdomainCount} levels). Complex subdomain structures are used to obfuscate the actual domain owner.`,
    );
  }

  if (isSuspiciousTld) {
    score += 10;
    findings.push(
      `Website uses a suspicious top-level domain (${tld}). Cheap and freely available TLDs are disproportionately used for phishing sites.`,
    );
    recommendations.push(
      'Exercise extra caution with websites using uncommon TLDs like .xyz, .top, or .click.',
    );
  }

  if (entropy > 3.8) {
    score += 8;
    findings.push(
      `Domain has high entropy (${entropy} bits/char), suggesting a randomly generated name typical of disposable phishing domains.`,
    );
  }

  // IP-based check
  const ipPattern = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (ipPattern.test(hostname)) {
    score += 15;
    findings.push(
      'Website is hosted on a raw IP address instead of a domain name. Legitimate services always use registered domain names.',
    );
    recommendations.push(
      'Never enter any information on a website accessed via IP address.',
    );
  }

  // Suspicious keywords in URL
  const foundKeywords = SUSPICIOUS_KEYWORDS.filter((kw) => lower.includes(kw));
  if (foundKeywords.length >= 2) {
    score += Math.min(12, foundKeywords.length * 3);
    findings.push(
      `Multiple suspicious keywords in URL: ${foundKeywords.map((k) => `"${k}"`).join(', ')}. Phishing URLs stack security-related terms to appear trustworthy.`,
    );
  }

  // Homograph check
  let homographDetected = false;
  for (const ch of hostLower) {
    if (HOMOGRAPH_MAP[ch]) {
      homographDetected = true;
      break;
    }
  }
  if (homographDetected) {
    score += 15;
    findings.push(
      'Homograph attack detected — the domain uses lookalike characters to impersonate a legitimate website.',
    );
    recommendations.push(
      'Compare the domain character by character with the official website URL.',
    );
  }

  // ── 2. Form detection simulation ──────────────────────────────────────────
  const hasLoginForm = Math.random() < (
    foundKeywords.some((k) => ['login', 'signin', 'password', 'auth'].includes(k))
      ? 0.85
      : 0.25
  );

  if (hasLoginForm) {
    score += 12;
    findings.push(
      'Login form detected on the page. The page contains input fields designed to capture credentials (username/email and password).',
    );
    recommendations.push(
      'Before entering credentials, verify the domain matches the official website exactly. Check for HTTPS and valid certificate.',
    );
  }

  // ── 3. Brand impersonation ────────────────────────────────────────────────
  let brandImpersonation: string | null = null;
  const domainBase = subdomainParts.slice(-2, -1)[0] || hostLower;
  const domainWithoutTld = hostLower.replace(/\.[^.]+$/, '').replace(/\./g, '');

  for (const brand of KNOWN_BRANDS) {
    const d1 = levenshtein(domainBase, brand);
    const d2 = levenshtein(domainWithoutTld, brand);
    const minD = Math.min(d1, d2);

    // Check if domain contains the brand but isn't an exact match
    const containsBrand = hostLower.includes(brand) && !hostLower.endsWith(`${brand}.com`) && !hostLower.endsWith(`${brand}.org`);

    if ((minD > 0 && minD <= 2) || containsBrand) {
      brandImpersonation = brand;
      score += 18;
      findings.push(
        `Strong brand impersonation signal: website appears to mimic "${brand}". The domain "${hostLower}" is designed to look like the official ${brand} website but is not.`,
      );
      recommendations.push(
        `Navigate to ${brand}'s official website directly by typing the URL. Do not trust this domain.`,
      );
      break;
    }
  }

  // ── 4. SSL validation simulation ──────────────────────────────────────────
  const hasHttps = lower.startsWith('https://');
  const sslValid = hasHttps ? Math.random() > 0.15 : false;

  if (!hasHttps) {
    score += 12;
    findings.push(
      'Website does not use HTTPS encryption. Any data transmitted (including passwords) can be intercepted by third parties.',
    );
    recommendations.push(
      'Never enter sensitive information on websites without HTTPS. Look for the padlock icon in your browser.',
    );
  } else if (!sslValid) {
    score += 10;
    findings.push(
      'SSL certificate is invalid, expired, or self-signed. While the connection is encrypted, the identity of the website operator cannot be verified.',
    );
    recommendations.push(
      'Do not proceed past browser certificate warnings. They indicate the site may not be who it claims.',
    );
  }

  // ── 5. Redirect chain simulation ──────────────────────────────────────────
  const redirectCount = Math.floor(Math.random() * (score > 30 ? 5 : 2));
  if (redirectCount > 2) {
    score += 10;
    findings.push(
      `Website uses a chain of ${redirectCount} redirects before reaching the final page. Excessive redirects are used to evade security scanners and hide the true destination.`,
    );
    recommendations.push(
      'Websites that redirect multiple times before showing content are attempting to evade detection.',
    );
  }

  // ── 6. JavaScript obfuscation indicators ──────────────────────────────────
  const jsObfuscation = Math.random() < (score > 40 ? 0.65 : 0.1);
  if (jsObfuscation) {
    score += 10;
    findings.push(
      'Obfuscated JavaScript detected on the page. Code obfuscation is commonly used to hide malicious functionality such as keyloggers, credential stealers, or cryptocurrency miners.',
    );
    recommendations.push(
      'Pages with obfuscated JavaScript may be running hidden malicious code. Consider leaving immediately.',
    );
  }

  // ── 7. Hidden elements detection ──────────────────────────────────────────
  const hiddenElements = Math.random() < (score > 35 ? 0.5 : 0.08);
  if (hiddenElements) {
    score += 8;
    findings.push(
      'Hidden page elements detected (off-screen forms, invisible iframes, or display:none inputs). These can be used to silently harvest data or load additional malicious content.',
    );
  }

  // ── 8. External resource loading ──────────────────────────────────────────
  const externalScriptCount = Math.floor(Math.random() * (score > 30 ? 12 : 4));
  const externalScripts = externalScriptCount > 6;
  if (externalScripts) {
    score += 6;
    findings.push(
      `Website loads ${externalScriptCount} external scripts from third-party domains. Excessive external dependencies increase the attack surface and may indicate compromised supply chains.`,
    );
  }

  // ── 9. Cookie tracking ────────────────────────────────────────────────────
  const cookieCount = Math.floor(Math.random() * 15);
  if (cookieCount > 8) {
    findings.push(
      `Website sets ${cookieCount} cookies including potential tracking cookies. While not directly malicious, excessive cookie usage on an unfamiliar site is a privacy concern.`,
    );
  }

  // ── 10. Age and reputation ────────────────────────────────────────────────
  const domainAge = Math.floor(Math.random() * 1000) + 1;
  const baseReputation = 100 - score;
  const reputationNoise = Math.floor(Math.random() * 20 - 10);
  const reputation = clamp(baseReputation + reputationNoise, 0, 100);

  if (domainAge < 30) {
    score += 12;
    findings.push(
      `Domain was registered very recently (~${domainAge} days ago). New domains are frequently used for short-lived phishing campaigns.`,
    );
    recommendations.push(
      'Be extremely wary of newly created websites, especially those requesting personal information.',
    );
  } else if (domainAge < 90) {
    score += 5;
    findings.push(
      `Domain is relatively new (~${domainAge} days old), which is a minor risk factor.`,
    );
  }

  if (reputation < 25) {
    findings.push(
      `Website has a very low reputation score (${reputation}/100) across threat intelligence databases, indicating prior malicious activity or association with known threat actors.`,
    );
    recommendations.push(
      'This website has been flagged by threat intelligence services. Do not interact with it.',
    );
  }

  // ── Build result ──────────────────────────────────────────────────────────
  const finalScore = clamp(Math.round(score), 0, 100);
  const confidence = clamp(
    Math.round(60 + findings.length * 3 + Math.random() * 8),
    0,
    99,
  );

  if (findings.length === 0) {
    findings.push(
      'No significant threats were detected during the website analysis. The site appears to follow standard web practices.',
    );
    recommendations.push(
      'While no threats were found, always verify you are on the correct domain before entering sensitive information.',
    );
  }

  return {
    id: generateId(),
    type: 'website',
    input: url,
    riskScore: finalScore,
    threatLevel: threatLevelFromScore(finalScore),
    confidence,
    findings,
    recommendations,
    details: {
      hasLoginForm,
      brandImpersonation,
      sslValid,
      redirectCount,
      jsObfuscation,
      hiddenElements,
      externalScripts: externalScriptCount,
      domainAge,
      reputation,
      hasHttps,
      subdomainCount,
      entropy,
      isSuspiciousTld,
      hostname,
      pathname,
      cookieCount,
    },
    timestamp: new Date(),
  };
}
