import { motion } from "framer-motion";
import { Shield, Zap, Lock, Globe, Mail, MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden selection:bg-primary/30">
      {/* Navbar */}
      <nav className="fixed w-full z-50 glass-card border-b border-border backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold tracking-tight">PhishGuard</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How it Works</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-medium hover:text-foreground text-muted-foreground transition-colors">Sign In</Link>
            <Link to="/dashboard" className="btn-glow">
              Dashboard
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative pt-32 pb-20 lg:pt-48 lg:pb-32">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background -z-10" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-foreground text-sm font-medium mb-8 border border-border">
              <Zap className="w-4 h-4" />
              Next-Gen Threat Detection Engine
            </span>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/60">
              Protect Yourself From <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">Phishing Attacks</span> Before They Happen
            </h1>
            <p className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed">
              AI-powered threat detection for URLs, emails, SMS messages, and websites in real time. Enterprise-grade security for everyone.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/dashboard" className="btn-glow flex items-center justify-center gap-2 px-8 py-4 text-lg">
                <Shield className="w-5 h-5" />
                Start Scanning
              </Link>
              <button className="w-full sm:w-auto px-8 py-4 glass-card rounded-lg font-semibold text-foreground hover:bg-muted transition-all flex items-center justify-center gap-2">
                Watch Demo
              </button>
            </div>
          </motion.div>
        </div>

        {/* Feature Grid */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-32" id="features">
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Globe, title: "URL Scanner", desc: "Instantly analyze suspicious links using our AI model and real-time threat intelligence." },
              { icon: Mail, title: "Email Analysis", desc: "Detect urgency tactics, impersonation, and hidden threats within email bodies." },
              { icon: MessageSquare, title: "SMS Protection", desc: "Identify smishing attempts, fake deliveries, and OTP scams before you click." }
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 + 0.2 }}
                className="glass-card p-6 rounded-2xl hover:border-border transition-colors group"
              >
                <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
