import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'children' | 'ref'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: [
    'bg-gradient-to-r from-blue-600 to-blue-400',
    'text-white font-semibold',
    'shadow-lg shadow-blue-500/25',
    'hover:shadow-blue-500/40 hover:shadow-xl',
    'border border-blue-400/20',
  ].join(' '),
  secondary: [
    'bg-white/5 backdrop-blur-xl',
    'text-slate-200',
    'border border-white/10',
    'hover:bg-white/10 hover:border-white/20',
  ].join(' '),
  danger: [
    'bg-gradient-to-r from-red-600 to-red-400',
    'text-white font-semibold',
    'shadow-lg shadow-red-500/25',
    'hover:shadow-red-500/40 hover:shadow-xl',
    'border border-red-400/20',
  ].join(' '),
  ghost: [
    'bg-transparent',
    'text-slate-300',
    'hover:bg-white/5 hover:text-white',
    'border border-transparent',
  ].join(' '),
  outline: [
    'bg-transparent',
    'text-blue-400',
    'border border-blue-500/40',
    'hover:bg-blue-500/10 hover:border-blue-400/60',
  ].join(' '),
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-7 py-3.5 text-base rounded-xl gap-2.5',
};

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      icon,
      children,
      className,
      disabled,
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || loading;

    return (
      <motion.button
        ref={ref}
        whileHover={isDisabled ? undefined : { scale: 1.02 }}
        whileTap={isDisabled ? undefined : { scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        className={cn(
          'relative inline-flex items-center justify-center',
          'font-medium tracking-wide',
          'transition-all duration-200 ease-out',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900',
          'cursor-pointer select-none',
          variantClasses[variant],
          sizeClasses[size],
          isDisabled && 'opacity-50 cursor-not-allowed pointer-events-none',
          className,
        )}
        disabled={isDisabled}
        {...props}
      >
        {loading && (
          <Loader2 className="h-4 w-4 animate-spin" />
        )}
        {!loading && icon && <span className="shrink-0">{icon}</span>}
        {children && <span>{children}</span>}
      </motion.button>
    );
  },
);

Button.displayName = 'Button';

export { Button, type ButtonProps, type ButtonVariant, type ButtonSize };
