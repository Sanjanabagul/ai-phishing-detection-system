import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, ShieldAlert, Smartphone, Send, Signal, Wifi, Battery, ShieldCheck } from "lucide-react";

export default function SmsScanner() {
  const [smsText, setSmsText] = useState("");
  const [messages, setMessages] = useState<{text: string, isScanned: boolean, risk?: string}[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!smsText) return;
    
    setMessages(prev => [...prev, { text: smsText, isScanned: false }]);
    const currentText = smsText;
    setSmsText("");
    setIsScanning(true);

    setTimeout(() => {
      setIsScanning(false);
      
      const hasUrl = currentText.match(/(http[s]?:\/\/|[a-z0-9.-]+\.[a-z]{2,})/i);
      const hasUrgency = currentText.toLowerCase().includes('urgent') || currentText.toLowerCase().includes('suspend') || currentText.toLowerCase().includes('verify');

      setMessages(prev => {
        const newArr = [...prev];
        newArr[newArr.length - 1].isScanned = true;
        
        if (hasUrl || hasUrgency) {
          newArr[newArr.length - 1].risk = "Critical Smishing Detected";
        } else {
          newArr[newArr.length - 1].risk = "Safe";
        }
        
        return newArr;
      });
    }, 2000);
  };

  return (
    <div className="space-y-8 h-full flex flex-col items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight flex items-center justify-center gap-2">
          <Smartphone className="w-6 h-6 text-foreground" />
          SMS Smishing Scanner
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Simulate an incoming text message and test our real-time interception AI.</p>
      </div>

      <div className="relative w-[340px] h-[680px] bg-black rounded-[50px] border-[8px] border-[#1e293b] shadow-2xl overflow-hidden flex flex-col">
        {/* Mobile Header Bar */}
        <div className="flex justify-between items-center px-6 py-2 text-xs font-medium text-white/90 bg-foreground/10 z-10 pt-4">
          <span>9:41</span>
          {/* Dynamic Island Notch */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 w-24 h-6 bg-black rounded-full z-20"></div>
          <div className="flex gap-1.5 items-center">
            <Signal className="w-3 h-3 text-white" />
            <Wifi className="w-3 h-3 text-white" />
            <Battery className="w-4 h-4 text-white" />
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 bg-[#1e293b] p-4 flex flex-col gap-4 overflow-y-auto pt-8">
          <div className="text-center text-xs text-slate-400 my-4">Today 9:41 AM</div>
          
          <AnimatePresence>
            {messages.map((msg, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="flex flex-col items-end"
              >
                <div className="bg-primary text-primary-foreground p-3 rounded-2xl rounded-br-sm max-w-[85%] text-sm shadow-md">
                  {msg.text}
                </div>
                
                {msg.isScanned && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className={`mt-2 w-full max-w-[85%] border rounded-xl p-3 ${
                      msg.risk === "Safe" 
                      ? "bg-green-500/10 border-green-500/30" 
                      : "bg-destructive/10 border-destructive/30"
                    }`}
                  >
                    <div className={`flex items-center gap-2 font-bold text-xs uppercase mb-1 ${msg.risk === "Safe" ? "text-green-500" : "text-destructive"}`}>
                      {msg.risk === "Safe" ? <ShieldCheck className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />} 
                      {msg.risk}
                    </div>
                    <p className={`text-[10px] leading-relaxed ${msg.risk === "Safe" ? "text-green-400/80" : "text-destructive"}`}>
                      {msg.risk === "Safe" 
                        ? "AI found no malicious intent or suspicious URLs in this message." 
                        : "AI identified a malicious URL disguised as a package delivery alert. The sender reputation is completely untrusted."}
                    </p>
                  </motion.div>
                )}
              </motion.div>
            ))}
            
            {isScanning && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex gap-1.5 mt-2 bg-slate-800 p-3 rounded-2xl rounded-bl-sm w-16"
              >
                <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Input Area */}
        <div className="bg-[#0f172a] p-4 pb-8">
          <form onSubmit={handleSend} className="flex gap-2">
            <input 
              type="text" 
              value={smsText}
              onChange={(e) => setSmsText(e.target.value)}
              placeholder="iMessage..."
              className="flex-1 bg-[#1e293b] rounded-full px-4 py-2 text-sm text-slate-200 focus:outline-none border border-slate-700 focus:border-blue-500"
            />
            <button 
              type="submit"
              disabled={!smsText || isScanning}
              className="bg-primary text-primary-foreground w-10 h-10 rounded-full flex items-center justify-center disabled:opacity-50"
            >
              <Send className="w-4 h-4 ml-0.5" />
            </button>
          </form>
          <div className="flex justify-center mt-4">
            <button 
              type="button"
              onClick={() => setSmsText("UPS: Package 91834 delayed. Confirm your address to resume delivery: http://ups-track-hub.com/verify")}
              className="text-xs text-blue-400 hover:text-blue-300"
            >
              Use Mock Smishing Payload
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
