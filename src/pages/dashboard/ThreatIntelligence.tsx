import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldAlert,
  Radio,
  Activity,
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
  Clock,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { cn, formatTimeAgo, truncate } from '@/lib/utils';
import {
  mockThreatFeeds,
  mockActivityLog,
  mockThreatActivityData,
  type ActivityLogItem,
} from '@/lib/mockData';

const SEVERITY_COLORS: Record<string, string> = {
  critical: '#EF4444',
  high: '#F97316',
  medium: '#F59E0B',
  low: '#22C55E',
};

const SEVERITY_BADGE: Record<string, string> = {
  critical: 'bg-red-500/10 text-red-400 border-red-500/20',
  high: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  medium: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  low: 'bg-green-500/10 text-green-400 border-green-500/20',
};

const SOURCE_BADGE: Record<string, string> = {
  OpenPhish: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  PhishTank: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  VirusTotal: 'bg-green-500/10 text-green-400 border-green-500/20',
  Internal: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
};

const pieData = [
  { name: 'Critical', value: mockThreatFeeds.filter((f) => f.severity === 'critical').length, color: '#EF4444' },
  { name: 'High', value: mockThreatFeeds.filter((f) => f.severity === 'high').length, color: '#F97316' },
  { name: 'Medium', value: mockThreatFeeds.filter((f) => f.severity === 'medium').length, color: '#F59E0B' },
  { name: 'Low', value: mockThreatFeeds.filter((f) => f.severity === 'low').length, color: '#22C55E' },
];

const ACTIVITY_SEVERITY: Record<string, string> = {
  critical: 'border-l-red-500 bg-red-500/5',
  high: 'border-l-orange-500 bg-orange-500/5',
  medium: 'border-l-yellow-500 bg-yellow-500/5',
  low: 'border-l-green-500 bg-green-500/5',
  info: 'border-l-blue-500 bg-blue-500/5',
};

export default function ThreatIntelligence() {
  const [activityItems, setActivityItems] = useState<ActivityLogItem[]>(mockActivityLog);
  const feedRef = useRef<HTMLDivElement>(null);

  // Simulate live feed by rotating entries
  useEffect(() => {
    const interval = setInterval(() => {
      setActivityItems((prev) => {
        const messages = [
          'New credential harvesting page detected on .xyz domain',
          'Automated scan completed — 2 threats neutralized',
          'Phishing kit signature updated in threat database',
          'Suspicious DNS resolution pattern detected',
          'Blocked outbound data exfiltration attempt',
          'New malware sample submitted for analysis',
        ];
        const severities: ActivityLogItem['severity'][] = ['critical', 'high', 'medium', 'low', 'info'];
        const newItem: ActivityLogItem = {
          id: `a-live-${Date.now()}`,
          message: messages[Math.floor(Math.random() * messages.length)],
          severity: severities[Math.floor(Math.random() * severities.length)],
          timestamp: new Date().toISOString(),
        };
        return [newItem, ...prev.slice(0, 14)];
      });
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activityItems]);

  const stats = [
    { label: 'Active Threats', value: 247, icon: ShieldAlert, color: 'text-red-400', bg: 'from-red-500/20 to-red-600/5 border-red-500/20' },
    { label: 'Sources Monitored', value: 1284, icon: Radio, color: 'text-blue-400', bg: 'from-blue-500/20 to-blue-600/5 border-blue-500/20' },
    { label: 'Threats Today', value: 56, icon: AlertTriangle, color: 'text-yellow-400', bg: 'from-yellow-500/20 to-yellow-600/5 border-yellow-500/20' },
    { label: 'Blocked Attacks', value: 12483, icon: ShieldCheck, color: 'text-green-400', bg: 'from-green-500/20 to-green-600/5 border-green-500/20' },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3 mb-1">
          <div className="p-2 rounded-xl bg-gradient-to-br from-red-500/20 to-orange-500/10 border border-red-500/20">
            <ShieldAlert className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Threat Intelligence Center</h1>
            <p className="text-sm text-slate-400">
              Real-time threat feeds and global threat activity
            </p>
          </div>
        </div>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={cn(
              'bg-gradient-to-br border rounded-2xl p-5 backdrop-blur-xl hover:scale-[1.02] transition-transform duration-200',
              stat.bg
            )}
          >
            <div className="flex items-center justify-between mb-3">
              <stat.icon className={cn('w-5 h-5', stat.color)} />
              <Activity className="w-3.5 h-3.5 text-slate-600" />
            </div>
            <motion.p
              className={cn('text-2xl font-bold', stat.color)}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.3 + i * 0.1 }}
            >
              {stat.value.toLocaleString()}
            </motion.p>
            <p className="text-xs text-slate-400 mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Main content: feed table + sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Threat Feed Table (60%) */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Threat Feed</h2>
            <span className="text-xs text-slate-500">
              {mockThreatFeeds.length} indicators
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left text-[10px] font-medium text-slate-500 uppercase tracking-wider px-6 py-3">
                    Source
                  </th>
                  <th className="text-left text-[10px] font-medium text-slate-500 uppercase tracking-wider px-4 py-3">
                    Type
                  </th>
                  <th className="text-left text-[10px] font-medium text-slate-500 uppercase tracking-wider px-4 py-3">
                    Indicator
                  </th>
                  <th className="text-left text-[10px] font-medium text-slate-500 uppercase tracking-wider px-4 py-3">
                    Severity
                  </th>
                  <th className="text-left text-[10px] font-medium text-slate-500 uppercase tracking-wider px-4 py-3">
                    Reported
                  </th>
                </tr>
              </thead>
              <tbody>
                {mockThreatFeeds.map((feed, i) => (
                  <motion.tr
                    key={feed.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 + i * 0.03 }}
                    className="border-b border-white/[0.03] hover:bg-white/[0.03] transition-colors cursor-pointer group"
                  >
                    <td className="px-6 py-3">
                      <span
                        className={cn(
                          'px-2.5 py-1 text-[10px] font-semibold rounded-full border',
                          SOURCE_BADGE[feed.source]
                        )}
                      >
                        {feed.source}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-slate-400">{feed.type}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-slate-300 font-mono group-hover:text-white transition-colors">
                        {truncate(feed.indicator, 32)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'px-2.5 py-1 text-[10px] font-semibold rounded-full border capitalize',
                          SEVERITY_BADGE[feed.severity]
                        )}
                      >
                        {feed.severity}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatTimeAgo(feed.reportedAt)}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Right sidebar (40%) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Severity Distribution */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35 }}
            className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6"
          >
            <h2 className="text-sm font-semibold text-white mb-4">Threat Severity Distribution</h2>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15,23,42,0.9)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#fff',
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconSize={8}
                    formatter={(value: string) => (
                      <span className="text-xs text-slate-400">{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Live Activity Feed */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                </span>
                Live Activity Feed
              </h2>
            </div>
            <div ref={feedRef} className="max-h-72 overflow-y-auto divide-y divide-white/[0.03]">
              {activityItems.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={i === 0 ? { opacity: 0, y: -10 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    'px-5 py-3 border-l-2 hover:bg-white/[0.02] transition-colors',
                    ACTIVITY_SEVERITY[item.severity]
                  )}
                >
                  <p className="text-xs text-slate-300 leading-relaxed">{item.message}</p>
                  <p className="text-[10px] text-slate-600 mt-1 flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5" />
                    {formatTimeAgo(item.timestamp)}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Global Threat Activity Chart */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-sm font-semibold text-white">Global Threat Activity</h2>
            <p className="text-xs text-slate-500 mt-1">24-hour overview of detected threats</p>
          </div>
          <div className="flex items-center gap-4">
            {[
              { label: 'Phishing', color: '#3B82F6' },
              { label: 'Malware', color: '#EF4444' },
              { label: 'Scam', color: '#F59E0B' },
            ].map((l) => (
              <div key={l.label} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: l.color }} />
                <span className="text-[10px] text-slate-500">{l.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={mockThreatActivityData}>
              <defs>
                <linearGradient id="phishingGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="malwareGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="scamGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="hour"
                stroke="rgba(255,255,255,0.1)"
                tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="rgba(255,255,255,0.1)"
                tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(15,23,42,0.95)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: '#fff',
                }}
              />
              <Area
                type="monotone"
                dataKey="phishing"
                stroke="#3B82F6"
                fill="url(#phishingGrad)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="malware"
                stroke="#EF4444"
                fill="url(#malwareGrad)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="scam"
                stroke="#F59E0B"
                fill="url(#scamGrad)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
}
