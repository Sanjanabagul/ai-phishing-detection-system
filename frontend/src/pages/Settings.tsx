import { useState } from "react";
import { motion } from "framer-motion";
import { Settings as SettingsIcon, Shield, Bell, Key, Database, LayoutTemplate } from "lucide-react";
import { useTheme } from "../components/ThemeProvider";

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState("security");
  const [toggles, setToggles] = useState({
    strictMode: true,
    autoBlock: true,
    notifyEmail: false,
    notifyPush: true,
    dataShare: false,
  });

  const toggleSetting = (key: keyof typeof toggles) => {
    setToggles(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const Toggle = ({ label, desc, settingKey }: { label: string, desc: string, settingKey: keyof typeof toggles }) => (
    <div className="flex items-center justify-between p-4 bg-white/[0.02] rounded-xl border border-border hover:bg-white/[0.04] transition-colors">
      <div>
        <h4 className="font-medium text-foreground">{label}</h4>
        <p className="text-xs text-muted-foreground mt-1">{desc}</p>
      </div>
      <button 
        onClick={() => toggleSetting(settingKey)}
        className={`relative w-12 h-6 rounded-full transition-colors duration-300 focus:outline-none ${toggles[settingKey] ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}
      >
        <motion.div 
          className="absolute top-1 left-1 bg-white w-4 h-4 rounded-full shadow-sm"
          animate={{ x: toggles[settingKey] ? 24 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </button>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-muted-foreground" />
          System Preferences
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your security thresholds, API keys, and notification rules.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Settings Sidebar */}
        <div className="w-full md:w-64 space-y-2">
          {[
            { id: "security", icon: Shield, label: "Security Policies" },
            { id: "notifications", icon: Bell, label: "Notifications" },
            { id: "api", icon: Key, label: "API Keys" },
            { id: "data", icon: Database, label: "Data Management" },
            { id: "appearance", icon: LayoutTemplate, label: "Appearance" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab.id 
                  ? "bg-primary text-primary-foreground/20 text-foreground border border-border" 
                  : "text-muted-foreground hover:bg-muted hover:text-muted-foreground border border-transparent"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Settings Content */}
        <div className="flex-1 glass-card p-8 rounded-2xl min-h-[500px]">
          {activeTab === "security" && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <h3 className="text-lg font-semibold border-b border-border pb-4">Security Policies</h3>
              <div className="space-y-4">
                <Toggle label="Strict Mode" desc="Block all sites without valid SSL and active DNS records immediately." settingKey="strictMode" />
                <Toggle label="Auto-Sinkhole" desc="Automatically redirect confirmed malicious traffic without user intervention." settingKey="autoBlock" />
              </div>
            </motion.div>
          )}

          {activeTab === "notifications" && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <h3 className="text-lg font-semibold border-b border-border pb-4">Notification Rules</h3>
              <div className="space-y-4">
                <Toggle label="Email Alerts" desc="Send daily threat digests to registered admin email." settingKey="notifyEmail" />
                <Toggle label="Push Notifications" desc="Enable desktop push notifications for Critical threats." settingKey="notifyPush" />
              </div>
            </motion.div>
          )}

          {activeTab === "appearance" && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <h3 className="text-lg font-semibold border-b border-border pb-4">Theme Preferences</h3>
              <div className="flex items-center justify-between p-4 bg-background rounded-xl border border-border">
                <div>
                  <h4 className="font-bold text-foreground">Dark Mode</h4>
                  <p className="text-xs text-muted-foreground mt-1">Switch between stark white and jet black aesthetics.</p>
                </div>
                <button 
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className={`relative w-12 h-6 rounded-full transition-colors duration-300 focus:outline-none ${theme === 'dark' ? 'bg-foreground' : 'bg-muted-foreground'}`}
                >
                  <motion.div 
                    className="absolute top-1 left-1 bg-background w-4 h-4 rounded-full shadow-sm"
                    animate={{ x: theme === 'dark' ? 24 : 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                </button>
              </div>
            </motion.div>
          )}

          {/* Placeholder for other tabs */}
          {["api", "data"].includes(activeTab) && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col items-center justify-center text-muted-foreground py-20">
              <SettingsIcon className="w-12 h-12 mb-4 opacity-20 animate-spin-slow" />
              <p>Configuration options for {activeTab} are currently unavailable.</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
