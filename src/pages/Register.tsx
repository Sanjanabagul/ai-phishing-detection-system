import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Mail, Lock, User, Loader2, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';

/* ─── Floating Particle ─── */
function Particle({ delay, x, y, size }: { delay: number; x: string; y: string; size: number }) {
  return (
    <motion.div
      className="absolute rounded-full bg-blue-500/30 blur-sm"
      style={{ left: x, top: y, width: size, height: size }}
      animate={{
        y: [0, -25, 15, -35, 0],
        x: [0, -10, 20, -5, 0],
        opacity: [0.25, 0.6, 0.35, 0.7, 0.25],
        scale: [1, 1.15, 0.85, 1.1, 1],
      }}
      transition={{
        duration: 9,
        delay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  );
}

/* ─── Google Icon ─── */
function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 0 0 1 12c0 1.78.42 3.46 1.18 4.93l3.66-2.84z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

/* ─── Register Page ─── */
export default function Register() {
  const navigate = useNavigate();
  const { register, isLoading } = useAuthStore();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName || !email || !password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    try {
      await register(email, password, fullName);
      navigate('/dashboard');
    } catch {
      setError('Registration failed. Please try again.');
    }
  };

  const inputClasses = cn(
    'w-full h-11 pl-10 pr-4 rounded-xl text-sm text-white',
    'bg-white/5 border border-white/10 placeholder:text-slate-500',
    'transition-all duration-200',
    'focus:outline-none focus:border-blue-500/50 focus:bg-white/[0.07]',
    'focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1),0_0_15px_rgba(59,130,246,0.1)]',
  );

  const iconClasses = 'absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none';

  const stagger = (index: number) => ({
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    transition: { delay: 0.25 + index * 0.07, duration: 0.5 },
  });

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden gradient-mesh">
      {/* Radial glow overlays */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] rounded-full bg-blue-600/[0.07] blur-[120px]" />
        <div className="absolute top-0 left-0 w-[400px] h-[400px] rounded-full bg-indigo-500/[0.06] blur-[100px]" />
        <div className="absolute bottom-0 right-0 w-[350px] h-[350px] rounded-full bg-blue-500/[0.05] blur-[90px]" />
      </div>

      {/* Floating particles */}
      <Particle delay={0.5} x="10%" y="25%" size={7} />
      <Particle delay={2} x="85%" y="15%" size={5} />
      <Particle delay={3.5} x="20%" y="80%" size={6} />
      <Particle delay={5} x="75%" y="70%" size={8} />

      {/* Register card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md mx-4"
      >
        <div className="bg-white/[0.04] backdrop-blur-2xl border border-white/[0.08] rounded-2xl p-8 shadow-2xl shadow-black/20">
          {/* Top border glow */}
          <div className="absolute -inset-px rounded-2xl bg-gradient-to-b from-blue-500/20 via-transparent to-transparent opacity-60 pointer-events-none" />

          <div className="relative">
            {/* Logo */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.5 }}
              className="flex items-center justify-center gap-2.5 mb-6"
            >
              <div className="relative flex items-center justify-center w-10 h-10 rounded-xl gradient-primary shadow-lg shadow-blue-500/25">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                Phish<span className="text-blue-400">Guard</span>
              </span>
            </motion.div>

            {/* Heading */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="text-center mb-6"
            >
              <h1 className="text-2xl font-bold text-white mb-1.5">Create your account</h1>
              <p className="text-sm text-slate-400">Start protecting yourself from phishing threats</p>
            </motion.div>

            {/* Error */}
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center"
              >
                {error}
              </motion.div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Full Name */}
              <motion.div {...stagger(0)}>
                <label className="block text-xs font-medium text-slate-400 mb-1.5 ml-1">
                  Full name
                </label>
                <div className="relative">
                  <User className={iconClasses} />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="John Doe"
                    className={inputClasses}
                  />
                </div>
              </motion.div>

              {/* Email */}
              <motion.div {...stagger(1)}>
                <label className="block text-xs font-medium text-slate-400 mb-1.5 ml-1">
                  Email address
                </label>
                <div className="relative">
                  <Mail className={iconClasses} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClasses}
                  />
                </div>
              </motion.div>

              {/* Password */}
              <motion.div {...stagger(2)}>
                <label className="block text-xs font-medium text-slate-400 mb-1.5 ml-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className={iconClasses} />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={inputClasses}
                  />
                </div>
              </motion.div>

              {/* Confirm Password */}
              <motion.div {...stagger(3)}>
                <label className="block text-xs font-medium text-slate-400 mb-1.5 ml-1">
                  Confirm password
                </label>
                <div className="relative">
                  <Lock className={iconClasses} />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className={inputClasses}
                  />
                </div>
              </motion.div>

              {/* Password hint */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.55, duration: 0.5 }}
                className="text-[11px] text-slate-500 ml-1"
              >
                Must be at least 8 characters with a mix of letters, numbers & symbols
              </motion.p>

              {/* Create Account button */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
              >
                <button
                  type="submit"
                  disabled={isLoading}
                  className={cn(
                    'relative w-full h-11 rounded-xl text-sm font-semibold text-white',
                    'gradient-primary',
                    'shadow-lg shadow-blue-500/25',
                    'transition-all duration-300',
                    'hover:shadow-xl hover:shadow-blue-500/30 hover:brightness-110',
                    'active:scale-[0.98]',
                    'disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:shadow-lg',
                    'flex items-center justify-center gap-2',
                    'overflow-hidden',
                  )}
                >
                  {/* Shimmer */}
                  <div className="absolute inset-0 overflow-hidden rounded-xl">
                    <div className="absolute inset-0 -translate-x-full animate-[shimmer_3s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                  </div>

                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      Create Account
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </motion.div>
            </form>

            {/* Divider */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.65, duration: 0.5 }}
              className="flex items-center gap-3 my-5"
            >
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-xs text-slate-500">or continue with</span>
              <div className="flex-1 h-px bg-white/10" />
            </motion.div>

            {/* Google OAuth */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.5 }}
            >
              <button
                type="button"
                className={cn(
                  'w-full h-11 rounded-xl text-sm font-medium text-slate-300',
                  'bg-white/5 border border-white/10',
                  'transition-all duration-200',
                  'hover:bg-white/[0.08] hover:border-white/20',
                  'active:scale-[0.98]',
                  'flex items-center justify-center gap-3',
                )}
              >
                <GoogleIcon />
                Continue with Google
              </button>
            </motion.div>

            {/* Sign in link */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.75, duration: 0.5 }}
              className="text-center text-sm text-slate-400 mt-5"
            >
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-blue-400 hover:text-blue-300 font-medium transition-colors"
              >
                Sign in
              </Link>
            </motion.p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
