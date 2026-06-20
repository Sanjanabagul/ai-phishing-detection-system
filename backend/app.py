"""
PhishGuard — Flask Backend Server
REST API for phishing analysis and scan history.
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from analyzer import analyze
from database import log_scan, get_scan_history

# ---------------------------------------------------------------------------
# Flask App Setup
# ---------------------------------------------------------------------------

app = Flask(__name__)
CORS(app)  # Allow cross-origin requests from the frontend


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.route("/api/scan", methods=["POST"])
def scan():
    """
    Analyze submitted text for phishing indicators.

    Request Body (JSON):
        { "text": "Paste your suspicious email/message/URL here..." }

    Response (JSON):
        {
            "scan_id": 1,
            "threat_score": 72,
            "threat_label": "Dangerous",
            "extracted_urls": ["http://paypa1.com/login"],
            "findings": [...],
            "summary": "Detected 5 phishing indicator(s)..."
        }
    """
    data = request.get_json()

    if not data or "text" not in data:
        return jsonify({"error": "Missing 'text' field in request body."}), 400

    input_text = data["text"].strip()

    if not input_text:
        return jsonify({"error": "Text cannot be empty."}), 400

    if len(input_text) > 50000:
        return jsonify({"error": "Text exceeds the 50,000 character limit."}), 400

    # Run the analysis pipeline
    result = analyze(input_text)

    # Log to database
    scan_id = log_scan(
        input_text=input_text,
        extracted_urls=result["extracted_urls"],
        threat_score=result["threat_score"],
        threat_label=result["threat_label"],
        findings=result["findings"],
    )

    # Return full result
    return jsonify({
        "scan_id": scan_id,
        "threat_score": result["threat_score"],
        "threat_label": result["threat_label"],
        "extracted_urls": result["extracted_urls"],
        "findings": result["findings"],
        "summary": result["summary"],
    })


@app.route("/api/history", methods=["GET"])
def history():
    """
    Retrieve recent scan history.

    Query Parameters:
        limit (int, optional): Number of records to return. Default: 20. Max: 100.

    Response (JSON):
        { "scans": [...], "count": 5 }
    """
    try:
        limit = min(int(request.args.get("limit", 20)), 100)
    except (ValueError, TypeError):
        limit = 20

    scans = get_scan_history(limit=limit)

    return jsonify({
        "scans": scans,
        "count": len(scans),
    })


@app.route("/api/health", methods=["GET"])
def health():
    """Health check endpoint."""
    return jsonify({"status": "ok", "service": "PhishGuard API"})


# ---------------------------------------------------------------------------
# Run Server
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    print("\n" + "=" * 55)
    print("  [*] PhishGuard API Server")
    print("  http://127.0.0.1:5000")
    print("=" * 55 + "\n")
    app.run(debug=True, host="127.0.0.1", port=5000)
