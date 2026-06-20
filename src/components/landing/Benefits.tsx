import { motion } from 'framer-motion';
import {
  CheckCircle2,
  ShieldAlert,
  Globe,
  AlertTriangle,
  Lock,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/*  Benefits list                                                      */
/* ------------------------------------------------------------------ */
const benefits = [
  {
    title: 'Prevent Financial Fraud',
    description: 'Stop phishing attacks before they steal your money or compromise bank accounts.',
    icon: CheckCircle2,
  },
  {
    title: 'Protect Personal Data',
    description: 'Keep your credentials and identity safe from sophisticated attackers.',
    icon: CheckCircle2,
  },
  {
    title: 'Reduce Cyber Risks',
    description: 'Proactively identify and mitigate security threats across your organization.',
    icon: CheckCircle2,
  },
  {
    title: 'Real-Time Detection',
    description: 'Instant analysis with sub-second threat identification and response.',
    icon: CheckCircle2,
  },
];

/* ------------------------------------------------------------------ */
/*  Mock scan indicators                                               */
/* ------------------------------------------------------------------ */
const indicators = [
  { label: 'SSL Certificate', status: 'valid', color: '#22C55E' },
  { label: 'Domain Age', status: '2 days', color: '#EF4444' },
  { label: 'Phishing DB', status: 'flagged', color: '#EF4444' },
  { label: 'Content Analysis', status: 'suspicious', color: '#F59E0B' },
  { label: 'Redirect Chain', status: '3 hops', color: '#F59E0B' },
];

/* ------------------------------------------------------------------ */
/*  Animation variants                                                 */
/* ------------------------------------------------------------------ */
const listVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

const itemVariants = {
  hidden: { opacity: 0, x: 30 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

/* ================================================================== */
/*  ANIMATED RISK RING                                                 */
/* ================================================================== */
function RiskRing() {
  const score = 87;
  const circumference = 2 * Math.PI * 54;
  const filled = (score / 100) * circumference;

  return (
    <div className="relative w-36 h-36 mx-auto">
      <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
        {/* Background ring */}
        <circle
          cx="60"
          cy="60"
          r="54"
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="8"
        />
        {/* Score ring */}
        <motion.circle
          cx="60"
          cy="60"
          r="54"
          fill="none"
          stroke="url(#riskGrad)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          whileInView={{ strokeDashoffset: circumference - filled }}
          viewport={{ once: true }}
          transition={{ duration: 1.8, delay: 0.6, ease: 'easeOut' }}
        />
        <defs>
          <linearGradient id="riskGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#F97316" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          className="text-3xl font-bold text-white"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 1 }}
        >
          {score}
        </motion.span>
        <span className="text-xs text-red-400 font-medium">High Risk</span>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  BENEFITS COMPONENT                                                 */
/* ================================================================== */
export default function Benefits() {
  return (
    <section className="relative py-24 lg:py-32 overflow-hidden">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <motion.div
          className="text-center max-w-2xl mx-auto mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block text-sm font-semibold tracking-widest uppercase text-blue-400 mb-4">
            Benefits
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
            <span className="bg-gradient-to-r from-white via-blue-100 to-blue-400 bg-clip-text text-transparent">
              Why Choose PhishGuard
            </span>
          </h2>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* ---- Left: Animated mock scan card ---- */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7 }}
          >
            <div
              className={cn(
                'relative rounded-2xl overflow-hidden',
                'bg-white/5 backdrop-blur-xl border border-white/10',
                'p-6 sm:p-8'
              )}
            >
              {/* Card header */}
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center">
                  <ShieldAlert className="w-4 h-4 text-red-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Scan Result</p>
                  <p className="text-xs text-slate-500">phishing-example.com</p>
                </div>
                <span className="ml-auto px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20">
                  High Risk
                </span>
              </div>

              {/* Risk ring */}
              <RiskRing />

              {/* Indicators */}
              <div className="mt-6 space-y-3">
                {indicators.map((ind, i) => (
                  <motion.div
                    key={ind.label}
                    className="flex items-center justify-between text-sm"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 1.2 + i * 0.1, duration: 0.4 }}
                  >
                    <div className="flex items-center gap-2">
                      {ind.color === '#22C55E' ? (
                        <Lock className="w-3.5 h-3.5 text-green-400" />
                      ) : ind.color === '#EF4444' ? (
                        <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                      ) : (
                        <Globe className="w-3.5 h-3.5 text-yellow-400" />
                      )}
                      <span className="text-slate-400">{ind.label}</span>
                    </div>
                    <span className="font-medium" style={{ color: ind.color }}>
                      {ind.status}
                    </span>
                  </motion.div>
                ))}
              </div>

              {/* Subtle grid pattern */}
              <div className="absolute inset-0 card-grid-pattern pointer-events-none opacity-30" />
            </div>
          </motion.div>

          {/* ---- Right: Benefits list ---- */}
          <motion.div
            className="space-y-6"
            variants={listVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            {benefits.map((b) => (
              <motion.div
                key={b.title}
                variants={itemVariants}
                className="flex gap-4 group"
              >
                <div className="mt-1 flex-shrink-0 w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center group-hover:bg-green-500/20 transition-colors">
                  <b.icon className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">{b.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{b.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
