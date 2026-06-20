const API_URL = "http://localhost:8000/scan/url";

document.addEventListener("DOMContentLoaded", async () => {
    // Get the current active tab
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
        const tab = tabs[0];
        const url = tab.url;

        document.getElementById("url-text").innerText = url;

        if (url.startsWith("chrome://") || url.startsWith("file://")) {
            updateUI("Safe", "System Page", "#22c55e", "✅");
            return;
        }

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ url: url })
            });

            if (response.ok) {
                const data = await response.json();
                
                if (data.risk_score >= 80) {
                    updateUI("Critical Risk", "Phishing Detected", "#ef4444", "🚨");
                } else if (data.risk_score >= 60) {
                    updateUI("High Risk", "Suspicious Website", "#f97316", "⚠️");
                } else if (data.risk_score >= 30) {
                    updateUI("Medium Risk", "Proceed with Caution", "#eab308", "👀");
                } else {
                    updateUI("Safe", "No Threats Detected", "#22c55e", "✅");
                }
            } else {
                updateUI("Error", "Scan Failed", "#94a3b8", "❌");
            }
        } catch (error) {
            updateUI("Offline", "Cannot Reach API", "#94a3b8", "📡");
        }
    });
});

function updateUI(status, message, color, icon) {
    const iconEl = document.getElementById("status-icon");
    const textEl = document.getElementById("status-text");

    iconEl.innerText = icon;
    textEl.innerText = message;
    textEl.style.color = color;
}
