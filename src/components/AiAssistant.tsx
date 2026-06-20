import { useState, useRef, useEffect, type FormEvent, type KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Send, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

/* ─── Types ─── */
interface Message {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  timestamp: Date;
}

/* ─── AI Response Logic ─── */
function generateResponse(input: string): string {
  const lower = input.toLowerCase();

  if (lower.includes('phishing')) {
    return 'Phishing is a type of social engineering attack where attackers disguise themselves as trusted entities to steal sensitive data like login credentials, credit card numbers, or personal information. They typically use emails, fake websites, or text messages that appear legitimate. Always verify the sender\'s identity and never click suspicious links.';
  }

  if (lower.includes('url') || lower.includes('link')) {
    return 'URL-based threats are among the most common attack vectors. Watch out for: misspelled domains (e.g., g00gle.com), suspicious TLDs (.xyz, .tk), IP-based URLs instead of domain names, excessively long URLs with encoded characters, and shortened links that hide the true destination. Our URL scanner analyzes all these indicators.';
  }

  if (lower.includes('email')) {
    return 'Email phishing tactics include: creating urgency ("Your account will be suspended!"), impersonating trusted brands, using lookalike domains, embedding malicious links behind legitimate-looking text, attaching infected files, and requesting sensitive information. Our email scanner detects these patterns using AI analysis.';
  }

  if (lower.includes('sms') || lower.includes('text')) {
    return 'SMS scams (smishing) use text messages to trick victims. Common tactics include fake delivery notifications, bank alerts, prize winnings, and tax refund messages. They often include shortened URLs leading to credential-harvesting sites. Never tap links in unexpected text messages — use our SMS scanner to verify them first.';
  }

  if (lower.includes('score') || lower.includes('scan') || lower.includes('result')) {
    return 'Our risk scoring system rates threats from 0-100: \n• 0-20: Safe — No threats detected\n• 21-40: Low Risk — Minor concerns found\n• 41-60: Medium Risk — Suspicious indicators present\n• 61-80: High Risk — Strong phishing indicators\n• 81-100: Critical — Confirmed malicious content\n\nScores are calculated using AI models analyzing multiple security indicators.';
  }

  if (lower.includes('safe') || lower.includes('protect') || lower.includes('tip') || lower.includes('practice')) {
    return 'Essential security best practices:\n\n🔒 Enable two-factor authentication everywhere\n📧 Verify sender email addresses carefully\n🔗 Hover over links before clicking\n🔑 Use unique passwords with a password manager\n🛡️ Keep software and browsers updated\n⚠️ Be skeptical of urgent or threatening messages\n📱 Use PhishGuard to scan suspicious content before engaging';
  }

  if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
    return 'Hello! 👋 I\'m here to help you with cybersecurity questions. You can ask me about phishing attacks, URL threats, email security, scan results, or best practices for staying safe online.';
  }

  return 'I can help you understand scan results, identify threats, and improve your security posture. Try asking about a specific threat type like phishing, URL threats, email scams, or SMS scams — or ask for security best practices!';
}

/* ─── Quick Questions ─── */
const quickQuestions = [
  'What is phishing?',
  'How to identify scams?',
  'Explain my last scan',
  'Security best practices',
];

/* ─── Typing Indicator ─── */
function TypingIndicator() {
  return (
    <div className="flex items-start gap-2.5 mb-3">
      <div className="flex-shrink-0 w-7 h-7 rounded-lg gradient-primary flex items-center justify-center">
        <Bot className="h-3.5 w-3.5 text-white" />
      </div>
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl chat-bubble-incoming px-4 py-3">
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-blue-400"
              animate={{ y: [0, -6, 0] }}
              transition={{
                duration: 0.6,
                delay: i * 0.15,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Chat Message ─── */
function ChatMessage({ message }: { message: Message }) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={cn('flex mb-3', isUser ? 'justify-end' : 'items-start gap-2.5')}
    >
      {!isUser && (
        <div className="flex-shrink-0 w-7 h-7 rounded-lg gradient-primary flex items-center justify-center mt-0.5">
          <Bot className="h-3.5 w-3.5 text-white" />
        </div>
      )}

      <div
        className={cn(
          'max-w-[80%] px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line',
          isUser
            ? 'gradient-primary text-white rounded-2xl chat-bubble-outgoing shadow-lg shadow-blue-500/10'
            : 'bg-white/5 backdrop-blur-sm border border-white/10 text-slate-200 rounded-2xl chat-bubble-incoming',
        )}
      >
        {message.content}
      </div>
    </motion.div>
  );
}

/* ─── AI Assistant Component ─── */
export default function AiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        "Hello! I'm your AI Security Assistant. Ask me about any scan results, security threats, or best practices. 🛡️",
      timestamp: new Date(),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  /* Auto-scroll to bottom */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  /* Focus input when panel opens */
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  /* Send a message */
  const sendMessage = (content: string) => {
    if (!content.trim() || isTyping) return;

    const userMsg: Message = {
      id: `usr_${Date.now()}`,
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    /* Simulate AI response delay */
    setTimeout(() => {
      const response = generateResponse(content);
      const assistantMsg: Message = {
        id: `ast_${Date.now()}`,
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setIsTyping(false);
    }, 1000);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'fixed bottom-6 right-6 z-50',
          'w-14 h-14 rounded-full',
          'gradient-primary',
          'shadow-xl shadow-blue-500/30',
          'flex items-center justify-center',
          'transition-all duration-300',
          'hover:shadow-2xl hover:shadow-blue-500/40 hover:scale-105',
          'active:scale-95',
          isOpen ? 'animate-none' : 'animate-pulse-glow',
        )}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Toggle AI assistant"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <X className="h-5 w-5 text-white" />
            </motion.div>
          ) : (
            <motion.div
              key="bot"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Bot className="h-6 w-6 text-white" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'fixed bottom-24 right-6 z-50',
              'w-96 h-[500px]',
              'bg-[#0c1222]/90 backdrop-blur-2xl',
              'border border-white/[0.08] rounded-2xl',
              'shadow-2xl shadow-black/40',
              'flex flex-col overflow-hidden',
            )}
          >
            {/* Top border glow */}
            <div className="absolute -inset-px rounded-2xl bg-gradient-to-b from-blue-500/20 via-transparent to-transparent opacity-50 pointer-events-none" />

            {/* Header */}
            <div className="relative flex items-center gap-3 px-5 py-4 border-b border-white/[0.08]">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg gradient-primary shadow-md shadow-blue-500/20">
                <Bot className="h-4 w-4 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-white flex items-center gap-1.5">
                  AI Security Assistant
                  <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                </h3>
                <p className="text-[11px] text-green-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  Online
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all duration-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-0">
              {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}
              {isTyping && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Questions */}
            {messages.length <= 1 && !isTyping && (
              <div className="px-4 pb-2">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-medium mb-2">
                  Quick questions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {quickQuestions.map((q) => (
                    <button
                      key={q}
                      onClick={() => sendMessage(q)}
                      className={cn(
                        'px-2.5 py-1 rounded-full text-[11px] font-medium',
                        'bg-blue-500/10 text-blue-400 border border-blue-500/20',
                        'hover:bg-blue-500/20 hover:border-blue-500/30',
                        'transition-all duration-200',
                        'active:scale-95',
                      )}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Area */}
            <div className="relative px-4 py-3 border-t border-white/[0.08]">
              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about security threats..."
                  disabled={isTyping}
                  className={cn(
                    'flex-1 h-10 px-3.5 rounded-xl text-sm text-white',
                    'bg-white/5 border border-white/10 placeholder:text-slate-500',
                    'transition-all duration-200',
                    'focus:outline-none focus:border-blue-500/40 focus:bg-white/[0.07]',
                    'disabled:opacity-50',
                  )}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isTyping}
                  className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center',
                    'transition-all duration-200',
                    input.trim() && !isTyping
                      ? 'gradient-primary text-white shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30'
                      : 'bg-white/5 text-slate-500 cursor-not-allowed',
                  )}
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
