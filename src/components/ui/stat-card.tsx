import React from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { TrendingUp, TrendingDown, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: number;
  change?: number;
  icon: LucideIcon;
  trend?: 'up' | 'down';
  color?: 'blue' | 'green' | 'red' | 'yellow' | 'purple';
  prefix?: string;
  suffix?: string;
  sparklineData?: number[];
  className?: string;
}

const colorMap = {
  blue: {
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
    text: 'text-blue-400',
    icon: 'text-blue-400',
    glow: 'group-hover:shadow-[0_0_30px_rgba(59,130,246,0.15)]',
    sparkline: '#3B82F6',
  },
  green: {
    bg: 'bg-green-500/10',
    border: 'border-green-500/20',
    text: 'text-green-400',
    icon: 'text-green-400',
    glow: 'group-hover:shadow-[0_0_30px_rgba(34,197,94,0.15)]',
    sparkline: '#22C55E',
  },
  red: {
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    text: 'text-red-400',
    icon: 'text-red-400',
    glow: 'group-hover:shadow-[0_0_30px_rgba(239,68,68,0.15)]',
    sparkline: '#EF4444',
  },
  yellow: {
    bg: 'bg-yellow-500/10',
    border: 'border-yellow-500/20',
    text: 'text-yellow-400',
    icon: 'text-yellow-400',
    glow: 'group-hover:shadow-[0_0_30px_rgba(245,158,11,0.15)]',
    sparkline: '#F59E0B',
  },
  purple: {
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/20',
    text: 'text-purple-400',
    icon: 'text-purple-400',
    glow: 'group-hover:shadow-[0_0_30px_rgba(168,85,247,0.15)]',
    sparkline: '#A855F7',
  },
};

const Sparkline: React.FC<{ data: number[]; color: string }> = ({ data, color }) => {
  if (data.length < 2) return null;

  const width = 80;
  const height = 28;
  const padding = 2;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data.map((v, i) => ({
    x: padding + (i / (data.length - 1)) * (width - padding * 2),
    y: padding + (1 - (v - min) / range) * (height - padding * 2),
  }));

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const area = `${line} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;

  return (
    <svg width={width} height={height} className="opacity-60">
      <defs>
        <linearGradient id={`spark-fill-${color}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.3} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#spark-fill-${color})`} />
      <path d={line} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const AnimatedCounter: React.FC<{
  value: number;
  prefix?: string;
  suffix?: string;
}> = ({ value, prefix = '', suffix = '' }) => {
  const motionVal = useMotionValue(0);
  const spring = useSpring(motionVal, { stiffness: 60, damping: 20 });
  const display = useTransform(spring, (v) => {
    const rounded = Math.round(v);
    if (rounded >= 1_000_000) return `${(rounded / 1_000_000).toFixed(1)}M`;
    if (rounded >= 1_000) return `${(rounded / 1_000).toFixed(1)}K`;
    return rounded.toLocaleString();
  });

  React.useEffect(() => {
    motionVal.set(value);
  }, [value, motionVal]);

  return (
    <span className="text-2xl font-bold text-white tabular-nums">
      {prefix}
      <motion.span>{display}</motion.span>
      {suffix}
    </span>
  );
};

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  icon: Icon,
  trend,
  color = 'blue',
  prefix,
  suffix,
  sparklineData,
  className,
}) => {
  const c = colorMap[color];
  const defaultSparkline = sparklineData ?? [
    value * 0.6, value * 0.7, value * 0.55,
    value * 0.8, value * 0.75, value * 0.9,
    value * 0.85, value,
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -2 }}
      className={cn(
        'group relative overflow-hidden rounded-2xl',
        'bg-white/5 backdrop-blur-xl',
        'border border-white/10',
        'p-5 cursor-pointer',
        'transition-all duration-300',
        'hover:bg-white/[0.08] hover:border-white/15',
        c.glow,
        className,
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            {title}
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <AnimatedCounter value={value} prefix={prefix} suffix={suffix} />
          </div>
          {typeof change === 'number' && trend && (
            <div className="flex items-center gap-1 mt-1.5">
              {trend === 'up' ? (
                <TrendingUp className="h-3 w-3 text-green-400" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-400" />
              )}
              <span
                className={cn(
                  'text-xs font-medium',
                  trend === 'up' ? 'text-green-400' : 'text-red-400',
                )}
              >
                {change > 0 ? '+' : ''}{change}%
              </span>
              <span className="text-xs text-slate-500">vs last week</span>
            </div>
          )}
        </div>

        <div className="flex flex-col items-end gap-2">
          <div
            className={cn(
              'flex items-center justify-center',
              'h-10 w-10 rounded-xl',
              c.bg, 'border', c.border,
            )}
          >
            <Icon className={cn('h-5 w-5', c.icon)} />
          </div>
          <Sparkline data={defaultSparkline} color={c.sparkline} />
        </div>
      </div>

      <div
        className={cn(
          'absolute -top-12 -right-12 h-24 w-24 rounded-full opacity-0',
          'group-hover:opacity-100 transition-opacity duration-500',
          'blur-2xl', c.bg,
        )}
      />
    </motion.div>
  );
};

StatCard.displayName = 'StatCard';

export { StatCard, type StatCardProps };
