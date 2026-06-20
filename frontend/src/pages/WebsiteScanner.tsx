import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Globe, Search, ShieldCheck, Camera, ShieldAlert, Activity } from "lucide-react";

export default function WebsiteScanner() {
  const [url, setUrl] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    setIsScanning(true);
    setResult(null);

    setTimeout(() => {
      setIsScanning(false);
      setResult({
        riskScore: 94,
        threatLevel: "Critical",
        brandSpoofed: "Microsoft",
        ssl: "Valid (Let's Encrypt)",
        domFlags: ["Hidden iframe detected", "Fake login form", "Obfuscated JS"],
      });
    }, 3000);
  };

  return (
    <div className="space-y-8 h-full flex flex-col">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Globe className="w-6 h-6 text-foreground" />
          Live Website Scanner
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Perform deep DOM analysis and visual brand impersonation checks.</p>
      </div>

      <div className="glass-card p-2 rounded-2xl flex gap-2 w-full max-w-3xl">
        <form onSubmit={handleScan} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input 
              type="text" 
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Enter website URL..." 
              className="w-full bg-transparent border-none focus:ring-0 pl-12 pr-4 py-3 text-foreground focus:outline-none"
              required
            />
          </div>
          <button 
            type="submit" 
            disabled={isScanning || !url}
            className="bg-primary text-primary-foreground hover:bg-blue-500 disabled:opacity-50 text-foreground px-6 py-3 rounded-xl font-medium transition-all btn-glow whitespace-nowrap flex items-center gap-2"
          >
            {isScanning ? <Activity className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
            Deep Scan
          </button>
        </form>
      </div>

      <div className="flex-1 min-h-0 relative">
        <AnimatePresence mode="wait">
          {!result && !isScanning && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 border-2 border-dashed border-border rounded-2xl flex flex-col items-center justify-center text-muted-foreground"
            >
              <Camera className="w-16 h-16 mb-4 opacity-20" />
              <p>Enter a URL above to capture and analyze the website DOM.</p>
            </motion.div>
          )}

          {isScanning && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 glass-card rounded-2xl flex flex-col items-center justify-center"
            >
              <div className="w-64 h-2 bg-muted rounded-full overflow-hidden mb-4 relative">
                <motion.div 
                  className="absolute top-0 left-0 h-full bg-blue-500"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 3, ease: "linear" }}
                />
              </div>
              <p className="text-muted-foreground animate-pulse flex items-center gap-2">
                <Globe className="w-4 h-4 animate-spin" /> Rendering DOM & Extracting Features...
              </p>
            </motion.div>
          )}

          {result && !isScanning && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full"
            >
              {/* Screenshot Preview Placeholder */}
              <div className="lg:col-span-2 glass-card rounded-2xl overflow-hidden relative group border border-red-500/30">
                <div className="absolute top-0 left-0 w-full bg-muted px-4 py-2 flex items-center gap-2 border-b border-border text-xs text-muted-foreground font-mono">
                  <Lock className="w-3 h-3 text-red-500" /> {url || "https://microsoft-login-auth.com"}
                </div>
                <div className="w-full h-full pt-10 bg-[url('https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=1000')] bg-cover bg-center opacity-30 grayscale filter mix-blend-screen"></div>
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="bg-red-500/20 backdrop-blur-md px-6 py-3 rounded-full border border-red-500/50 flex items-center gap-2 text-red-400 font-bold text-xl tracking-widest uppercase">
                    <ShieldAlert className="w-6 h-6" /> Suspicious Site Blocked
                  </div>
                </div>
              </div>

              {/* Analysis Sidebar */}
              <div className="glass-card p-6 rounded-2xl flex flex-col space-y-6">
                <div className="text-center pb-6 border-b border-border">
                  <div className="relative w-40 h-40 mx-auto">
                    {/* Animated Gauge */}
                    <svg className="w-full h-full" viewBox="0 0 100 100">
                      <path d="M 20 80 A 45 45 0 1 1 80 80" fill="none" stroke="hsl(var(--border))" strokeWidth="10" strokeLinecap="round" />
                      <motion.path 
                        d="M 20 80 A 45 45 0 1 1 80 80" 
                        fill="none" 
                        stroke="#ef4444" 
                        strokeWidth="10" 
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: result.riskScore / 100 }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
                      <span className="text-4xl font-black text-red-400">{result.riskScore}%</span>
                      <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider mt-1">Risk Probability</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Visual Brand Check</h4>
                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-sm text-red-400 flex items-center justify-between">
                    <span>Impersonating:</span>
                    <strong className="font-bold">{result.brandSpoofed}</strong>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">DOM Exploit Flags</h4>
                  <ul className="space-y-2">
                    {result.domFlags.map((flag: string, i: number) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground bg-muted p-2 rounded-md">
                        <ShieldAlert className="w-4 h-4 text-orange-400" />
                        {flag}
                      </li>
                    ))}
                  </ul>
                </div>

                <button className="mt-auto w-full py-3 rounded-lg bg-muted hover:bg-muted text-muted-foreground font-medium transition-colors border border-border">
                  Download Full Report
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// Need to import Lock locally since I didn't add it in lucide-react destructure
function Lock(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
    </svg>
  );
}
