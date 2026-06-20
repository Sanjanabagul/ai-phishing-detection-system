import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, ShieldAlert, FileText, AlertTriangle, ShieldCheck, Activity } from "lucide-react";

export default function EmailScanner() {
  const [emailText, setEmailText] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleScan = async () => {
    if (!emailText) return;
    setIsScanning(true);
    setResult(null);

    try {
      const response = await fetch("http://localhost:8000/scan/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: emailText }),
      });

      if (!response.ok) {
        throw new Error("Failed to scan Email");
      }

      const data = await response.json();
      
      setResult({
        riskScore: data.risk_score,
        threatLevel: data.threat_level,
        findings: data.ai_explanation.findings,
        highlightedText: emailText,
        isSafe: data.threat_level === "Safe"
      });
    } catch (error) {
      console.error(error);
      setResult({
        riskScore: 0,
        threatLevel: "Error",
        findings: ["Failed to connect to the backend AI engine. Is the server running?"],
        isSafe: false
      });
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="space-y-8 h-[calc(100vh-8rem)] flex flex-col">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Mail className="w-6 h-6 text-foreground" />
          Email Analysis Engine
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Detect phishing tactics, urgency hooks, and malicious links within email bodies.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-0">
        {/* Left Panel: Input */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card p-6 rounded-2xl flex flex-col h-full"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-lg">Paste Email Source</h3>
            <button 
              onClick={() => setEmailText("Dear User,\n\nImmediate action required! Your account will be suspended in 24 hours due to suspicious activity. Please click the link below to verify your credentials:\n\nhttp://login-paypal-verify.com/secure\n\nThank you,\nSupport Team")}
              className="text-xs bg-muted hover:bg-muted px-3 py-1.5 rounded-md transition-colors"
            >
              Load Example
            </button>
          </div>
          <textarea
            value={emailText}
            onChange={(e) => setEmailText(e.target.value)}
            placeholder="Paste the raw email content or headers here..."
            className="flex-1 w-full bg-background border border-border rounded-xl p-4 text-sm text-muted-foreground focus:outline-none focus:border-border resize-none transition-colors"
          />
          <button 
            onClick={handleScan}
            disabled={isScanning || !emailText}
            className="mt-4 w-full bg-primary text-primary-foreground hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-primary text-primary-foreground py-3 rounded-xl font-semibold transition-all btn-glow flex items-center justify-center gap-2"
          >
            {isScanning ? (
              <><Activity className="w-5 h-5 animate-pulse" /> Analyzing NLP Patterns...</>
            ) : (
              <><FileText className="w-5 h-5" /> Analyze Email</>
            )}
          </button>
        </motion.div>

        {/* Right Panel: Analysis */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card p-6 rounded-2xl flex flex-col h-full overflow-y-auto"
        >
          <h3 className="font-semibold text-lg mb-6">AI Analysis Results</h3>
          
          <AnimatePresence mode="wait">
            {!result && !isScanning && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center text-muted-foreground"
              >
                <Mail className="w-16 h-16 mb-4 opacity-20" />
                <p>Awaiting email payload for analysis</p>
              </motion.div>
            )}

            {isScanning && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center"
              >
                <div className="w-16 h-16 border-4 border-border border-t-blue-500 rounded-full animate-spin mb-4" />
                <p className="text-muted-foreground animate-pulse">Running NLP classification...</p>
              </motion.div>
            )}

            {result && !isScanning && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className={`flex items-center gap-4 border p-4 rounded-xl ${result.isSafe ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-orange-500/10 border-orange-500/20'}`}>
                  <div className={`p-3 rounded-full ${result.isSafe ? 'bg-emerald-500/20 text-emerald-400' : 'bg-orange-500/20 text-orange-400'}`}>
                    {result.isSafe ? <ShieldCheck className="w-8 h-8" /> : <AlertTriangle className="w-8 h-8" />}
                  </div>
                  <div>
                    <p className={`text-sm font-medium ${result.isSafe ? 'text-emerald-400' : 'text-orange-400'}`}>Threat Level: {result.threatLevel}</p>
                    <h2 className="text-3xl font-bold text-foreground">{result.riskScore}<span className="text-lg text-muted-foreground">/100</span></h2>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-muted-foreground mb-3 flex items-center gap-2">
                    {result.isSafe ? <ShieldCheck className="w-4 h-4 text-emerald-400" /> : <ShieldAlert className="w-4 h-4 text-red-400" />}
                    {result.isSafe ? "AI Findings" : "Malicious Indicators"}
                  </h4>
                  <ul className="space-y-2">
                    {result.findings.map((f: string, i: number) => (
                      <motion.li 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        key={i} 
                        className={`text-sm text-muted-foreground bg-muted p-3 rounded-lg border-l-2 ${result.isSafe ? 'border-emerald-500' : 'border-red-500'}`}
                      >
                        {f}
                      </motion.li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-medium text-muted-foreground mb-3">Extracted Intent</h4>
                  <div className={`p-4 rounded-xl border border-border text-sm leading-relaxed ${result.isSafe ? 'bg-emerald-500/5 text-emerald-500' : 'bg-blue-500/5 text-muted-foreground'}`}>
                    {result.isSafe 
                      ? "The NLP engine determined this email is safe and contains no malicious intent." 
                      : "The NLP engine determined this email contains high-risk language, potentially indicating a phishing or credential harvesting attempt."}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
