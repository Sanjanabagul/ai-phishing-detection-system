// PhishGuard Background Service Worker

const API_URL = "http://localhost:8000/scan/url"; // Should be updated for prod

chrome.webNavigation.onCommitted.addListener(async (details) => {
    // Only scan main frame navigations (ignoring iframes)
    if (details.frameId === 0) {
        const url = details.url;
        
        // Skip extension pages or local files
        if (url.startsWith("chrome://") || url.startsWith("file://")) return;

        try {
            // Send URL to PhishGuard backend for analysis
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ url: url })
            });

            if (response.ok) {
                const data = await response.json();
                
                // If risk is medium or higher, send message to content script to display warning
                if (data.risk_score >= 60) {
                    chrome.tabs.sendMessage(details.tabId, {
                        type: "PHISHING_ALERT",
                        payload: data
                    });
                }
            }
        } catch (error) {
            console.error("PhishGuard Analysis Error:", error);
        }
    }
});
