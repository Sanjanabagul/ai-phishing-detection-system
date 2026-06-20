import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';

/* ─── Card Root ─── */
interface CardProps extends Omit<HTMLMotionProps<'div'>, 'children' | 'ref'> {
  hover?: boolean;
  glow?: 'blue' | 'green' | 'red' | 'yellow' | 'none';
  children?: React.ReactNode;
}

const glowShadows: Record<string, string> = {
  blue: 'hover:shadow-[0_0_30px_rgba(59,130,246,0.15)]',
  green: 'hover:shadow-[0_0_30px_rgba(34,197,94,0.15)]',
  red: 'hover:shadow-[0_0_30px_rgba(239,68,68,0.15)]',
  yellow: 'hover:shadow-[0_0_30px_rgba(245,158,11,0.15)]',
  none: '',
};

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ hover = false, glow = 'none', className, children, ...props }, ref) => {
    return (
      <motion.div
        ref={ref}
        whileHover={
          hover
            ? { y: -2, transition: { type: 'spring', stiffness: 300, damping: 20 } }
            : undefined
        }
        className={cn(
          'relative overflow-hidden rounded-2xl',
          'bg-white/5 backdrop-blur-xl',
          'border border-white/10',
          'transition-all duration-300 ease-out',
          hover && [
            'hover:bg-white/[0.08]',
            'hover:border-white/15',
            'cursor-pointer',
          ],
          glowShadows[glow],
          className,
        )}
        {...props}
      >
        {children}
      </motion.div>
    );
  },
);
Card.displayName = 'Card';

/* ─── Card Header ─── */
interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

const CardHeader = React.forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex flex-col gap-1.5 p-6 pb-2', className)}
      {...props}
    />
  ),
);
CardHeader.displayName = 'CardHeader';

/* ─── Card Title ─── */
interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}

const CardTitle = React.forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn('text-lg font-semibold text-white tracking-tight', className)}
      {...props}
    />
  ),
);
CardTitle.displayName = 'CardTitle';

/* ─── Card Description ─── */
interface CardDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {}

const CardDescription = React.forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn('text-sm text-slate-400 leading-relaxed', className)}
      {...props}
    />
  ),
);
CardDescription.displayName = 'CardDescription';

/* ─── Card Content ─── */
interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {}

const CardContent = React.forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('p-6 pt-2', className)} {...props} />
  ),
);
CardContent.displayName = 'CardContent';

/* ─── Card Footer ─── */
interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

const CardFooter = React.forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex items-center p-6 pt-0',
        'border-t border-white/5 mt-2 pt-4',
        className,
      )}
      {...props}
    />
  ),
);
CardFooter.displayName = 'CardFooter';

export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  type CardProps,
};
