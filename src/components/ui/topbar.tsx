import { Bell, Search, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/lib/utils';

interface TopbarProps {
  sidebarCollapsed: boolean;
}

export function Topbar({ sidebarCollapsed }: TopbarProps) {
  const { user } = useAuthStore();
  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  return (
    <motion.header
      initial={false}
      animate={{ paddingLeft: sidebarCollapsed ? 72 : 256 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="fixed top-0 right-0 left-0 z-30 h-16 flex items-center justify-between px-6 bg-[#020617]/60 backdrop-blur-xl border-b border-white/[0.06]"
    >
      {/* Search */}
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search scans, threats..."
            className={cn(
              'w-full pl-9 pr-4 py-2 rounded-xl text-sm',
              'bg-white/[0.04] border border-white/[0.06]',
              'text-slate-200 placeholder:text-slate-500',
              'focus:outline-none focus:border-blue-500/40 focus:bg-white/[0.06]',
              'transition-all duration-200'
            )}
          />
        </div>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-3">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium bg-blue-500 hover:bg-blue-600 text-white transition-colors shadow-lg shadow-blue-500/20"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">New Scan</span>
        </motion.button>

        {/* Notifications */}
        <button className="relative p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06] transition-all">
          <Bell className="w-[18px] h-[18px]" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-[#020617]" />
        </button>

        {/* Profile */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-white/[0.06]">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-xs font-bold text-white">
            {initials}
          </div>
          <div className="hidden sm:flex flex-col">
            <span className="text-sm font-medium text-slate-200">
              {user.name}
            </span>
            <span className="text-[11px] text-slate-500 capitalize">
              {user.plan} Plan
            </span>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
