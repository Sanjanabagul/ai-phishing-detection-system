import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

type BadgeVariant = 'safe' | 'low' | 'medium' | 'high' | 'critical' | 'info';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant: BadgeVariant;
  children: React.ReactNode;
}

const variantStyles: Record<
  BadgeVariant,
  { bg: string; text: string; dot: string; glow: string }
> = {
  safe: {
    bg: 'bg-green-500/10 border-green-500/20',
    text: 'text-green-400',
    dot: 'bg-green-400',
    glow: 'shadow-[0_0_8px_rgba(34,197,94,0.3)]',
  },
  low: {
    bg: 'bg-emerald-500/10 border-emerald-500/20',
    text: 'text-emerald-400',
    dot: 'bg-emerald-400',
    glow: 'shadow-[0_0_8px_rgba(52,211,153,0.3)]',
  },
  medium: {
    bg: 'bg-yellow-500/10 border-yellow-500/20',
    text: 'text-yellow-400',
    dot: 'bg-yellow-400',
    glow: 'shadow-[0_0_8px_rgba(245,158,11,0.3)]',
  },
  high: {
    bg: 'bg-orange-500/10 border-orange-500/20',
    text: 'text-orange-400',
    dot: 'bg-orange-400',
    glow: 'shadow-[0_0_8px_rgba(249,115,22,0.3)]',
  },
  critical: {
    bg: 'bg-red-500/10 border-red-500/20',
    text: 'text-red-400',
    dot: 'bg-red-400',
    glow: 'shadow-[0_0_8px_rgba(239,68,68,0.4)]',
  },
  info: {
    bg: 'bg-blue-500/10 border-blue-500/20',
    text: 'text-blue-400',
    dot: 'bg-blue-400',
    glow: 'shadow-[0_0_8px_rgba(59,130,246,0.3)]',
  },
};

const Badge: React.FC<BadgeProps> = ({ variant, className, children, ...props }) => {
  const styles = variantStyles[variant];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5',
        'px-2.5 py-1 rounded-full text-xs font-medium',
        'border backdrop-blur-sm',
        styles.bg,
        styles.text,
        styles.glow,
        className,
      )}
      {...props}
    >
      {variant === 'critical' ? (
        <motion.span
          className={cn('h-1.5 w-1.5 rounded-full shrink-0', styles.dot)}
          animate={{ opacity: [1, 0.3, 1], scale: [1, 1.3, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      ) : (
        <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', styles.dot)} />
      )}
      {children}
    </span>
  );
};

Badge.displayName = 'Badge';

export { Badge, type BadgeProps, type BadgeVariant };
