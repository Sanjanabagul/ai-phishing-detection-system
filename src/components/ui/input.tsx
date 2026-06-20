import React from 'react';
import { cn } from '@/lib/utils';

/* ─── Size Map ─── */
type InputSize = 'sm' | 'md' | 'lg';

const sizeMap: Record<InputSize, string> = {
  sm: 'h-9 text-xs px-3 rounded-lg',
  md: 'h-11 text-sm px-4 rounded-xl',
  lg: 'h-13 text-base px-5 rounded-xl',
};

const iconPadding: Record<InputSize, string> = {
  sm: 'pl-8',
  md: 'pl-10',
  lg: 'pl-12',
};

const iconSize: Record<InputSize, string> = {
  sm: 'h-3.5 w-3.5 left-2.5',
  md: 'h-4 w-4 left-3.5',
  lg: 'h-5 w-5 left-4',
};

/* ─── Input ─── */
interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: InputSize;
  icon?: React.ReactNode;
  error?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, size = 'md', icon, error, type = 'text', ...props }, ref) => {
    return (
      <div className="relative w-full">
        {icon && (
          <span
            className={cn(
              'absolute top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none',
              iconSize[size],
            )}
          >
            {icon}
          </span>
        )}
        <input
          ref={ref}
          type={type}
          className={cn(
            'w-full',
            'bg-white/5 border text-white',
            'placeholder:text-slate-500',
            'transition-all duration-200 ease-out',
            'focus:outline-none focus:border-blue-500/50 focus:bg-white/[0.07]',
            'focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1),0_0_15px_rgba(59,130,246,0.1)]',
            error
              ? 'border-red-500/50 focus:border-red-500/50 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.1)]'
              : 'border-white/10',
            sizeMap[size],
            icon && iconPadding[size],
            'disabled:opacity-40 disabled:cursor-not-allowed',
            className,
          )}
          {...props}
        />
        {error && (
          <p className="mt-1.5 text-xs text-red-400">{error}</p>
        )}
      </div>
    );
  },
);
Input.displayName = 'Input';

/* ─── Textarea ─── */
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <div className="relative w-full">
        <textarea
          ref={ref}
          className={cn(
            'w-full min-h-[100px] resize-y',
            'bg-white/5 border text-white text-sm',
            'placeholder:text-slate-500',
            'px-4 py-3 rounded-xl',
            'transition-all duration-200 ease-out',
            'focus:outline-none focus:border-blue-500/50 focus:bg-white/[0.07]',
            'focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1),0_0_15px_rgba(59,130,246,0.1)]',
            error
              ? 'border-red-500/50 focus:border-red-500/50 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.1)]'
              : 'border-white/10',
            'disabled:opacity-40 disabled:cursor-not-allowed',
            className,
          )}
          {...props}
        />
        {error && (
          <p className="mt-1.5 text-xs text-red-400">{error}</p>
        )}
      </div>
    );
  },
);
Textarea.displayName = 'Textarea';

export { Input, Textarea, type InputProps, type TextareaProps, type InputSize };
