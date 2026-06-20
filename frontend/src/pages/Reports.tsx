import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Download, Printer, PieChart, ShieldCheck, AlignLeft } from "lucide-react";

export default function Reports() {
  const [generating, setGenerating] = useState(false);
  const [reportReady, setReportReady] = useState(false);

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      setReportReady(true);
    }, 4000);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-foreground" />
            Executive Reports
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Generate AI-summarized security audits for stakeholders.</p>
        </div>
        {!generating && !reportReady ? (
          <button onClick={handleGenerate} className="bg-primary text-primary-foreground hover:bg-blue-500 text-foreground px-6 py-2.5 rounded-lg font-medium transition-colors btn-glow flex items-center gap-2">
            <FileText className="w-4 h-4" /> Generate Weekly Report
          </button>
        ) : reportReady ? (
          <div className="flex gap-2">
            <button className="bg-muted hover:bg-muted text-foreground px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2">
              <Printer className="w-4 h-4" /> Print
            </button>
            <button className="bg-primary text-primary-foreground hover:bg-blue-500 text-foreground px-4 py-2 rounded-lg font-medium transition-colors btn-glow flex items-center gap-2">
              <Download className="w-4 h-4" /> Download PDF
            </button>
          </div>
        ) : null}
      </div>

      <div className="glass-card rounded-2xl min-h-[600px] p-8 relative overflow-hidden bg-white/[0.02]">
        <AnimatePresence mode="wait">
          {!generating && !reportReady && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
              <AlignLeft className="w-16 h-16 mb-4 opacity-20" />
              <p>Click generate to compile the weekly executive summary.</p>
            </motion.div>
          )}

          {generating && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm z-10">
              <div className="w-64 space-y-4">
                <div className="flex justify-between text-xs text-foreground font-mono">
                  <span>Compiling Threat Data</span>
                  <span className="animate-pulse">Loading...</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-blue-500"
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 4, ease: "easeInOut" }}
                  />
                </div>
                <div className="space-y-2 mt-8">
                  {/* Skeleton lines animating in sequence */}
                  {[1, 2, 3].map((i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 1 }}
                      className="h-3 bg-muted rounded w-full"
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {reportReady && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 text-muted-foreground">
              <div className="border-b border-border pb-6">
                <h2 className="text-3xl font-bold text-foreground mb-2">PhishGuard Security Audit</h2>
                <p className="text-sm text-muted-foreground">Reporting Period: June 9, 2026 - June 16, 2026</p>
              </div>

              <div className="grid grid-cols-3 gap-6">
                <div className="bg-muted p-4 rounded-xl border border-border">
                  <div className="text-sm text-muted-foreground mb-1">Threats Blocked</div>
                  <div className="text-3xl font-bold text-foreground">1,204</div>
                </div>
                <div className="bg-muted p-4 rounded-xl border border-border">
                  <div className="text-sm text-muted-foreground mb-1">High Risk Domains</div>
                  <div className="text-3xl font-bold text-red-400">89</div>
                </div>
                <div className="bg-muted p-4 rounded-xl border border-border">
                  <div className="text-sm text-muted-foreground mb-1">System Health</div>
                  <div className="text-3xl font-bold text-emerald-400 flex items-center gap-2">99.9% <ShieldCheck className="w-6 h-6" /></div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-foreground flex items-center gap-2"><PieChart className="w-5 h-5" /> Executive Summary</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  During this reporting period, the PhishGuard AI engine successfully intercepted an elevated number of credential-harvesting attempts targeting the engineering department. The primary vector was highly sophisticated spear-phishing emails masquerading as internal IT support tickets. All automated sinkhole protocols functioned optimally, resulting in zero compromised accounts.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
