import { motion } from 'framer-motion';
import {
  Link2,
  Mail,
  MessageSquare,
  Globe,
  Shield,
} from 'lucide-react';
import { useScanStore } from '@/stores/scanStore';
import { cn, formatTimeAgo, truncate, getThreatLevel, getThreatBadgeClasses, getRiskColor } from '@/lib/utils';
import type { ScanType } from '@/types';

const typeIcons: Record<ScanType, typeof Link2> = {
  url: Link2,
  email: Mail,
  sms: MessageSquare,
  website: Globe,
};

const typeLabels: Record<ScanType, string> = {
  url: 'URL',
  email: 'Email',
  sms: 'SMS',
  website: 'Website',
};

function getRiskBadgeClasses(score: number): string {
  if (score < 30) return 'bg-green-500/10 text-green-400 border-green-500/20';
  if (score < 60) return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
  if (score < 80) return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
  return 'bg-red-500/10 text-red-400 border-red-500/20';
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const item = {
  hidden: { opacity: 0, x: -16 },
  show: { opacity: 1, x: 0, transition: { duration: 0.3 } },
};

export function RecentScans() {
  const { scans } = useScanStore();
  const recentScans = scans.slice(0, 5);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className={cn(
        'rounded-2xl p-6 h-full',
        'bg-white/[0.04] backdrop-blur-xl border border-white/[0.06]'
      )}
    >
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-lg font-semibold text-white">Recent Scans</h3>
          <p className="text-sm text-slate-400 mt-0.5">Latest scan activity</p>
        </div>
        {recentScans.length > 0 && (
          <span className="text-xs text-slate-500">
            {scans.length} total
          </span>
        )}
      </div>

      {recentScans.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-12 text-center"
        >
          <div className="w-14 h-14 rounded-2xl bg-slate-500/10 border border-slate-500/20 flex items-center justify-center mb-4">
            <Shield className="w-7 h-7 text-slate-500" />
          </div>
          <p className="text-sm text-slate-400 max-w-[220px]">
            No scans yet. Start scanning to see results here.
          </p>
        </motion.div>
      ) : (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="space-y-2"
        >
          {recentScans.map((scan) => {
            const Icon = typeIcons[scan.type];
            const threatLevel = getThreatLevel(scan.riskScore);

            return (
              <motion.div
                key={scan.id}
                variants={item}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-xl',
                  'bg-white/[0.02] hover:bg-white/[0.05]',
                  'border border-transparent hover:border-white/[0.06]',
                  'transition-all duration-200 cursor-pointer group'
                )}
              >
                {/* Type Icon */}
                <div
                  className={cn(
                    'w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0',
                    'bg-white/[0.04] group-hover:bg-white/[0.08] transition-colors'
                  )}
                >
                  <Icon className="w-4 h-4 text-slate-400" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-slate-500 uppercase">
                      {typeLabels[scan.type]}
                    </span>
                    <span className="text-xs text-slate-600">
                      {formatTimeAgo(scan.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 truncate mt-0.5">
                    {truncate(scan.input, 40)}
                  </p>
                </div>

                {/* Risk Score */}
                <div
                  className={cn(
                    'px-2 py-1 rounded-md text-xs font-bold tabular-nums border',
                    getRiskBadgeClasses(scan.riskScore)
                  )}
                  style={{ minWidth: '2.5rem', textAlign: 'center' }}
                >
                  {scan.riskScore}
                </div>

                {/* Threat Level Badge */}
                <div
                  className={cn(
                    'hidden sm:block px-2.5 py-1 rounded-full text-[10px] font-semibold border',
                    getThreatBadgeClasses(threatLevel)
                  )}
                >
                  {threatLevel}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </motion.div>
  );
}
