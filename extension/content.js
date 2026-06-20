chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "PHISHING_ALERT") {
        showWarningBanner(message.payload);
    }
});

function showWarningBanner(data) {
    // Avoid duplicate banners
    if (document.getElementById("phishguard-warning-banner")) return;

    const banner = document.createElement("div");
    banner.id = "phishguard-warning-banner";
    
    const findingsList = data.ai_explanation.findings
        .map(f => `<li>⚠️ ${f}</li>`)
        .join("");

    banner.innerHTML = `
        <div class="pg-overlay"></div>
        <div class="pg-modal">
            <div class="pg-header">
                <h2>🚨 CRITICAL SECURITY WARNING</h2>
            </div>
            <div class="pg-body">
                <p><strong>PhishGuard AI</strong> has detected that this website is highly suspicious and likely a phishing attempt.</p>
                <div class="pg-score-box">
                    <span>Threat Level: <strong class="pg-danger">${data.threat_level}</strong></span>
                    <span>Risk Score: <strong>${data.risk_score}/100</strong></span>
                </div>
                <ul class="pg-findings">
                    ${findingsList}
                </ul>
                <p class="pg-warning-text">It is highly recommended that you close this tab immediately. Do not enter any passwords or personal information.</p>
            </div>
            <div class="pg-footer">
                <button id="pg-btn-ignore" class="pg-btn-secondary">Ignore Risk</button>
                <button id="pg-btn-safe" class="pg-btn-primary">Go Back to Safety</button>
            </div>
        </div>
    `;

    document.body.appendChild(banner);

    // Add event listeners
    document.getElementById("pg-btn-safe").addEventListener("click", () => {
        window.history.back();
    });

    document.getElementById("pg-btn-ignore").addEventListener("click", () => {
        banner.remove();
    });
}
