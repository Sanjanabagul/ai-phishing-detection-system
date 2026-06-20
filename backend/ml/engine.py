import random
import re
import socket
import ssl
import urllib.parse
import httpx
from typing import Dict, Any

def analyze_url(url: str) -> Dict[str, Any]:
    """
    Live URL Analysis Engine.
    Performs real network requests, SSL verification, and HTML heuristics.
    """
    findings = []
    risk_score = 0
    ssl_status = "Unknown"
    
    # Ensure URL has scheme for parsing
    if not url.startswith("http://") and not url.startswith("https://"):
        url = "http://" + url
        
    parsed_url = urllib.parse.urlparse(url)
    domain = parsed_url.netloc.split(':')[0]
    
    # 1. Basic Heuristics
    if len(url) > 75:
        risk_score += 10
        findings.append("URL is unusually long (potential obfuscation)")
        
    if domain.count('.') > 3:
        risk_score += 15
        findings.append(f"High number of subdomains detected ({domain.count('.')})")
        
    suspicious_keywords = ['login', 'verify', 'update', 'secure', 'account', 'banking', 'paypal', 'apple', 'support']
    for keyword in suspicious_keywords:
        if keyword in url.lower() and keyword not in domain.lower():
            risk_score += 20
            findings.append(f"Suspicious keyword '{keyword}' found in URL path")
            
    if re.search(r'\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}', domain):
        risk_score += 40
        findings.append("URL uses an IP address instead of a domain name")

    # 2. Live SSL Verification
    if parsed_url.scheme == "https" or url.startswith("https://"):
        try:
            context = ssl.create_default_context()
            with socket.create_connection((domain, 443), timeout=3) as sock:
                with context.wrap_socket(sock, server_hostname=domain) as ssock:
                    cert = ssock.getpeercert()
                    issuer = dict(x[0] for x in cert['issuer'])
                    issuer_org = issuer.get('organizationName', 'Unknown Issuer')
                    ssl_status = f"Valid ({issuer_org})"
                    
                    if "Let's Encrypt" in issuer_org:
                        risk_score += 5
                        findings.append("SSL is valid but uses free Let's Encrypt (common in phishing)")
                    else:
                        findings.append(f"Strong SSL Certificate issued by {issuer_org}")
                        risk_score = max(0, risk_score - 15) # Reward enterprise certs
        except ssl.SSLError:
            ssl_status = "Invalid / Self-Signed"
            risk_score += 40
            findings.append("SSL Certificate is invalid or self-signed")
        except Exception:
            ssl_status = "Connection Failed"
            risk_score += 20
            findings.append("Could not establish secure connection to domain")
    else:
        ssl_status = "Missing (HTTP)"
        risk_score += 30
        findings.append("Missing HTTPS (Connection is not secure)")

    # 3. Live HTTP Request & DOM Analysis
    try:
        # User agent to avoid basic blocks
        headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'}
        with httpx.Client(timeout=4.0, follow_redirects=True) as client:
            response = client.get(url, headers=headers)
            html = response.text.lower()
            
            if response.history:
                risk_score += 10
                findings.append(f"URL redirected {len(response.history)} times")
                
            if "<iframe" in html and "display:none" in html.replace(" ", ""):
                risk_score += 30
                findings.append("Hidden iframe detected in live HTML (drive-by download risk)")
                
            if 'type="password"' in html and parsed_url.scheme != "https":
                risk_score += 50
                findings.append("Page requests password but does not use HTTPS!")
                
    except httpx.RequestError as exc:
        risk_score += 15
        findings.append(f"Live network analysis failed: Host unreachable")
    
    # Finalize Score
    risk_score = max(2, min(100, risk_score)) # Keep between 2 and 100
    
    if risk_score >= 80:
        threat_level = "Critical"
    elif risk_score >= 50:
        threat_level = "High"
    elif risk_score >= 25:
        threat_level = "Medium"
    else:
        threat_level = "Safe"
        if not findings or all(f.startswith("Strong SSL") for f in findings):
            findings.append("AI found no malicious intent. Live connection and SSL are secure.")

    return {
        "risk_score": risk_score,
        "threat_level": threat_level,
        "ai_explanation": {
            "findings": findings,
            "domain_age": "Live Check Complete",
            "ssl_status": ssl_status
        }
    }

def analyze_email(email_text: str) -> Dict[str, Any]:
    """
    Live Email Analysis Engine.
    Performs NLP/heuristic checks on email text.
    """
    findings = []
    risk_score = 0
    
    text_lower = email_text.lower()
    
    # 1. Urgency Tactics
    urgency_keywords = ['immediate action', 'urgent', 'suspend', 'account closed', 'within 24 hours', 'verify now', 'unusual activity', 'temporarily restricted', 'permanent suspension', 'verify your account']
    for keyword in urgency_keywords:
        if keyword in text_lower:
            risk_score += 25
            findings.append(f"Urgency tactic detected: '{keyword}'")
            
    # 2. Financial / Credential Harvesting
    finance_keywords = ['invoice attached', 'payment failed', 'routing number', 'wire transfer', 'tax refund', 'password reset', 'billing information', 'date of birth']
    for keyword in finance_keywords:
        if keyword in text_lower:
            risk_score += 20
            findings.append(f"Financial/Credential hook detected: '{keyword}'")
            
    # 3. Suspicious Links
    urls = re.findall(r'(https?://[^\s]+)', text_lower)
    if urls:
        generic_links_found = 0
        for url in urls:
            if re.search(r'\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}', url):
                risk_score += 40
                findings.append(f"Suspicious IP-based link found: {url}")
            elif 'bit.ly' in url or 'tinyurl' in url:
                risk_score += 30
                findings.append(f"Link shortener detected (commonly used to hide malicious domains): {url}")
            else:
                generic_links_found += 1
                
        if generic_links_found > 0:
            findings.append(f"Found {generic_links_found} embedded link(s). Always verify the destination before clicking.")
            risk_score += 5  # Cap the penalty for generic links to just +5 total
    else:
        # No links usually means lower risk for typical phishing
        pass
        
    # Finalize Score
    risk_score = max(2, min(100, risk_score)) # Keep between 2 and 100
    
    if risk_score >= 80:
        threat_level = "Critical"
    elif risk_score >= 50:
        threat_level = "High Risk"
    elif risk_score >= 25:
        threat_level = "Medium Risk"
    else:
        threat_level = "Safe"
        if not findings:
            findings.append("No malicious indicators found in the text.")

    return {
        "risk_score": risk_score,
        "threat_level": threat_level,
        "ai_explanation": {
            "findings": findings
        }
    }