import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  Send,
  ShieldAlert,
  AlertTriangle,
  CheckCircle,
  Loader2,
  Sparkles,
  Ban,
  Info,
} from 'lucide-react';
import { cn, getRiskColor, getThreatBadgeClasses } from '@/lib/utils';
import { analyzeSms, type SmsAnalysisResult } from '@/lib/analyzers/smsAnalyzer';
import { useScanStore } from '@/lib/stores/scanStore';

const SAMPLE_MESSAGES = [
  {
    label: 'Banking',
    color: 'from-red-500/20 to-red-600/10 border-red-500/30 text-red-300',
    message:
      'ALERT: Unusual activity detected on your account ending in 4829. Verify immediately: http://bank-verify.co/secure',
  },
  {
    label: 'Delivery',
    color: 'from-amber-500/20 to-amber-600/10 border-amber-500/30 text-amber-300',
    message:
      'Your package #US9834 is held at customs. Pay $1.99 fee to release: http://usps-delivery.track.com/pay',
  },
  {
    label: 'OTP',
    color: 'from-blue-500/20 to-blue-600/10 border-blue-500/30 text-blue-300',
    message:
      'Your OTP code is 847291. If you did not request this, someone may be trying to access your account. Call 1-800-555-0123',
  },
  {
    label: 'Prize',
    color: 'from-purple-500/20 to-purple-600/10 border-purple-500/30 text-purple-300',
    message:
      'CONGRATULATIONS! You have won $1,000,000 in the International Lottery! Claim now: http://prize-claim.win/collect',
  },
];

export default function SmsScanner() {
  const [message, setMessage] = useState('');
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<SmsAnalysisResult | null>(null);
  const [showBubble, setShowBubble] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const addScan = useScanStore((s) => s.addScan);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [showBubble, scanning]);

  const handleScan = async () => {
    if (!message.trim() || scanning) return;
    setResult(null);
    setShowBubble(true);
    setScanning(true);

    try {
      const analysis = await analyzeSms(message.trim());
      setResult(analysis);
      addScan({
        type: 'sms',
        input: message.trim(),
        riskScore: analysis.riskScore,
        threatLevel: analysis.threatLevel,
        confidence: analysis.confidence,
        category: analysis.category,
        findings: analysis.findings,
        recommendations: analysis.recommendations,
      });
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 300);
    } catch {
      // handle error silently
    } finally {
      setScanning(false);
    }
  };

  const handleSampleClick = (msg: string) => {
    setMessage(msg);
    setShowBubble(false);
    setResult(null);
  };

  const highlightSuspicious = (text: string, segments: { text: string; reason: string }[]) => {
    if (!segments.length) return <span>{text}</span>;

    let lastIndex = 0;
    const parts: React.ReactNode[] = [];
    const sortedSegments = [...segments].sort((a, b) => {
      const aIdx = text.indexOf(a.text);
      const bIdx = text.indexOf(b.text);
      return aIdx - bIdx;
    });

    sortedSegments.forEach((seg, i) => {
      const idx = text.indexOf(seg.text, lastIndex);
      if (idx === -1) return;

      if (idx > lastIndex) {
        parts.push(<span key={`t-${i}`}>{text.slice(lastIndex, idx)}</span>);
      }
      parts.push(
        <span
          key={`h-${i}`}
          className="relative inline-block bg-red-500/20 text-red-300 border-b-2 border-red-500 px-0.5 rounded-sm cursor-help"
          title={seg.reason}
        >
          {seg.text}
        </span>
      );
      lastIndex = idx + seg.text.length;
    });

    if (lastIndex < text.length) {
      parts.push(<span key="end">{text.slice(lastIndex)}</span>);
    }

    return <>{parts}</>;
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
          <div className="p-2 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/10 border border-green-500/20">
            <MessageSquare className="w-6 h-6 text-green-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">SMS Threat Scanner</h1>
            <p className="text-sm text-slate-400">
              Analyze SMS messages for phishing, scam, and social engineering threats
            </p>
          </div>
        </div>
      </motion.div>

      {/* Sample chips */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="flex flex-wrap gap-2"
      >
        <span className="text-xs text-slate-500 self-center mr-1">Try a sample:</span>
        {SAMPLE_MESSAGES.map((s) => (
          <button
            key={s.label}
            onClick={() => handleSampleClick(s.message)}
            className={cn(
              'px-3 py-1.5 text-xs font-medium rounded-full border bg-gradient-to-r transition-all duration-200',
              'hover:scale-105 hover:shadow-lg cursor-pointer',
              s.color
            )}
          >
            {s.label}
          </button>
        ))}
      </motion.div>

      {/* Phone mockup + results side by side on large screens */}
      <div className="flex flex-col items-center gap-8">
        {/* Phone mockup */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="w-full max-w-sm"
        >
          <div className="rounded-[2.5rem] bg-white/[0.03] backdrop-blur-xl border border-white/10 overflow-hidden shadow-2xl shadow-black/40">
            {/* Phone notch */}
            <div className="flex items-center justify-center pt-3 pb-2">
              <div className="w-28 h-6 bg-black rounded-full flex items-center justify-center gap-2">
                <div className="w-2 h-2 rounded-full bg-slate-700" />
                <div className="w-12 h-2 rounded-full bg-slate-800" />
              </div>
            </div>

            {/* Phone header */}
            <div className="px-6 py-3 border-b border-white/5 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center">
                <MessageSquare className="w-4 h-4 text-slate-300" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">Unknown Sender</p>
                <p className="text-[10px] text-slate-500">SMS Message</p>
              </div>
              <div className="ml-auto">
                <ShieldAlert className="w-4 h-4 text-slate-500" />
              </div>
            </div>

            {/* Chat area */}
            <div className="px-4 py-4 min-h-[260px] max-h-[320px] overflow-y-auto space-y-3 bg-gradient-to-b from-transparent to-black/20">
              <AnimatePresence>
                {showBubble && message && (
                  <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                    className="flex justify-start"
                  >
                    <div className="max-w-[85%] px-4 py-3 rounded-2xl rounded-tl-md bg-slate-800/80 border border-white/5">
                      <p className="text-sm text-slate-200 leading-relaxed break-words">
                        {result
                          ? highlightSuspicious(message, result.suspiciousSegments)
                          : message}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-1.5 text-right">
                        {new Date().toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </motion.div>
                )}

                {scanning && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex justify-end"
                  >
                    <div className="px-4 py-3 rounded-2xl rounded-tr-md bg-blue-500/10 border border-blue-500/20">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
                        <span className="text-xs text-blue-300">Analyzing</span>
                        <span className="flex gap-0.5">
                          {[0, 1, 2].map((i) => (
                            <motion.span
                              key={i}
                              className="w-1.5 h-1.5 rounded-full bg-blue-400"
                              animate={{ opacity: [0.2, 1, 0.2] }}
                              transition={{
                                duration: 1,
                                repeat: Infinity,
                                delay: i * 0.2,
                              }}
                            />
                          ))}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {result && !scanning && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-end"
                  >
                    <div
                      className={cn(
                        'px-4 py-3 rounded-2xl rounded-tr-md border max-w-[85%]',
                        result.riskScore > 60
                          ? 'bg-red-500/10 border-red-500/20'
                          : result.riskScore > 30
                          ? 'bg-amber-500/10 border-amber-500/20'
                          : 'bg-green-500/10 border-green-500/20'
                      )}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        {result.riskScore > 60 ? (
                          <Ban className="w-3.5 h-3.5 text-red-400" />
                        ) : result.riskScore > 30 ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                        ) : (
                          <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                        )}
                        <span
                          className="text-xs font-semibold"
                          style={{ color: getRiskColor(result.riskScore) }}
                        >
                          {result.threatLevel}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Risk Score: {result.riskScore}/100
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={chatEndRef} />
            </div>

            {/* Input area */}
            <div className="px-4 pb-6 pt-3 border-t border-white/5 bg-black/20">
              <div className="flex items-end gap-2">
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type or paste SMS message..."
                  rows={2}
                  className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-sm text-white placeholder-slate-500 resize-none focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/25 transition-all"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleScan();
                    }
                  }}
                />
                <button
                  onClick={handleScan}
                  disabled={!message.trim() || scanning}
                  className={cn(
                    'p-3 rounded-full transition-all duration-200',
                    message.trim() && !scanning
                      ? 'bg-blue-500 hover:bg-blue-600 text-white shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 cursor-pointer'
                      : 'bg-white/5 text-slate-600 cursor-not-allowed'
                  )}
                >
                  {scanning ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Home indicator */}
            <div className="flex justify-center pb-2">
              <div className="w-32 h-1 rounded-full bg-white/10" />
            </div>
          </div>
        </motion.div>

        {/* Results */}
        <AnimatePresence>
          {result && (
            <motion.div
              ref={resultRef}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.5 }}
              className="w-full max-w-3xl space-y-6"
            >
              {/* Risk Score + Category */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Risk Score */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 }}
                  className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 text-center"
                >
                  <p className="text-xs text-slate-400 mb-2 uppercase tracking-wider">
                    Risk Score
                  </p>
                  <motion.p
                    className="text-4xl font-bold"
                    style={{ color: getRiskColor(result.riskScore) }}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', delay: 0.3 }}
                  >
                    {result.riskScore}
                  </motion.p>
                  <p className="text-xs text-slate-500 mt-1">out of 100</p>
                </motion.div>

                {/* Threat Level */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 }}
                  className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 text-center"
                >
                  <p className="text-xs text-slate-400 mb-2 uppercase tracking-wider">
                    Threat Level
                  </p>
                  <span
                    className={cn(
                      'inline-block px-4 py-1.5 text-sm font-semibold rounded-full border',
                      getThreatBadgeClasses(result.threatLevel)
                    )}
                  >
                    {result.threatLevel}
                  </span>
                  <p className="text-xs text-slate-500 mt-2">
                    {result.confidence}% confidence
                  </p>
                </motion.div>

                {/* Scam Category */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 text-center"
                >
                  <p className="text-xs text-slate-400 mb-2 uppercase tracking-wider">
                    Category
                  </p>
                  <span className="inline-block px-4 py-1.5 text-sm font-semibold rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
                    {result.category}
                  </span>
                </motion.div>
              </div>

              {/* AI Findings */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6"
              >
                <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-400" />
                  AI Findings
                </h3>
                <div className="space-y-2">
                  {result.findings.map((finding, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + i * 0.05 }}
                      className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5"
                    >
                      <AlertTriangle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                      <span className="text-sm text-slate-300">{finding}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Recommendations */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6"
              >
                <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                  <Info className="w-4 h-4 text-emerald-400" />
                  Recommendations
                </h3>
                <div className="space-y-2">
                  {result.recommendations.map((rec, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + i * 0.05 }}
                      className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5"
                    >
                      <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                      <span className="text-sm text-slate-300">{rec}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Highlighted message */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6"
              >
                <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-400" />
                  Message Analysis
                </h3>
                <div className="p-4 rounded-xl bg-black/30 border border-white/5">
                  <p className="text-sm text-slate-300 leading-relaxed break-words">
                    {highlightSuspicious(message, result.suspiciousSegments)}
                  </p>
                </div>
                {result.suspiciousSegments.length > 0 && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                    <div className="w-3 h-0.5 bg-red-500 rounded" />
                    <span>Highlighted segments indicate suspicious content</span>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
