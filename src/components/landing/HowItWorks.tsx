import { motion } from 'framer-motion';
import { Upload, Cpu, Search, BarChart3, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/*  Steps data                                                         */
/* ------------------------------------------------------------------ */
const steps = [
  {
    icon: Upload,
    title: 'Submit Content',
    description: 'Paste a URL, email, SMS, or website for analysis.',
    color: '#3B82F6',
  },
  {
    icon: Cpu,
    title: 'AI Analysis',
    description: 'Our multi-layer AI engine processes the content.',
    color: '#8B5CF6',
  },
  {
    icon: Search,
    title: 'Threat Detection',
    description: 'Advanced algorithms detect phishing indicators.',
    color: '#F59E0B',
  },
  {
    icon: BarChart3,
    title: 'Risk Scoring',
    description: 'Receive a detailed risk score with confidence levels.',
    color: '#EF4444',
  },
  {
    icon: ShieldCheck,
    title: 'Get Protected',
    description: 'Follow recommendations to stay safe online.',
    color: '#22C55E',
  },
];

/* ------------------------------------------------------------------ */
/*  Animation variants                                                 */
/* ------------------------------------------------------------------ */
const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.18 } },
};

const stepVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.9 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

/* ================================================================== */
/*  HOW IT WORKS COMPONENT                                             */
/* ================================================================== */
export default function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-24 lg:py-32 overflow-hidden">
      {/* Background accents */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-600/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <motion.div
          className="text-center max-w-2xl mx-auto mb-20"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block text-sm font-semibold tracking-widest uppercase text-blue-400 mb-4">
            How It Works
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
            <span className="bg-gradient-to-r from-white via-blue-100 to-blue-400 bg-clip-text text-transparent">
              How PhishGuard Works
            </span>
          </h2>
          <p className="mt-4 text-slate-400 text-lg leading-relaxed">
            From submission to protection in seconds — powered by cutting-edge AI.
          </p>
        </motion.div>

        {/* Timeline */}
        <motion.div
          className="relative"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          {/* Connecting gradient line (desktop) */}
          <div className="hidden lg:block absolute top-[52px] left-[10%] right-[10%] h-[2px]">
            <motion.div
              className="h-full w-full"
              style={{
                background:
                  'linear-gradient(90deg, #3B82F6, #8B5CF6, #F59E0B, #EF4444, #22C55E)',
              }}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, delay: 0.3, ease: 'easeOut' }}
            />
          </div>

          {/* Steps grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-4">
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                variants={stepVariants}
                className="flex flex-col items-center text-center"
              >
                {/* Number + icon container */}
                <div className="relative mb-6">
                  {/* Gradient circle bg */}
                  <motion.div
                    className="w-[104px] h-[104px] rounded-full flex items-center justify-center"
                    style={{
                      background: `radial-gradient(circle, ${step.color}15 0%, transparent 70%)`,
                      border: `2px solid ${step.color}30`,
                    }}
                    whileHover={{
                      scale: 1.1,
                      boxShadow: `0 0 30px ${step.color}30`,
                    }}
                    transition={{ duration: 0.3 }}
                  >
                    <div
                      className={cn(
                        'w-16 h-16 rounded-full flex items-center justify-center',
                        'bg-white/5 backdrop-blur-xl border border-white/10'
                      )}
                    >
                      <step.icon className="w-7 h-7" style={{ color: step.color }} />
                    </div>
                  </motion.div>

                  {/* Step number badge */}
                  <div
                    className={cn(
                      'absolute -top-1 -right-1 w-7 h-7 rounded-full',
                      'flex items-center justify-center text-xs font-bold text-white'
                    )}
                    style={{
                      background: `linear-gradient(135deg, ${step.color}, ${step.color}CC)`,
                      boxShadow: `0 0 12px ${step.color}50`,
                    }}
                  >
                    {i + 1}
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-base font-semibold text-white mb-2">{step.title}</h3>

                {/* Description */}
                <p className="text-sm text-slate-400 leading-relaxed max-w-[200px]">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
