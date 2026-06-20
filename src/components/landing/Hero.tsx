import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Shield, Eye, Fingerprint, ArrowRight, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';

/* ------------------------------------------------------------------ */
/*  Counter hook                                                       */
/* ------------------------------------------------------------------ */
function useCountUp(target: number, duration = 2000, start = false) {
  const [value, setValue] = useState(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (!start) return;
    const startTime = performance.now();
    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.floor(eased * target));
      if (progress < 1) rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration, start]);

  return value;
}

/* ------------------------------------------------------------------ */
/*  Floating particles                                                 */
/* ------------------------------------------------------------------ */
const particles = Array.from({ length: 7 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: Math.random() * 4 + 2,
  delay: Math.random() * 4,
  duration: Math.random() * 6 + 6,
}));

/* ------------------------------------------------------------------ */
/*  Staggered headline                                                 */
/* ------------------------------------------------------------------ */
const headlineWords = 'Protect Yourself From Phishing Attacks Before They Happen'.split(' ');

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const wordVariants = {
  hidden: { opacity: 0, y: 30, filter: 'blur(8px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

/* ------------------------------------------------------------------ */
/*  Stats config                                                       */
/* ------------------------------------------------------------------ */
const stats = [
  { label: 'Scans', value: 50000, suffix: '+', display: '50K+' },
  { label: 'Accuracy', value: 99.7, suffix: '%', display: '99.7%' },
  { label: 'Users', value: 10000, suffix: '+', display: '10K+' },
  { label: 'Protection', value: 24, suffix: '/7', display: '24/7' },
];

/* ------------------------------------------------------------------ */
/*  Floating icons around shield                                       */
/* ------------------------------------------------------------------ */
const floatingIcons = [
  { Icon: Lock, angle: -40, distance: 130, delay: 0, color: '#60A5FA' },
  { Icon: Shield, angle: 30, distance: 140, delay: 0.3, color: '#3B82F6' },
  { Icon: Eye, angle: 140, distance: 125, delay: 0.6, color: '#818CF8' },
  { Icon: Fingerprint, angle: 210, distance: 135, delay: 0.9, color: '#22D3EE' },
];

/* ================================================================== */
/*  HERO COMPONENT                                                     */
/* ================================================================== */
export default function Hero() {
  const [statsVisible, setStatsVisible] = useState(false);

  const scans = useCountUp(50, 2200, statsVisible);
  const accuracy = useCountUp(997, 2200, statsVisible);
  const users = useCountUp(10, 2200, statsVisible);
  const protection = useCountUp(24, 1600, statsVisible);

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* ---- Gradient mesh background ---- */}
      <div className="absolute inset-0 gradient-mesh" />
      <div className="absolute inset-0 noise" />

      {/* ---- Floating particles ---- */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            background: 'radial-gradient(circle, rgba(96,165,250,0.8) 0%, transparent 70%)',
            boxShadow: '0 0 8px rgba(96,165,250,0.4)',
          }}
          animate={{
            y: [0, -30, 10, -20, 0],
            x: [0, 15, -10, 5, 0],
            opacity: [0.3, 0.8, 0.5, 0.7, 0.3],
            scale: [1, 1.3, 0.8, 1.1, 1],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* ---- Content ---- */}
      <div className="relative z-10 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-20 lg:py-0">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          {/* ---- Left column – text ---- */}
          <div className="space-y-8">
            {/* Headline */}
            <motion.h1
              className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-extrabold leading-[1.08] tracking-tight"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {headlineWords.map((word, i) => (
                <motion.span
                  key={i}
                  variants={wordVariants}
                  className={cn(
                    'inline-block mr-[0.3em]',
                    ['Phishing', 'Attacks'].includes(word) &&
                      'bg-gradient-to-r from-blue-400 via-blue-500 to-cyan-400 bg-clip-text text-transparent'
                  )}
                >
                  {word}
                </motion.span>
              ))}
            </motion.h1>

            {/* Sub-headline */}
            <motion.p
              className="text-lg sm:text-xl text-slate-400 max-w-xl leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.6 }}
            >
              AI-powered threat detection for URLs, emails, SMS messages, and
              websites in real time.
            </motion.p>

            {/* Buttons */}
            <motion.div
              className="flex flex-wrap gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1, duration: 0.6 }}
            >
              <Link to="/login">
                <motion.button
                  whileHover={{ scale: 1.04, boxShadow: '0 0 30px rgba(59,130,246,0.5)' }}
                  whileTap={{ scale: 0.97 }}
                  className={cn(
                    'relative group px-8 py-4 rounded-xl font-semibold text-white',
                    'bg-gradient-to-r from-blue-600 to-blue-500',
                    'shadow-[0_0_20px_rgba(59,130,246,0.35)]',
                    'transition-shadow duration-300',
                    'flex items-center gap-2'
                  )}
                >
                  Start Scanning
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  {/* shimmer overlay */}
                  <span className="absolute inset-0 rounded-xl overflow-hidden">
                    <span className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                  </span>
                </motion.button>
              </Link>

              <motion.button
                whileHover={{ scale: 1.04, borderColor: 'rgba(255,255,255,0.25)' }}
                whileTap={{ scale: 0.97 }}
                className={cn(
                  'px-8 py-4 rounded-xl font-semibold',
                  'border border-white/10 text-slate-300',
                  'hover:bg-white/5 transition-colors duration-300',
                  'flex items-center gap-2'
                )}
              >
                <Play className="w-4 h-4" />
                Watch Demo
              </motion.button>
            </motion.div>

            {/* Stats bar */}
            <motion.div
              className={cn(
                'flex flex-wrap gap-6 sm:gap-8 pt-4',
                'border-t border-white/5 mt-2'
              )}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.4, duration: 0.6 }}
              onAnimationComplete={() => setStatsVisible(true)}
            >
              {stats.map((s, i) => (
                <div key={i} className="text-center sm:text-left">
                  <p className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                    {i === 0
                      ? `${scans}K+`
                      : i === 1
                      ? `${(accuracy / 10).toFixed(1)}%`
                      : i === 2
                      ? `${users}K+`
                      : `${protection}/7`}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-medium">
                    {s.label}
                  </p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* ---- Right column – shield graphic ---- */}
          <motion.div
            className="relative flex items-center justify-center"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.9, ease: 'easeOut' }}
          >
            {/* Pulsing glow rings */}
            {[0, 1, 2].map((r) => (
              <motion.div
                key={r}
                className="absolute rounded-full border border-blue-500/20"
                style={{
                  width: 220 + r * 70,
                  height: 220 + r * 70,
                }}
                animate={{
                  scale: [1, 1.06, 1],
                  opacity: [0.25 - r * 0.06, 0.45 - r * 0.08, 0.25 - r * 0.06],
                }}
                transition={{
                  duration: 3 + r * 0.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: r * 0.6,
                }}
              />
            ))}

            {/* Shield SVG */}
            <motion.div
              className="relative z-10"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <svg
                width="180"
                height="210"
                viewBox="0 0 180 210"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="drop-shadow-[0_0_40px_rgba(59,130,246,0.4)]"
              >
                <defs>
                  <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#2563EB" />
                    <stop offset="50%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#60A5FA" />
                  </linearGradient>
                  <linearGradient id="shieldInner" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.12)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0.02)" />
                  </linearGradient>
                </defs>
                {/* Outer shield */}
                <path
                  d="M90 8 L168 50 V130 C168 170 130 198 90 208 C50 198 12 170 12 130 V50 Z"
                  fill="url(#shieldGrad)"
                  fillOpacity="0.15"
                  stroke="url(#shieldGrad)"
                  strokeWidth="2"
                />
                {/* Inner shield */}
                <path
                  d="M90 28 L150 60 V128 C150 162 118 185 90 193 C62 185 30 162 30 128 V60 Z"
                  fill="url(#shieldInner)"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="1"
                />
                {/* Check mark */}
                <motion.path
                  d="M62 108 L82 128 L120 82"
                  stroke="#60A5FA"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 1.2, duration: 0.8, ease: 'easeOut' }}
                />
              </svg>

              {/* Scanning line */}
              <div className="absolute inset-0 overflow-hidden" style={{ clipPath: 'polygon(50% 4%, 93% 24%, 93% 62%, 50% 99%, 7% 62%, 7% 24%)' }}>
                <motion.div
                  className="absolute left-0 right-0 h-[2px]"
                  style={{
                    background: 'linear-gradient(90deg, transparent, rgba(96,165,250,0.8), transparent)',
                    boxShadow: '0 0 15px rgba(96,165,250,0.5)',
                  }}
                  animate={{ top: ['0%', '100%', '0%'] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                />
              </div>
            </motion.div>

            {/* Floating icons */}
            {floatingIcons.map(({ Icon, angle, distance, delay, color }, i) => {
              const rad = (angle * Math.PI) / 180;
              const x = Math.cos(rad) * distance;
              const y = Math.sin(rad) * distance;
              return (
                <motion.div
                  key={i}
                  className={cn(
                    'absolute z-20 p-3 rounded-xl',
                    'bg-white/5 backdrop-blur-xl border border-white/10'
                  )}
                  style={{ left: `calc(50% + ${x}px - 22px)`, top: `calc(50% + ${y}px - 22px)` }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1.4 + delay, duration: 0.5, type: 'spring' }}
                >
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{
                      duration: 3 + i * 0.4,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: i * 0.5,
                    }}
                  >
                    <Icon className="w-5 h-5" style={{ color }} />
                  </motion.div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
