"""
PhishGuard — Core Analysis Engine
Performs keyword flagging, URL extraction, domain spoofing detection,
mock API checks, and threat scoring.
"""

import re
import json
from urllib.parse import urlparse

# ---------------------------------------------------------------------------
# 1. PHISHING KEYWORD DATABASE
#    Each entry: (keyword/phrase, category, weight)
#    Weight determines how much this keyword contributes to the threat score.
# ---------------------------------------------------------------------------

PHISHING_KEYWORDS = [
    # Account & Identity Threats
    ("account suspended", "Account Threat", 8),
    ("account has been compromised", "Account Threat", 9),
    ("account will be closed", "Account Threat", 8),
    ("account has been locked", "Account Threat", 8),
    ("unauthorized access", "Account Threat", 7),
    ("unusual activity", "Account Threat", 7),
    ("suspicious activity", "Account Threat", 7),
    ("security alert", "Account Threat", 6),
    ("security breach", "Account Threat", 8),

    # Urgency & Pressure Triggers
    ("urgent", "Urgency", 5),
    ("immediate action required", "Urgency", 8),
    ("act now", "Urgency", 7),
    ("act immediately", "Urgency", 8),
    ("expires today", "Urgency", 6),
    ("limited time", "Urgency", 5),
    ("within 24 hours", "Urgency", 7),
    ("within 48 hours", "Urgency", 6),
    ("failure to respond", "Urgency", 7),
    ("do not ignore", "Urgency", 6),
    ("last warning", "Urgency", 7),
    ("final notice", "Urgency", 7),

    # Credential Harvesting
    ("verify your identity", "Credential Harvesting", 8),
    ("confirm your password", "Credential Harvesting", 9),
    ("update your payment", "Credential Harvesting", 8),
    ("verify your account", "Credential Harvesting", 8),
    ("confirm your account", "Credential Harvesting", 7),
    ("enter your credentials", "Credential Harvesting", 9),
    ("reset your password", "Credential Harvesting", 5),
    ("login credentials", "Credential Harvesting", 6),
    ("social security number", "Credential Harvesting", 10),
    ("credit card number", "Credential Harvesting", 9),
    ("bank account details", "Credential Harvesting", 9),

    # Too-Good-To-Be-True / Lures
    ("won a prize", "Lure / Scam", 8),
    ("congratulations", "Lure / Scam", 4),
    ("lottery", "Lure / Scam", 7),
    ("free gift", "Lure / Scam", 6),
    ("you have been selected", "Lure / Scam", 7),
    ("claim your reward", "Lure / Scam", 8),
    ("wire transfer", "Lure / Scam", 8),
    ("inheritance", "Lure / Scam", 7),
    ("million dollars", "Lure / Scam", 8),

    # Action Triggers
    ("click here", "Suspicious Link Language", 4),
    ("click immediately", "Suspicious Link Language", 7),
    ("click below", "Suspicious Link Language", 4),
    ("click the link", "Suspicious Link Language", 5),
    ("download the attachment", "Suspicious Link Language", 6),
    ("open the attached", "Suspicious Link Language", 6),
    ("enable macros", "Suspicious Link Language", 9),
    ("enable content", "Suspicious Link Language", 7),
]


# ---------------------------------------------------------------------------
# 2. KNOWN BRAND DOMAINS (for spoofing detection)
# ---------------------------------------------------------------------------

LEGITIMATE_DOMAINS = {
    "paypal": ["paypal.com"],
    "google": ["google.com", "gmail.com", "accounts.google.com"],
    "amazon": ["amazon.com", "amazon.in", "amazon.co.uk"],
    "apple": ["apple.com", "icloud.com"],
    "microsoft": ["microsoft.com", "outlook.com", "live.com"],
    "facebook": ["facebook.com", "fb.com"],
    "instagram": ["instagram.com"],
    "netflix": ["netflix.com"],
    "chase": ["chase.com"],
    "wellsfargo": ["wellsfargo.com"],
    "bankofamerica": ["bankofamerica.com"],
}

# Common character substitutions used in homoglyph / typosquatting attacks
HOMOGLYPH_MAP = {
    "0": "o", "1": "l", "3": "e", "4": "a", "5": "s",
    "7": "t", "8": "b", "@": "a", "$": "s", "!": "i",
}


# ---------------------------------------------------------------------------
# 3. URL EXTRACTION (Regex-based)
# ---------------------------------------------------------------------------

URL_REGEX = re.compile(
    r'https?://[^\s<>\"\')\]]+|'           # Standard http/https URLs
    r'www\.[^\s<>\"\')\]]+|'                # www. prefixed URLs
    r'[a-zA-Z0-9][-a-zA-Z0-9]*\.'          # Bare domain start
    r'(?:com|net|org|io|co|info|biz|xyz|'
    r'online|site|top|club|win|click|'
    r'link|tech|space|ru|cn|tk|ml|ga|cf)'   # Common TLDs
    r'(?:/[^\s<>\"\')\]]*)?',               # Optional path
    re.IGNORECASE
)


def extract_urls(text):
    """
    Extract all URLs from the given text using regex.

    Args:
        text (str): Input text to scan.

    Returns:
        list[str]: Deduplicated list of extracted URLs.
    """
    raw_matches = URL_REGEX.findall(text)
    # Clean trailing punctuation that may have been captured
    cleaned = []
    for url in raw_matches:
        url = url.rstrip(".,;:!?")
        if url and len(url) > 5:
            cleaned.append(url)
    return list(dict.fromkeys(cleaned))  # Deduplicate while preserving order


# ---------------------------------------------------------------------------
# 4. KEYWORD SCANNING
# ---------------------------------------------------------------------------

def scan_keywords(text):
    """
    Scan the text for phishing keywords and phrases.

    Args:
        text (str): Input text to scan.

    Returns:
        list[dict]: List of findings, each with 'keyword', 'category', 'weight'.
    """
    findings = []
    text_lower = text.lower()

    for keyword, category, weight in PHISHING_KEYWORDS:
        if keyword.lower() in text_lower:
            findings.append({
                "type": "keyword",
                "detail": f'Phishing phrase detected: "{keyword}"',
                "category": category,
                "weight": weight,
            })

    return findings


# ---------------------------------------------------------------------------
# 5. DOMAIN SPOOFING DETECTION
# ---------------------------------------------------------------------------

def normalize_homoglyphs(domain):
    """Replace common homoglyph characters to reveal the intended domain."""
    normalized = ""
    for char in domain.lower():
        normalized += HOMOGLYPH_MAP.get(char, char)
    return normalized


def check_domain_spoofing(urls):
    """
    Check extracted URLs for domain spoofing patterns.

    Args:
        urls (list[str]): List of extracted URLs.

    Returns:
        list[dict]: List of spoofing findings.
    """
    findings = []

    for url in urls:
        try:
            # Ensure URL has a scheme for urlparse
            parse_url = url if url.startswith("http") else f"http://{url}"
            parsed = urlparse(parse_url)
            domain = parsed.hostname or ""
        except Exception:
            continue

        if not domain:
            continue

        # Normalize the domain to reveal potential impersonation
        normalized = normalize_homoglyphs(domain)

        for brand, legit_domains in LEGITIMATE_DOMAINS.items():
            # Check if the normalized domain LOOKS like a brand but ISN'T legit
            if brand in normalized and domain not in legit_domains:
                findings.append({
                    "type": "spoofing",
                    "detail": f'Possible domain spoofing of "{brand}" — found "{domain}"',
                    "category": "Domain Spoofing",
                    "weight": 10,
                    "url": url,
                })
                break  # One finding per URL

        # Additional check: suspicious TLDs
        suspicious_tlds = [".tk", ".ml", ".ga", ".cf", ".xyz", ".click", ".win", ".top", ".club"]
        for tld in suspicious_tlds:
            if domain.endswith(tld):
                findings.append({
                    "type": "suspicious_tld",
                    "detail": f'Suspicious top-level domain "{tld}" detected in "{domain}"',
                    "category": "Suspicious Domain",
                    "weight": 5,
                    "url": url,
                })
                break

    return findings


# ---------------------------------------------------------------------------
# 6. MOCK API CHECK (VirusTotal / Google Safe Browsing)
# ---------------------------------------------------------------------------

def mock_api_check(urls):
    """
    Simulate an external security API check on the extracted URLs.

    In production, this would call the VirusTotal or Google Safe Browsing API.
    For the hackathon demo, we return mock responses based on URL patterns.

    Args:
        urls (list[str]): List of URLs to check.

    Returns:
        list[dict]: List of API-based findings.
    """
    findings = []

    # Patterns that our mock "API" would flag
    mock_malicious_patterns = [
        "login", "signin", "verify", "secure", "update", "confirm",
        "account", "banking", "password", "credential",
    ]

    for url in urls:
        url_lower = url.lower()
        is_flagged = False

        for pattern in mock_malicious_patterns:
            if pattern in url_lower:
                is_flagged = True
                break

        if is_flagged:
            findings.append({
                "type": "api_check",
                "detail": f'[Mock API] URL flagged as potentially malicious: "{url}"',
                "category": "External API Alert",
                "weight": 7,
                "url": url,
                "api_response": {
                    "provider": "Mock VirusTotal",
                    "status": "malicious",
                    "confidence": 0.78,
                    "note": "This is a simulated response. Integrate a real API key for production."
                }
            })
        else:
            findings.append({
                "type": "api_check",
                "detail": f'[Mock API] URL appears clean: "{url}"',
                "category": "External API Check",
                "weight": 0,
                "url": url,
                "api_response": {
                    "provider": "Mock VirusTotal",
                    "status": "clean",
                    "confidence": 0.95,
                    "note": "This is a simulated response."
                }
            })

    return findings


# ---------------------------------------------------------------------------
# 7. THREAT SCORE CALCULATION
# ---------------------------------------------------------------------------

def calculate_threat_score(findings):
    """
    Calculate a 0–100 threat score from the combined findings.

    Scoring rules:
        - Sum all finding weights
        - Cap at 100
        - Classify: 0–30 = Safe, 31–60 = Suspicious, 61–100 = Dangerous

    Args:
        findings (list[dict]): Combined findings from all detection modules.

    Returns:
        tuple: (score: int, label: str)
    """
    total_weight = sum(f.get("weight", 0) for f in findings)
    score = min(total_weight, 100)

    if score <= 30:
        label = "Safe"
    elif score <= 60:
        label = "Suspicious"
    else:
        label = "Dangerous"

    return score, label


# ---------------------------------------------------------------------------
# 8. MAIN ANALYSIS FUNCTION
# ---------------------------------------------------------------------------

def analyze(text):
    """
    Run the full phishing analysis pipeline on the input text.

    Pipeline:
        1. Extract URLs
        2. Scan for phishing keywords
        3. Check for domain spoofing
        4. Run mock API checks
        5. Calculate final threat score

    Args:
        text (str): The user-submitted text to analyze.

    Returns:
        dict: Complete analysis result with score, label, URLs, and findings.
    """
    if not text or not text.strip():
        return {
            "threat_score": 0,
            "threat_label": "Safe",
            "extracted_urls": [],
            "findings": [],
            "summary": "No content to analyze.",
        }

    # Step 1: Extract URLs
    extracted_urls = extract_urls(text)

    # Step 2: Keyword scan
    keyword_findings = scan_keywords(text)

    # Step 3: Domain spoofing check
    spoofing_findings = check_domain_spoofing(extracted_urls)

    # Step 4: Mock API check
    api_findings = mock_api_check(extracted_urls)

    # Combine all findings (exclude clean API results from scoring)
    all_findings = keyword_findings + spoofing_findings + [
        f for f in api_findings if f.get("weight", 0) > 0
    ]

    # Include clean API results in the output for transparency
    informational_findings = [
        f for f in api_findings if f.get("weight", 0) == 0
    ]

    # Step 5: Calculate score
    score, label = calculate_threat_score(all_findings)

    # Build summary
    categories_found = list(set(f["category"] for f in all_findings))
    if not categories_found:
        summary = "No phishing indicators detected. The content appears safe."
    else:
        summary = f"Detected {len(all_findings)} phishing indicator(s) across categories: {', '.join(categories_found)}."

    return {
        "threat_score": score,
        "threat_label": label,
        "extracted_urls": extracted_urls,
        "findings": all_findings + informational_findings,
        "summary": summary,
    }
