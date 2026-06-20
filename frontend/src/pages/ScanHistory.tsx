import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { History, Search, Filter, Download, ExternalLink } from "lucide-react";

const mockHistory = [
  { id: "1", type: "URL", target: "http://login-verify-paypal.com", score: 92, status: "Critical", date: "2026-06-16 10:24 AM" },
  { id: "2", type: "Email", target: "Account Suspension Notice", score: 85, status: "High Risk", date: "2026-06-16 09:15 AM" },
  { id: "3", type: "Website", target: "secure-apple-id-update.net", score: 95, status: "Critical", date: "2026-06-15 14:30 PM" },
  { id: "4", type: "URL", target: "https://github.com/settings", score: 5, status: "Safe", date: "2026-06-15 11:00 AM" },
  { id: "5", type: "SMS", target: "FedEx: Your package is delayed...", score: 65, status: "Medium Risk", date: "2026-06-14 16:45 PM" },
];

export default function ScanHistory() {
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <History className="w-6 h-6 text-foreground" />
            Scan History
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Review and search all previously analyzed threats.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 glass-card rounded-lg text-sm font-medium hover:bg-muted transition-colors">
            <Filter className="w-4 h-4" /> Filter
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground/20 text-foreground border border-border rounded-lg text-sm font-medium hover:bg-primary text-primary-foreground/30 transition-colors">
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden border border-border">
        <div className="p-4 border-b border-border bg-white/[0.02]">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search by URL, email subject, or type..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-background border border-border rounded-lg pl-10 pr-4 py-2 text-sm text-foreground focus:outline-none focus:border-border transition-colors"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-muted-foreground">
            <thead className="text-xs uppercase bg-white/[0.02] text-muted-foreground border-b border-border">
              <tr>
                <th className="px-6 py-4 font-medium">Type</th>
                <th className="px-6 py-4 font-medium">Target</th>
                <th className="px-6 py-4 font-medium">Risk Score</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Date Analyzed</th>
                <th className="px-6 py-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {mockHistory
                .filter(item => item.target.toLowerCase().includes(searchTerm.toLowerCase()))
                .map((scan, i) => (
                <motion.tr 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  key={scan.id} 
                  className="border-b border-border hover:bg-white/[0.02] transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-muted-foreground">
                    <span className="bg-muted px-2 py-1 rounded text-xs">{scan.type}</span>
                  </td>
                  <td className="px-6 py-4 truncate max-w-xs">{scan.target}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${scan.score >= 80 ? 'bg-red-500' : scan.score >= 60 ? 'bg-orange-500' : scan.score >= 30 ? 'bg-yellow-500' : 'bg-emerald-500'}`} 
                          style={{ width: `${scan.score}%` }}
                        />
                      </div>
                      <span className="text-xs">{scan.score}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${
                      scan.status === 'Critical' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                      scan.status === 'High Risk' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                      scan.status === 'Medium Risk' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                      'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    }`}>
                      {scan.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{scan.date}</td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-1.5 hover:bg-muted rounded-md transition-colors text-muted-foreground hover:text-foreground">
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 border-t border-border bg-white/[0.01] text-xs text-muted-foreground text-center">
          Showing {mockHistory.length} scan records
        </div>
      </div>
    </div>
  );
}
