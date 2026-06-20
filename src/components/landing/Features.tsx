import { motion } from 'framer-motion';
import {
  Link as LinkIcon,
  Mail,
  MessageSquare,
  Globe,
  Brain,
  Shield,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/*  Feature data                                                       */
/* ------------------------------------------------------------------ */
const features = [
  {
    icon: LinkIcon,
    title: 'URL Scanner',
    description:
      'Analyze suspicious URLs for phishing indicators, domain reputation, and SSL validation.',
    color: '#3B82F6',
    bg: 'rgba(59,130,246,0.1)',
  },
  {
    icon: Mail,
    title: 'Email Scanner',
    description:
      'Detect phishing emails using NLP analysis of content, headers, and sender reputation.',
    color: '#8B5CF6',
    bg: 'rgba(139,92,246,0.1)',
  },
  {
    icon: MessageSquare,
    title: 'SMS Scanner',
    description:
      'Identify SMS scams including banking fraud, delivery scams, and OTP theft attempts.',
    color: '#22C55E',
    bg: 'rgba(34,197,94,0.1)',
  },
  {
    icon: Globe,
    title: 'Website Analysis',
    description:
      'Deep analysis of website content, forms, scripts, and brand impersonation patterns.',
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.1)',
  },
  {
    icon: Brain,
    title: 'AI Recommendations',
    description:
      'Get AI-powered security recommendations and actionable threat explanations.',
    color: '#EC4899',
    bg: 'rgba(236,72,153,0.1)',
  },
  {
    icon: Shield,
    title: 'Threat Intelligence',
    description:
      'Access real-time threat feeds from OpenPhish, PhishTank, and VirusTotal.',
    color: '#EF4444',
    bg: 'rgba(239,68,68,0.1)',
  },
];

/* ------------------------------------------------------------------ */
/*  Animation variants                                                 */
/* ------------------------------------------------------------------ */
const sectionVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

/* ================================================================== */
/*  FEATURES COMPONENT                                                 */
/* ================================================================== */
export default function Features() {
  return (
    <section id="features" className="relative py-24 lg:py-32">
      {/* subtle background glow */}
      <div className="absolute inset-0 gradient-radial-blue opacity-40 pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <motion.div
          className="text-center max-w-2xl mx-auto mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
        >
          <motion.span
            className="inline-block text-sm font-semibold tracking-widest uppercase text-blue-400 mb-4"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Features
          </motion.span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
            <span className="bg-gradient-to-r from-white via-blue-100 to-blue-400 bg-clip-text text-transparent">
              Comprehensive Threat Detection
            </span>
          </h2>
          <p className="mt-4 text-slate-400 text-lg leading-relaxed">
            A complete suite of AI-powered tools to defend against every type of
            phishing attack.
          </p>
        </motion.div>

        {/* Feature cards grid */}
        <motion.div
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
        >
          {features.map((f) => (
            <motion.div
              key={f.title}
              variants={cardVariants}
              whileHover={{
                y: -6,
                boxShadow: `0 0 30px ${f.color}20, 0 20px 50px rgba(0,0,0,0.3)`,
                borderColor: `${f.color}30`,
              }}
              className={cn(
                'group relative p-6 rounded-2xl cursor-default',
                'bg-white/5 backdrop-blur-xl border border-white/10',
                'transition-colors duration-300'
              )}
            >
              {/* Hover glow */}
              <div
                className="absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{
                  background: `radial-gradient(400px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), ${f.color}08, transparent 60%)`,
                }}
              />

              {/* Icon */}
              <div
                className="relative w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                style={{ background: f.bg }}
              >
                <f.icon className="w-6 h-6" style={{ color: f.color }} />
              </div>

              {/* Title */}
              <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>

              {/* Description */}
              <p className="text-sm text-slate-400 leading-relaxed">{f.description}</p>

              {/* Bottom gradient accent */}
              <div
                className="absolute bottom-0 left-6 right-6 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{
                  background: `linear-gradient(90deg, transparent, ${f.color}60, transparent)`,
                }}
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
