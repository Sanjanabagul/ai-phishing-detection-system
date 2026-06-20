import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ThreatDot {
  id: number;
  x: number;
  y: number;
  severity: 'critical' | 'high' | 'medium' | 'low';
  ring: number; // 1-4 from center
}

const severityColors: Record<string, string> = {
  critical: '#EF4444',
  high: '#F97316',
  medium: '#F59E0B',
  low: '#22C55E',
};

const severityLabels: { key: string; color: string; label: string }[] = [
  { key: 'critical', color: '#EF4444', label: 'Critical' },
  { key: 'high', color: '#F97316', label: 'High' },
  { key: 'medium', color: '#F59E0B', label: 'Medium' },
  { key: 'low', color: '#22C55E', label: 'Low' },
];

function generateDots(): ThreatDot[] {
  const severities: ThreatDot['severity'][] = [
    'critical',
    'high',
    'high',
    'medium',
    'medium',
    'medium',
    'low',
    'low',
    'low',
    'low',
    'low',
    'low',
  ];
  const cx = 150;
  const cy = 150;

  return severities.map((severity, i) => {
    const ring =
      severity === 'critical'
        ? 1
        : severity === 'high'
        ? 2
        : severity === 'medium'
        ? 3
        : 4;
    const radiusBase = ring * 30;
    const angle = (Math.PI * 2 * i) / severities.length + Math.random() * 0.8;
    const r = radiusBase + (Math.random() - 0.5) * 20;
    return {
      id: i,
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      severity,
      ring,
    };
  });
}

export function ThreatRadar() {
  const dots = useMemo(() => generateDots(), []);
  const cx = 150;
  const cy = 150;
  const rings = [30, 60, 90, 120];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.35 }}
      className={cn(
        'rounded-2xl p-6 h-full',
        'bg-white/[0.04] backdrop-blur-xl border border-white/[0.06]'
      )}
    >
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-white">Threat Radar</h3>
        <p className="text-sm text-slate-400 mt-0.5">
          Active threat visualization
        </p>
      </div>

      <div className="flex justify-center">
        <svg
          viewBox="0 0 300 300"
          className="w-full max-w-[280px] aspect-square"
        >
          {/* Concentric circles */}
          {rings.map((r) => (
            <circle
              key={r}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth={1}
            />
          ))}

          {/* Cross-hair grid lines */}
          <line
            x1={cx}
            y1={cy - 125}
            x2={cx}
            y2={cy + 125}
            stroke="rgba(255,255,255,0.04)"
            strokeWidth={1}
          />
          <line
            x1={cx - 125}
            y1={cy}
            x2={cx + 125}
            y2={cy}
            stroke="rgba(255,255,255,0.04)"
            strokeWidth={1}
          />
          <line
            x1={cx - 88}
            y1={cy - 88}
            x2={cx + 88}
            y2={cy + 88}
            stroke="rgba(255,255,255,0.03)"
            strokeWidth={1}
          />
          <line
            x1={cx + 88}
            y1={cy - 88}
            x2={cx - 88}
            y2={cy + 88}
            stroke="rgba(255,255,255,0.03)"
            strokeWidth={1}
          />

          {/* Sweep line (rotating) */}
          <motion.line
            x1={cx}
            y1={cy}
            x2={cx}
            y2={cy - 125}
            stroke="rgba(59,130,246,0.6)"
            strokeWidth={1.5}
            style={{ transformOrigin: `${cx}px ${cy}px` }}
            animate={{ rotate: 360 }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: 'linear',
            }}
          />

          {/* Sweep gradient cone */}
          <defs>
            <linearGradient
              id="sweepGrad"
              gradientTransform="rotate(90)"
            >
              <stop offset="0%" stopColor="rgba(59,130,246,0.12)" />
              <stop offset="100%" stopColor="rgba(59,130,246,0)" />
            </linearGradient>
          </defs>
          <motion.path
            d={`M ${cx} ${cy} L ${cx} ${cy - 125} A 125 125 0 0 1 ${cx + 88} ${cy - 88} Z`}
            fill="url(#sweepGrad)"
            style={{ transformOrigin: `${cx}px ${cy}px` }}
            animate={{ rotate: 360 }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: 'linear',
            }}
          />

          {/* Threat dots */}
          {dots.map((dot) => (
            <g key={dot.id}>
              {/* Glow */}
              <motion.circle
                cx={dot.x}
                cy={dot.y}
                r={6}
                fill={severityColors[dot.severity]}
                opacity={0.15}
                animate={{
                  r: [6, 10, 6],
                  opacity: [0.15, 0.3, 0.15],
                }}
                transition={{
                  duration: 2 + Math.random() * 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: Math.random() * 2,
                }}
              />
              {/* Dot */}
              <motion.circle
                cx={dot.x}
                cy={dot.y}
                r={3}
                fill={severityColors[dot.severity]}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  delay: 0.5 + dot.id * 0.1,
                  type: 'spring',
                  stiffness: 300,
                }}
              />
            </g>
          ))}

          {/* Center dot */}
          <circle cx={cx} cy={cy} r={4} fill="#3B82F6" />
          <motion.circle
            cx={cx}
            cy={cy}
            r={8}
            fill="none"
            stroke="#3B82F6"
            strokeWidth={1}
            opacity={0.3}
            animate={{ r: [8, 14, 8], opacity: [0.3, 0, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </svg>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 mt-4 flex-wrap">
        {severityLabels.map((s) => (
          <div key={s.key} className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: s.color }}
            />
            <span className="text-xs text-slate-400">{s.label}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
