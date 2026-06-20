import { motion } from 'framer-motion';
import { useAuthStore } from '@/stores/authStore';
import { ProgressRing } from '@/components/ui/progress-ring';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

function getRecommendation(score: number): {
  text: string;
  icon: typeof TrendingUp;
  color: string;
} {
  if (score > 80)
    return {
      text: 'Excellent! Your security posture is strong.',
      icon: TrendingUp,
      color: 'text-green-400',
    };
  if (score >= 60)
    return {
      text: 'Good, but there is room for improvement.',
      icon: TrendingUp,
      color: 'text-blue-400',
    };
  if (score >= 40)
    return {
      text: 'Moderate risk. Review your recent scan results.',
      icon: Minus,
      color: 'text-yellow-400',
    };
  return {
    text: 'High risk! Take immediate action on flagged threats.',
    icon: TrendingDown,
    color: 'text-red-400',
  };
}

export function SafetyScore() {
  const { user } = useAuthStore();
  const score = user.cyberSafetyScore;
  const rec = getRecommendation(score);
  const RecIcon = rec.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.25 }}
      className={cn(
        'rounded-2xl p-6 h-full flex flex-col items-center justify-center',
        'bg-white/[0.04] backdrop-blur-xl border border-white/[0.06]'
      )}
    >
      <h3 className="text-lg font-semibold text-white mb-1">
        Cyber Safety Score
      </h3>
      <p className="text-sm text-slate-400 mb-6">Your overall security rating</p>

      <ProgressRing value={score} size={180} strokeWidth={12} label="/100" />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.4 }}
        className={cn(
          'mt-6 flex items-start gap-2.5 p-3.5 rounded-xl w-full',
          'bg-white/[0.03] border border-white/[0.06]'
        )}
      >
        <div
          className={cn(
            'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
            score > 70
              ? 'bg-green-500/10'
              : score >= 40
              ? 'bg-yellow-500/10'
              : 'bg-red-500/10'
          )}
        >
          <RecIcon className={cn('w-4 h-4', rec.color)} />
        </div>
        <p className={cn('text-sm leading-relaxed', rec.color)}>
          {rec.text}
        </p>
      </motion.div>
    </motion.div>
  );
}
