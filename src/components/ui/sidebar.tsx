import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Link2,
  Mail,
  MessageSquare,
  Globe,
  History,
  Settings,
  Shield,
  ChevronLeft,
  ChevronRight,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'URL Scanner', icon: Link2, path: '/dashboard/url-scanner' },
  { label: 'Email Scanner', icon: Mail, path: '/dashboard/email-scanner' },
  { label: 'SMS Scanner', icon: MessageSquare, path: '/dashboard/sms-scanner' },
  { label: 'Website Analyzer', icon: Globe, path: '/dashboard/website-analyzer' },
  { label: 'Scan History', icon: History, path: '/dashboard/history' },
  { label: 'Settings', icon: Settings, path: '/dashboard/settings' },
];

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 256 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className={cn(
        'fixed left-0 top-0 bottom-0 z-40 flex flex-col',
        'bg-[#0a0f1e]/80 backdrop-blur-2xl border-r border-white/[0.06]'
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-white/[0.06]">
        <div className="flex-shrink-0 w-9 h-9 rounded-xl gradient-primary flex items-center justify-center glow-blue-sm">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col min-w-0"
            >
              <span className="text-sm font-bold text-white tracking-tight">
                PhishGuard
              </span>
              <span className="text-[10px] text-blue-400/70 font-medium">
                AI Security Suite
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            item.path === '/dashboard'
              ? location.pathname === '/dashboard'
              : location.pathname.startsWith(item.path);

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onMouseEnter={() => setHoveredItem(item.path)}
              onMouseLeave={() => setHoveredItem(null)}
              className={cn(
                'relative flex items-center gap-3 rounded-xl transition-all duration-200',
                collapsed ? 'justify-center px-2 py-3' : 'px-3 py-2.5',
                isActive
                  ? 'text-white'
                  : 'text-slate-400 hover:text-slate-200'
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl bg-blue-500/10 border border-blue-500/20"
                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                />
              )}
              {hoveredItem === item.path && !isActive && (
                <motion.div
                  layoutId="sidebar-hover"
                  className="absolute inset-0 rounded-xl bg-white/[0.04]"
                  transition={{ duration: 0.15 }}
                />
              )}
              <item.icon
                className={cn(
                  'relative z-10 w-[18px] h-[18px] flex-shrink-0',
                  isActive && 'text-blue-400'
                )}
              />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.15 }}
                    className="relative z-10 text-sm font-medium whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>

              {/* Tooltip when collapsed */}
              {collapsed && hoveredItem === item.path && (
                <motion.div
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="absolute left-full ml-2 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-white/10 text-xs text-white whitespace-nowrap z-50 shadow-xl"
                >
                  {item.label}
                </motion.div>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Upgrade Card */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mx-3 mb-3 p-3 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/20"
          >
            <div className="flex items-center gap-2 mb-1.5">
              <Zap className="w-4 h-4 text-yellow-400" />
              <span className="text-xs font-semibold text-white">
                Upgrade to Pro
              </span>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed mb-2">
              Unlock real-time monitoring and advanced AI threat analysis.
            </p>
            <button className="w-full py-1.5 rounded-lg text-[11px] font-medium bg-blue-500 hover:bg-blue-600 text-white transition-colors">
              Upgrade Now
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapse Toggle */}
      <button
        onClick={onToggle}
        className="flex items-center justify-center h-12 border-t border-white/[0.06] text-slate-400 hover:text-white hover:bg-white/[0.04] transition-colors"
      >
        {collapsed ? (
          <ChevronRight className="w-4 h-4" />
        ) : (
          <ChevronLeft className="w-4 h-4" />
        )}
      </button>
    </motion.aside>
  );
}
