import React from 'react';
import { cn } from '@/lib/utils';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular' | 'card';
  width?: string | number;
  height?: string | number;
  lines?: number;
}

const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'text',
  width,
  height,
  lines = 1,
  className,
  ...props
}) => {
  const baseClass = cn(
    'relative overflow-hidden bg-white/5 rounded',
    'after:absolute after:inset-0',
    'after:bg-gradient-to-r after:from-transparent after:via-white/[0.06] after:to-transparent',
    'after:animate-shimmer',
  );

  if (variant === 'circular') {
    const size = typeof width === 'number' ? `${width}px` : (width ?? '40px');
    return (
      <div
        className={cn(baseClass, 'rounded-full', className)}
        style={{ width: size, height: size }}
        {...props}
      />
    );
  }

  if (variant === 'rectangular') {
    return (
      <div
        className={cn(baseClass, 'rounded-xl', className)}
        style={{
          width: width ?? '100%',
          height: typeof height === 'number' ? `${height}px` : (height ?? '120px'),
        }}
        {...props}
      />
    );
  }

  if (variant === 'card') {
    return (
      <div
        className={cn(
          'rounded-2xl bg-white/5 border border-white/10 p-6 space-y-4',
          className,
        )}
        {...props}
      >
        <div className="flex items-center gap-3">
          <div className={cn(baseClass, 'rounded-full')} style={{ width: 40, height: 40 }} />
          <div className="flex-1 space-y-2">
            <div className={cn(baseClass, 'rounded-md')} style={{ width: '60%', height: 14 }} />
            <div className={cn(baseClass, 'rounded-md')} style={{ width: '40%', height: 10 }} />
          </div>
        </div>
        <div className="space-y-2">
          <div className={cn(baseClass, 'rounded-md')} style={{ width: '100%', height: 10 }} />
          <div className={cn(baseClass, 'rounded-md')} style={{ width: '90%', height: 10 }} />
          <div className={cn(baseClass, 'rounded-md')} style={{ width: '75%', height: 10 }} />
        </div>
        <div className={cn(baseClass, 'rounded-xl')} style={{ width: '100%', height: 80 }} />
      </div>
    );
  }

  // variant === 'text'
  return (
    <div className={cn('space-y-2.5', className)} {...props}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={cn(baseClass, 'rounded-md')}
          style={{
            width:
              width ??
              (i === lines - 1 && lines > 1 ? '65%' : '100%'),
            height: typeof height === 'number' ? `${height}px` : (height ?? '14px'),
          }}
        />
      ))}
    </div>
  );
};

Skeleton.displayName = 'Skeleton';

export { Skeleton, type SkeletonProps };
