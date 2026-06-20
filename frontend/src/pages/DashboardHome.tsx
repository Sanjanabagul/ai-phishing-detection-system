import { motion } from "framer-motion";
import { ShieldAlert, Link as LinkIcon, Mail, ShieldCheck, Activity } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Mon', threats: 400, scans: 2400 },
  { name: 'Tue', threats: 300, scans: 1398 },
  { name: 'Wed', threats: 200, scans: 9800 },
  { name: 'Thu', threats: 278, scans: 3908 },
  { name: 'Fri', threats: 189, scans: 4800 },
  { name: 'Sat', threats: 239, scans: 3800 },
  { name: 'Sun', threats: 349, scans: 4300 },
];

const kpis = [
  { title: "Total Scans", value: "24,892", change: "+12%", icon: Activity, color: "text-foreground", bg: "bg-blue-500/10" },
  { title: "Threats Detected", value: "1,432", change: "-5%", icon: ShieldAlert, color: "text-red-400", bg: "bg-red-500/10" },
  { title: "Detection Accuracy", value: "99.8%", change: "+0.1%", icon: ShieldCheck, color: "text-emerald-400", bg: "bg-emerald-500/10" },
  { title: "Active Users", value: "892", change: "+18%", icon: LinkIcon, color: "text-purple-400", bg: "bg-purple-500/10" }
];

export default function DashboardHome() {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent pb-1">
            {getGreeting()}, Admin
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Here's your security command center overview.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 glass-card rounded-lg flex items-center gap-2 border-emerald-500/20 bg-emerald-500/5 backdrop-blur-md shadow-[0_0_15px_rgba(16,185,129,0.1)]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-sm font-medium text-emerald-400">System Secure</span>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <motion.div
            key={kpi.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
            className="glass-card p-5 rounded-xl border border-border hover:border-border transition-colors"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{kpi.title}</p>
                <h3 className="text-2xl font-bold mt-2">{kpi.value}</h3>
              </div>
              <div className={`p-2 rounded-lg ${kpi.bg}`}>
                <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className={kpi.change.startsWith('+') ? 'text-emerald-400' : 'text-red-400'}>
                {kpi.change}
              </span>
              <span className="text-muted-foreground ml-2">from last month</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="lg:col-span-2 glass-card p-6 rounded-xl border border-border"
        >
          <div className="mb-6">
            <h3 className="text-lg font-semibold">Threat Detection Trends</h3>
            <p className="text-sm text-muted-foreground">Scans vs Threats over the last 7 days</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorScans" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorThreats" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                  itemStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Area type="monotone" dataKey="scans" stroke="#3b82f6" fillOpacity={1} fill="url(#colorScans)" />
                <Area type="monotone" dataKey="threats" stroke="#ef4444" fillOpacity={1} fill="url(#colorThreats)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="glass-card p-6 rounded-xl border border-border"
        >
          <div className="mb-6">
            <h3 className="text-lg font-semibold">Recent Detections</h3>
            <p className="text-sm text-muted-foreground">Latest flagged threats</p>
          </div>
          <div className="space-y-4">
            {[
              { type: "URL", target: "login-paypal-verify.com", risk: "Critical", time: "2 min ago" },
              { type: "Email", target: "Urgent: Account Suspension", risk: "High", time: "15 min ago" },
              { type: "SMS", target: "Your package is held...", risk: "High", time: "1 hour ago" },
              { type: "URL", target: "secure-netflix-update.tv", risk: "Medium", time: "3 hours ago" },
            ].map((threat, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted border border-border hover:bg-muted transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-md ${threat.risk === 'Critical' ? 'bg-red-500/10 text-red-400' : threat.risk === 'High' ? 'bg-orange-500/10 text-orange-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground truncate max-w-[120px] sm:max-w-[150px]">{threat.target}</p>
                    <p className="text-xs text-muted-foreground">{threat.type}</p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">{threat.time}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
