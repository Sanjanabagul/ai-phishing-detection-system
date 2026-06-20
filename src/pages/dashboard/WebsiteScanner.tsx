import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe,
  Search,
  Shield,
  ShieldAlert,
  Lock,
  Unlock,
  LogIn,
  Eye,
  Code2,
  ExternalLink,
  CheckCircle,
  AlertTriangle,
  Info,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { cn, getRiskColor, getThreatBadgeClasses } from '@/lib/utils';
import { analyzeWebsite, type WebsiteAnalysisResult } from '@/lib/analyzers/websiteAnalyzer';
import { useScanStore } from '@/lib/stores/scanStore';
import { Gauge } from '@/components/ui/Gauge';

const QUICK_URLS = [
  { label: 'Google (Safe)', url: 'https://google.com', color: 'text-green-300 border-green-500/30 bg-green-500/10' },
  { label: 'Suspicious Login', url: 'https://paypal-verify-login.tk/signin', color: 'text-red-300 border-red-500/30 bg-red-500/10' },
  { label: 'Fake Microsoft', url: 'https://microsoft-365-login.xyz/account', color: 'text-orange-300 border-orange-500/30 bg-orange-500/10' },
  { label: 'GitHub (Safe)', url: 'https://github.com', color: 'text-green-300 border-green-500/30 bg-green-500/10' },
  { label: 'Phishing Site', url: 'https://amazon-order-confirm.club/track', color: 'text-red-300 border-red-500/30 bg-red-500/10' },
];

const PROGRESS_STEPS = [
  'Connecting to website...',
  'Analyzing page content...',
  'Checking for phishing indicators...',
  'Scanning forms and scripts...',
  'Generating security report...',
];

export default function WebsiteScanner() {
  const [url, setUrl] = useState('');
  const [scanning, setScanning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [result, setResult] = useState<WebsiteAnalysisResult | null>(null);
  const addScan = useScanStore((s) => s.addScan);

  const handleScan = async () => {
    if (!url.trim() || scanning) return;
    setResult(null);
    setScanning(true);
    setCurrentStep(0);

    try {
      const analysis = await analyzeWebsite(url.trim(), (step) => {
        setCurrentStep(step);
      });
      setResult(analysis);
      addScan({
        type: 'website',
        input: url.trim(),
        riskScore: analysis.riskScore,
        threatLevel: analysis.threatLevel,
        confidence: analysis.confidence,
        category: analysis.category,
        findings: analysis.findings,
        recommendations: analysis.recommendations,
        details: analysis.details as unknown as Record<string, unknown>,
      });
    } catch {
      // silently handle
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="space-y-8 pb-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/10 border border-blue-500/20">
            <Globe className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Website Security Scanner</h1>
            <p className="text-sm text-slate-400">
              Deep-scan any website for phishing, malware, and security vulnerabilities
            </p>
          </div>
        </div>
      </motion.div>

      {/* Input */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleScan()}
              placeholder="Enter website URL (e.g., https://example.com)"
              className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/25 transition-all text-sm"
            />
          </div>
          <button
            onClick={handleScan}
            disabled={!url.trim() || scanning}
            className={cn(
              'px-8 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center gap-2 justify-center',
              url.trim() && !scanning
                ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white hover:from-blue-500 hover:to-blue-400 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 cursor-pointer'
                : 'bg-white/5 text-slate-600 cursor-not-allowed'
            )}
          >
            {scanning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Scanning...
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                Scan Website
              </>
            )}
          </button>
        </div>

        {/* Quick URLs */}
        <div className="flex flex-wrap gap-2 mt-4">
          <span className="text-xs text-slate-500 self-center mr-1">Quick test:</span>
          {QUICK_URLS.map((q) => (
            <button
              key={q.label}
              onClick={() => {
                setUrl(q.url);
                setResult(null);
              }}
              className={cn(
                'px-3 py-1 text-xs font-medium rounded-full border transition-all duration-200 hover:scale-105 cursor-pointer',
                q.color
              )}
            >
              {q.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Scanning progress */}
      <AnimatePresence>
        {scanning && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8"
          >
            <div className="max-w-md mx-auto space-y-4">
              {PROGRESS_STEPS.map((step, i) => {
                const stepNum = i + 1;
                const isActive = stepNum === currentStep;
                const isComplete = stepNum < currentStep;
                const isPending = stepNum > currentStep;

                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className={cn(
                      'flex items-center gap-4 p-3 rounded-xl transition-all duration-300',
                      isActive && 'bg-blue-500/10 border border-blue-500/20',
                      isComplete && 'opacity-60'
                    )}
                  >
                    <div
                      className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold transition-all',
                        isComplete && 'bg-green-500/20 text-green-400',
                        isActive && 'bg-blue-500/20 text-blue-400',
                        isPending && 'bg-white/5 text-slate-600'
                      )}
                    >
                      {isComplete ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : isActive ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        stepNum
                      )}
                    </div>
                    <span
                      className={cn(
                        'text-sm transition-colors',
                        isActive && 'text-blue-300 font-medium',
                        isComplete && 'text-slate-400',
                        isPending && 'text-slate-600'
                      )}
                    >
                      {step}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results */}
      <AnimatePresence>
        {result && !scanning && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            {/* Gauge + Browser preview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Gauge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 flex flex-col items-center justify-center"
              >
                <p className="text-xs text-slate-400 uppercase tracking-wider mb-6">
                  Risk Probability
                </p>
                <Gauge value={result.riskScore} size={240} strokeWidth={14} />
                <div className="mt-4 flex items-center gap-3">
                  <span
                    className={cn(
                      'px-4 py-1.5 text-sm font-semibold rounded-full border',
                      getThreatBadgeClasses(result.threatLevel)
                    )}
                  >
                    {result.threatLevel}
                  </span>
                  <span className="text-xs text-slate-500">
                    {result.confidence}% confidence
                  </span>
                </div>
              </motion.div>

              {/* Browser mockup */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden"
              >
                {/* Browser chrome */}
                <div className="px-4 py-3 border-b border-white/5 flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/60" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                    <div className="w-3 h-3 rounded-full bg-green-500/60" />
                  </div>
                  <div className="flex-1 flex items-center gap-2 bg-white/5 rounded-lg px-3 py-1.5">
                    {result.details.ssl.valid ? (
                      <Lock className="w-3 h-3 text-green-400" />
                    ) : (
                      <Unlock className="w-3 h-3 text-red-400" />
                    )}
                    <span className="text-xs text-slate-400 truncate">{url}</span>
                  </div>
                </div>
                {/* Page preview */}
                <div className="h-64 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 opacity-10">
                    {[...Array(6)].map((_, i) => (
                      <div
                        key={i}
                        className="h-3 mx-8 my-4 rounded bg-white/20"
                        style={{ width: `${40 + Math.random() * 40}%` }}
                      />
                    ))}
                  </div>
                  <div className="text-center z-10">
                    <Globe className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                    <p className="text-sm text-slate-500 font-medium">
                      {result.details.domain.name}
                    </p>
                    <span
                      className={cn(
                        'inline-block mt-2 px-3 py-1 text-xs font-medium rounded-full border',
                        getThreatBadgeClasses(result.threatLevel)
                      )}
                    >
                      {result.category}
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Domain Info */}
              <DetailCard
                icon={<Globe className="w-4 h-4 text-blue-400" />}
                title="Domain Information"
                delay={0.25}
                items={[
                  { label: 'Domain', value: result.details.domain.name },
                  { label: 'Age', value: result.details.domain.age },
                  { label: 'Registrar', value: result.details.domain.registrar },
                ]}
              />

              {/* SSL */}
              <DetailCard
                icon={
                  result.details.ssl.valid ? (
                    <Lock className="w-4 h-4 text-green-400" />
                  ) : (
                    <Unlock className="w-4 h-4 text-red-400" />
                  )
                }
                title="SSL Certificate"
                delay={0.3}
                items={[
                  {
                    label: 'Status',
                    value: result.details.ssl.valid ? 'Valid' : 'Invalid',
                    valueColor: result.details.ssl.valid ? 'text-green-400' : 'text-red-400',
                  },
                  { label: 'Issuer', value: result.details.ssl.issuer },
                  { label: 'Expires In', value: result.details.ssl.expiresIn },
                ]}
              />

              {/* Login Form */}
              <DetailCard
                icon={<LogIn className="w-4 h-4 text-amber-400" />}
                title="Login Form Detection"
                delay={0.35}
                items={[
                  {
                    label: 'Form Found',
                    value: result.details.loginForm.found ? 'Yes' : 'No',
                    valueColor: result.details.loginForm.found ? 'text-amber-400' : 'text-slate-400',
                  },
                  {
                    label: 'Suspicious',
                    value: result.details.loginForm.suspicious ? 'Yes' : 'No',
                    valueColor: result.details.loginForm.suspicious ? 'text-red-400' : 'text-green-400',
                  },
                ]}
              />

              {/* Brand Impersonation */}
              <DetailCard
                icon={<Eye className="w-4 h-4 text-purple-400" />}
                title="Brand Impersonation"
                delay={0.4}
                items={[
                  {
                    label: 'Detected',
                    value: result.details.brandImpersonation.detected ? 'Yes' : 'No',
                    valueColor: result.details.brandImpersonation.detected
                      ? 'text-red-400'
                      : 'text-green-400',
                  },
                  ...(result.details.brandImpersonation.targetBrand
                    ? [{ label: 'Target Brand', value: result.details.brandImpersonation.targetBrand }]
                    : []),
                ]}
              />

              {/* JavaScript */}
              <DetailCard
                icon={<Code2 className="w-4 h-4 text-cyan-400" />}
                title="JavaScript Analysis"
                delay={0.45}
                items={[
                  {
                    label: 'Obfuscated',
                    value: result.details.javascript.obfuscated ? 'Yes' : 'No',
                    valueColor: result.details.javascript.obfuscated ? 'text-red-400' : 'text-green-400',
                  },
                  { label: 'External Scripts', value: String(result.details.javascript.externalScripts) },
                ]}
              />

              {/* External Resources */}
              <DetailCard
                icon={<ExternalLink className="w-4 h-4 text-orange-400" />}
                title="External Resources"
                delay={0.5}
                items={[
                  { label: 'Total Count', value: String(result.details.externalResources.count) },
                  {
                    label: 'Suspicious',
                    value: String(result.details.externalResources.suspiciousCount),
                    valueColor:
                      result.details.externalResources.suspiciousCount > 0
                        ? 'text-red-400'
                        : 'text-green-400',
                  },
                ]}
              />
            </div>

            {/* AI Findings */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6"
            >
              <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-400" />
                AI Findings
              </h3>
              <div className="space-y-2">
                {result.findings.map((f, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + i * 0.05 }}
                    className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5"
                  >
                    <AlertTriangle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                    <span className="text-sm text-slate-300">{f}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Recommendations */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65 }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6"
            >
              <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                <Info className="w-4 h-4 text-emerald-400" />
                Recommendations
              </h3>
              <div className="space-y-2">
                {result.recommendations.map((r, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + i * 0.05 }}
                    className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5"
                  >
                    <Shield className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                    <span className="text-sm text-slate-300">{r}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------- Detail Card Component ------- */
interface DetailItem {
  label: string;
  value: string;
  valueColor?: string;
}

function DetailCard({
  icon,
  title,
  items,
  delay = 0,
}: {
  icon: React.ReactNode;
  title: string;
  items: DetailItem[];
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 hover:border-white/20 transition-all duration-300"
    >
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <h4 className="text-xs font-semibold text-white uppercase tracking-wider">{title}</h4>
      </div>
      <div className="space-y-2.5">
        {items.map((item) => (
          <div key={item.label} className="flex items-center justify-between">
            <span className="text-xs text-slate-500">{item.label}</span>
            <span className={cn('text-xs font-medium', item.valueColor || 'text-slate-300')}>
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
