import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ShieldAlert, ShieldCheck, Globe, Activity, Lock, Info } from "lucide-react";

export default function UrlScanner() {
  const [url, setUrl] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    
    setIsScanning(true);
    setResult(null);

    try {
      const response = await fetch("http://localhost:8000/scan/url", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        throw new Error("Failed to scan URL");
      }

      const data = await response.json();
      
      setResult({
        riskScore: data.risk_score,
        threatLevel: data.threat_level,
        domainAge: data.ai_explanation.domain_age,
        sslStatus: data.ai_explanation.ssl_status,
        findings: data.ai_explanation.findings,
        isSafe: data.threat_level === "Safe"
      });
    } catch (error) {
      console.error(error);
      setResult({
        riskScore: 0,
        threatLevel: "Error",
        domainAge: "Unknown",
        sslStatus: "Unknown",
        findings: ["Failed to connect to the backend AI engine. Is the server running?"],
        isSafe: false
      });
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">URL Scanner</h1>
        <p className="text-muted-foreground text-sm mt-1">Analyze suspicious links using our advanced AI detection engine.</p>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 md:p-8 rounded-2xl border border-border relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5" />
        
        <form onSubmit={handleScan} className="relative z-10 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input 
              type="text" 
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste suspicious URL here... (e.g., http://login-verify-paypal.com)" 
              className="w-full bg-background border border-border rounded-xl pl-12 pr-4 py-4 text-foreground focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all shadow-inner"
              required
            />
          </div>
          <button 
            type="submit" 
            disabled={isScanning || !url}
            className="bg-primary text-primary-foreground hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-primary text-primary-foreground px-8 py-4 rounded-xl font-semibold transition-all shadow-[0_0_20px_-5px_rgba(37,99,235,0.4)] flex items-center justify-center gap-2"
          >
            {isScanning ? (
              <>
                <Activity className="w-5 h-5 animate-pulse" />
                Scanning...
              </>
            ) : (
              <>
                <ShieldAlert className="w-5 h-5" />
                Analyze Threat
              </>
            )}
          </button>
        </form>
      </motion.div>

      <AnimatePresence>
        {isScanning && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-col items-center justify-center py-12"
          >
            <div className="relative w-24 h-24 mb-6">
              <div className="absolute inset-0 border-4 border-border rounded-full" />
              <div className="absolute inset-0 border-4 border-blue-500 rounded-full border-t-transparent animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Search className="w-8 h-8 text-foreground animate-pulse" />
              </div>
            </div>
            <p className="text-lg font-medium text-muted-foreground">AI Engine is analyzing the URL...</p>
            <p className="text-sm text-muted-foreground mt-2">Checking heuristics, reputation, and visual markers</p>
          </motion.div>
        )}

        {result && !isScanning && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            <div className={`md:col-span-1 glass-card p-6 rounded-2xl border flex flex-col items-center justify-center text-center relative overflow-hidden ${result.isSafe ? 'border-emerald-500/20' : 'border-red-500/20'}`}>
              <div className={`absolute top-0 left-0 w-full h-1 ${result.isSafe ? 'bg-emerald-500' : 'bg-red-500'}`} />
              <div className="relative w-32 h-32 flex items-center justify-center mb-4">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="64" cy="64" r="56" className="stroke-current text-foreground/5" strokeWidth="12" fill="none" />
                  <circle 
                    cx="64" cy="64" r="56" 
                    className={`stroke-current ${result.isSafe ? 'text-emerald-500' : 'text-red-500'}`} 
                    strokeWidth="12" fill="none" 
                    strokeDasharray="351.85" 
                    strokeDashoffset={351.85 - (351.85 * result.riskScore) / 100}
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold text-foreground">{result.riskScore}</span>
                  <span className="text-xs text-muted-foreground">Risk Score</span>
                </div>
              </div>
              <h3 className={`text-2xl font-bold mb-1 ${result.isSafe ? 'text-emerald-400' : 'text-red-400'}`}>{result.threatLevel}</h3>
              <p className="text-muted-foreground text-sm">Phishing Probability</p>
            </div>

            <div className="md:col-span-2 space-y-6">
              <div className="glass-card p-6 rounded-2xl border border-border">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Globe className="w-5 h-5 text-foreground" />
                  Domain Information
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-muted p-4 rounded-xl">
                    <p className="text-sm text-muted-foreground mb-1 flex items-center gap-2"><Lock className="w-4 h-4" /> SSL Status</p>
                    <p className={`font-semibold ${result.isSafe ? 'text-emerald-400' : 'text-red-400'}`}>{result.sslStatus}</p>
                  </div>
                  <div className="bg-muted p-4 rounded-xl">
                    <p className="text-sm text-muted-foreground mb-1 flex items-center gap-2"><Info className="w-4 h-4" /> Domain Age</p>
                    <p className={`font-semibold ${result.isSafe ? 'text-emerald-400' : 'text-red-400'}`}>{result.domainAge}</p>
                  </div>
                </div>
              </div>

              <div className="glass-card p-6 rounded-2xl border border-border">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  {result.isSafe ? <ShieldCheck className="w-5 h-5 text-emerald-400" /> : <ShieldAlert className="w-5 h-5 text-orange-400" />}
                  Explainable AI (XAI) Findings
                </h3>
                <ul className="space-y-3">
                  {result.findings.map((finding: string, i: number) => (
                    <li key={i} className={`flex items-start gap-3 text-sm text-muted-foreground border p-3 rounded-lg ${result.isSafe ? 'bg-emerald-500/5 border-emerald-500/10' : 'bg-red-500/5 border-red-500/10'}`}>
                      {result.isSafe ? <ShieldCheck className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" /> : <ShieldAlert className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />}
                      {finding}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
