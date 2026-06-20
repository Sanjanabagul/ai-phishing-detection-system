import { Link, Outlet, useLocation } from "react-router-dom";
import { LayoutDashboard, Link as LinkIcon, Mail, MessageSquare, Globe, ShieldAlert, History, FileText, Settings, LogOut, Bell, Search, User } from "lucide-react";

export default function DashboardLayout() {
  const location = useLocation();

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'URL Scanner', href: '/dashboard/url-scanner', icon: LinkIcon },
    { name: 'Email Scanner', href: '/dashboard/email-scanner', icon: Mail },
    { name: 'SMS Scanner', href: '/dashboard/sms-scanner', icon: MessageSquare },
    { name: 'Threat Intel', href: '/dashboard/threat-intel', icon: ShieldAlert },
    { name: 'Scan History', href: '/dashboard/history', icon: History },
    { name: 'Reports', href: '/dashboard/reports', icon: FileText },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex overflow-hidden">
      <div className="dynamic-bg-wrapper"></div>
      
      {/* Sidebar */}
      <aside className="w-64 glass-card border-r border-border hidden md:flex flex-col h-screen sticky top-0">
        <div className="p-6 flex items-center gap-2 border-b border-border">
          <ShieldAlert className="w-8 h-8 text-primary" />
          <span className="text-xl font-bold tracking-tight">PhishGuard</span>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive 
                    ? 'bg-primary/10 text-primary' 
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                {item.name}
              </Link>
            )
          })}
        </div>

        <div className="p-4 border-t border-border">
          <button 
            onClick={() => {
              localStorage.removeItem("phishguard-auth");
              window.location.href = "/login";
            }}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all w-full"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 glass-card border-b border-border flex items-center justify-between px-4 sm:px-6 lg:px-8 sticky top-0 z-40 bg-background/80 backdrop-blur-md">
          <div className="flex flex-1 items-center gap-4">
            <div className="relative w-full max-w-md hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="Search threats, URLs, reports..." 
                className="w-full bg-transparent border-2 border-border pl-10 pr-4 py-1.5 text-sm text-foreground focus:outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="relative p-2 text-muted-foreground hover:text-foreground transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full" />
            </button>
            <div className="h-8 w-8 bg-primary rounded-full flex items-center justify-center cursor-pointer shadow-sm">
              <User className="w-4 h-4 text-primary-foreground" />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto bg-background">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
