import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Crosshair, ShieldAlert, Activity, Globe2, AlertTriangle, Zap } from "lucide-react";

export default function ThreatIntel() {
  const [blips, setBlips] = useState<{
    id: string, 
    x: number, 
    y: number, 
    color: string, 
    label: string,
    score: number,
    content: string,
    threatLevel: string
  }[]>([]);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch("http://localhost:8000/scan/history?limit=10");
        const data = await res.json();
        
        if (!data || data.length === 0) return;

        setBlips(prev => {
          const existingIds = new Set(prev.map(p => p.id));
          // Filter scans we haven't seen yet, and reverse so oldest "new" scan is processed first if we wanted to animate sequentially,
          // but we are prepending so they show at the top of the feed anyway.
          const newScans = data.filter((scan: any) => !existingIds.has(scan.id));
          
          if (newScans.length === 0) return prev;
          
          const newBlips = newScans.map((scan: any) => {
            let color = '#10b981'; // green
            if (scan.risk_score >= 80) color = '#ef4444'; // red
            else if (scan.risk_score >= 50) color = '#f97316'; // orange
            else if (scan.risk_score >= 25) color = '#eab308'; // yellow

            let label = scan.type + ' Scan';
            
            const contentStr = scan.content || "";
            return {
              id: scan.id,
              x: Math.random() * 80 + 10,
              y: Math.random() * 80 + 10,
              color,
              label,
              score: scan.risk_score,
              content: contentStr.length > 40 ? contentStr.substring(0, 40) + '...' : contentStr,
              threatLevel: scan.threat_level
            };
          });
          
          // Prepend new blips so newest is at the top of the array
          return [...newBlips, ...prev].slice(0, 15);
        });

      } catch (err) {
        console.error("Failed to fetch scan history", err);
      }
    };

    fetchHistory();
    const interval = setInterval(fetchHistory, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6 h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Crosshair className="w-6 h-6 text-red-500" />
            Global Threat Intel
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Live AI monitoring of emerging zero-day phishing campaigns worldwide.</p>
        </div>
        <div className="flex items-center gap-2 bg-red-500/10 text-red-400 px-4 py-2 rounded-full border border-red-500/20 text-sm font-bold">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" /> Live SOC Stream Active
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        {/* Radar Map (Main) */}
        <div className="lg:col-span-2 glass-card rounded-2xl relative overflow-hidden flex items-center justify-center border border-border">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.1)_0%,transparent_70%)]" />
          
          {/* Radar Circles */}
          <div className="absolute w-[80%] h-[80%] border border-border rounded-full" />
          <div className="absolute w-[60%] h-[60%] border border-border rounded-full" />
          <div className="absolute w-[40%] h-[40%] border border-border rounded-full" />
          <div className="absolute w-[20%] h-[20%] border border-border rounded-full bg-blue-500/5" />
          
          {/* Crosshairs */}
          <div className="absolute w-full h-[1px] bg-blue-500/20" />
          <div className="absolute h-full w-[1px] bg-blue-500/20" />

          {/* Sweeping Line */}
          <motion.div 
            className="absolute w-[50%] h-[50%] origin-bottom-right bg-[conic-gradient(from_0deg,transparent_0deg,rgba(59,130,246,0.4)_90deg,transparent_90deg)] left-0 top-0"
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          />

          {/* Render Blips */}
          {blips.map(blip => (
            <motion.div
              key={blip.id}
              initial={{ scale: 0, opacity: 1 }}
              animate={{ scale: [1, 2, 0], opacity: [1, 0.5, 0] }}
              transition={{ duration: 3, ease: "easeOut" }}
              className="absolute w-4 h-4 rounded-full -ml-2 -mt-2"
              style={{ left: `${blip.x}%`, top: `${blip.y}%`, backgroundColor: blip.color, boxShadow: `0 0 15px ${blip.color}` }}
            >
              <div className="absolute left-6 top-0 text-[10px] whitespace-nowrap font-mono text-foreground/70 bg-foreground/10 px-2 py-0.5 rounded">
                {blip.label}
              </div>
            </motion.div>
          ))}

          <Globe2 className="absolute text-foreground/10 w-[90%] h-[90%]" strokeWidth={0.5} />
        </div>

        {/* Live Feed Sidebar */}
        <div className="glass-card rounded-2xl flex flex-col overflow-hidden border border-red-500/10">
          <div className="p-4 bg-muted/50 border-b border-border flex items-center justify-between">
            <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Threat Event Log</h3>
            <Activity className="w-4 h-4 text-foreground" />
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            <AnimatePresence>
              {blips.map((blip) => (
                <motion.div
                  key={blip.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-muted p-3 rounded-lg border-l-2 text-sm"
                  style={{ borderLeftColor: blip.color }}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-mono text-[10px] text-muted-foreground">ID: {blip.id.slice(-8)}</span>
                    <span className="text-[10px] font-bold" style={{ color: blip.color }}>{blip.threatLevel} ({blip.score}/100)</span>
                  </div>
                  <div className="flex items-center gap-2 font-medium" style={{ color: blip.color }}>
                    {blip.score >= 50 ? <ShieldAlert className="w-4 h-4" /> : <Activity className="w-4 h-4" />}
                    {blip.label} Detected
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 truncate">
                    {blip.content}
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
