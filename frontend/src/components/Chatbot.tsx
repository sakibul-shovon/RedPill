import React, { useEffect, useMemo, useRef, useState } from "react";
import { FiSend, FiX, FiMessageSquare } from "react-icons/fi";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { motion, AnimatePresence } from "framer-motion";

// --- Types (TS) -------------------------------------------------------------
interface Message { text: string; isUser: boolean }
interface RateLimitStorage { requestTimes: number[]; dailyRequestTimes: number[]; lastRequestTime: number }

// --- Constants --------------------------------------------------------------
const FAQ = [
  { question: "features", answer: "RedPill offers several key features:\n• Advanced movie search & filtering\n• AI-powered movie recommendations\n• Social networking with fellow movie enthusiasts\n• Comprehensive review system\n• Watchlist management\n• Community groups and discussions" },
  { question: "review", answer: "On RedPill, you can write reviews in multiple formats:\n• Quick ratings\n• Detailed written reviews\n• Rate specific aspects like plot, acting, cinematography\n• Vote on other users' reviews\n• Participate in community discussions" },
  { question: "recommendations", answer: "RedPill's AI-powered recommendation system suggests movies based on:\n• Your viewing history\n• Rating patterns\n• Genre preferences\n• Similar movies you've enjoyed\n• What your friends are watching" },
  { question: "watchlist", answer: "You can manage your watchlist by:\n• Adding movies you want to watch\n• Setting priority levels\n• Tracking your progress\n• Getting notifications for new releases\n• Organizing movies into custom lists" },
  { question: "hello", answer: "Hello! I'm RedPill's movie assistant. I can help you with information about our features, movie recommendations, reviews, and community features. What would you like to know?" },
  { question: "help", answer: "I can help you with:\n• Platform features\n• Movie recommendations\n• Review system\n• Watchlist management\n• Community features\n\nWhat would you like to learn more about?" },
  { question: "community", answer: "RedPill's community features include:\n• Movie discussion groups\n• Genre-specific communities\n• Virtual watch parties\n• Friend recommendations based on movie taste\n• Real-time chat during movie premieres" }
];

const RATE_LIMITS = { REQUESTS_PER_MINUTE: 2, REQUESTS_PER_DAY: 10, COOLDOWN_PERIOD: 30000 } as const;

// --- Component --------------------------------------------------------------
const Chatbot: React.FC = () => {
  const GEMINI_API_KEY = (import.meta as any)?.env?.VITE_GEMINI_API_KEY as string | undefined;
  const genAI = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null;

  const [isOpen, setIsOpen] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      text:
        "👋 Welcome to RedPill! I can help you with:\n\n• Movie recommendations\n• Platform features\n• Review system\n• Watchlist management\n• Community features\n\nTry a quick topic below or ask anything.",
      isUser: false,
    },
  ]);

  const [inputMessage, setInputMessage] = useState("");
  const [rateLimitInfo, setRateLimitInfo] = useState<RateLimitStorage>(() => {
    const stored = localStorage.getItem("chatbotRateLimits");
    return stored ? JSON.parse(stored) : { requestTimes: [], dailyRequestTimes: [], lastRequestTime: 0 };
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // --- Effects --------------------------------------------------------------
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isThinking]);

  useEffect(() => {
    const now = Date.now(); const oneDayAgo = now - 86400000;
    setRateLimitInfo(prev => ({
      ...prev,
      requestTimes: prev.requestTimes.filter(t => t > now - 60000),
      dailyRequestTimes: prev.dailyRequestTimes.filter(t => t > oneDayAgo),
    }));
  }, []);

  // unread dot when closed
  const lastIsBot = useMemo(() => messages.length > 0 && !messages[messages.length - 1].isUser, [messages]);
  useEffect(() => { if (!isOpen && lastIsBot) setHasUnread(true); }, [lastIsBot, isOpen]);
  useEffect(() => { if (isOpen) setHasUnread(false); }, [isOpen]);

  // close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setIsOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // --- Handlers -------------------------------------------------------------
  const toggleChat = () => setIsOpen(v => !v);

  const checkRateLimits = (): boolean => {
    const now = Date.now(), oneMinuteAgo = now - 60000, oneDayAgo = now - 86400000;
    const recent = rateLimitInfo.requestTimes.filter(t => t > oneMinuteAgo);
    const daily = rateLimitInfo.dailyRequestTimes.filter(t => t > oneDayAgo);

    if (recent.length >= RATE_LIMITS.REQUESTS_PER_MINUTE) {
      setMessages(p => [...p, { text: "You've reached the per‑minute limit. Please wait a moment.", isUser: false }]);
      return false;
    }
    if (daily.length >= RATE_LIMITS.REQUESTS_PER_DAY) {
      setMessages(p => [...p, { text: "You've reached the daily limit. Try FAQ keywords: 'features', 'review', or 'community'.", isUser: false }]);
      return false;
    }
    const updated = { requestTimes: [...recent, now], dailyRequestTimes: [...daily, now], lastRequestTime: now };
    setRateLimitInfo(updated);
    localStorage.setItem("chatbotRateLimits", JSON.stringify(updated));
    return true;
  };

  const sendMsg = (text: string, user = false) => setMessages(prev => [...prev, { text, isUser: user }]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const input = inputMessage.trim();
    sendMsg(input, true);
    setInputMessage("");

    const faqMatch = FAQ.find(item => input.toLowerCase().includes(item.question.toLowerCase()));
    if (faqMatch) { sendMsg(faqMatch.answer, false); return; }

    if (!checkRateLimits()) return;

    try {
      if (Date.now() - rateLimitInfo.lastRequestTime < RATE_LIMITS.COOLDOWN_PERIOD) {
        sendMsg("Please wait a moment before another AI request. Try 'features', 'review', or 'community' meanwhile.");
        return;
      }

      if (genAI) {
        setIsThinking(true);
        const model = genAI.getGenerativeModel({
          model: "gemini-1.5-flash",
          generationConfig: { maxOutputTokens: 220, temperature: 0.6, topP: 0.8, topK: 40 },
        });
        const prompt = `You are a concise, movie‑savvy assistant for the RedPill platform. Keep answers short and practical. Question: ${input}`;
        const result = await model.generateContent(prompt);
        const text = (await result.response).text();
        sendMsg(text);
      }
    } catch (error: any) {
      const msg = String(error?.message || "");
      if (msg.includes("429") || msg.includes("quota")) {
        sendMsg("Let me help with our FAQ instead. Try 'features', 'review', or 'community'.");
      } else {
        sendMsg("I'll help using built‑in responses. What would you like to know about our features?");
      }
    } finally {
      setIsThinking(false);
    }
  };

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSendMessage();
  };

  const quickPills = ["features", "recommendations", "watchlist", "review", "community"] as const;

  // --- Render ---------------------------------------------------------------
  return (
    <div className="fixed bottom-5 right-5 z-50">
      {/* PANEL */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="absolute bottom-16 right-0 w-[380px] sm:w-96 h-[520px] flex flex-col bg-black/70 backdrop-blur-xl border border-white/15 rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="relative p-3.5 border-b border-white/10">
              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-yellow-400 text-black font-bold flex items-center justify-center">RP</div>
                  <div>
                    <h3 className="font-semibold text-white leading-tight">RedPill Assistant</h3>
                    <div className="flex items-center gap-1 text-[11px] text-gray-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Online
                    </div>
                  </div>
                </div>
                <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition" aria-label="Close chat">
                  <FiX size={18} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 p-4 overflow-y-auto bg-gradient-to-b from-transparent to-black/10">
              {messages.map((m, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className={[
                    "max-w-[86%] p-3 rounded-2xl mb-2 whitespace-pre-line",
                    m.isUser
                      ? "ml-auto text-black bg-yellow-400 rounded-br-none shadow"
                      : "text-gray-100 bg-white/10 border border-white/10 rounded-bl-none backdrop-blur"
                  ].join(" ")}
                >
                  {m.text}
                </motion.div>
              ))}

              {/* Quick pills when just opened */}
              {messages.length <= 1 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {quickPills.map((q) => (
                    <button
                      key={q}
                      onClick={() => { setInputMessage(q); setTimeout(handleSendMessage, 0); }}
                      className="px-2.5 py-1 rounded-full text-xs bg-white/10 border border-white/15 text-gray-200 hover:bg-white/15"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {/* Typing */}
              <AnimatePresence>
                {isThinking && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="inline-flex items-center gap-2 px-3 py-2 rounded-2xl bg-white/10 border border-white/10">
                    <span className="sr-only">Assistant is typing</span>
                    <span className="h-2 w-2 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.2s]" />
                    <span className="h-2 w-2 rounded-full bg-gray-400 animate-bounce" />
                    <span className="h-2 w-2 rounded-full bg-gray-400 animate-bounce [animation-delay:0.2s]" />
                  </motion.div>
                )}
              </AnimatePresence>

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t border-white/10 bg-black/50 backdrop-blur">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="Ask about movies or features…"
                  className="flex-1 rounded-xl bg-white/5 text-white placeholder:text-gray-400 border border-white/10 focus:outline-none focus:ring-2 focus:ring-yellow-400/40 py-2.5 pr-10 pl-3"
                  aria-label="Message"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim()}
                  className={`absolute right-1.5 top-1/2 -translate-y-1/2 p-2 rounded-lg transition ${
                    inputMessage.trim()
                      ? "bg-yellow-400 text-black hover:brightness-105"
                      : "bg-white/10 text-gray-400 cursor-not-allowed"
                  }`}
                  title="Send"
                  aria-label="Send"
                >
                  <FiSend size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle button */}
      <button
        onClick={toggleChat}
        className="relative w-14 h-14 rounded-full text-yellow-500 bg-gradient-to-b from-white/6 to-white/3 backdrop-blur-md border border-white/10 flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
        aria-label="Toggle chat"
        title={isOpen ? "Close" : "Chat"}
      >
        <div className="absolute -inset-0.5 rounded-full bg-gradient-to-r from-yellow-400 to-yellow-300 opacity-0 group-hover:opacity-100 blur-lg" />
        <div className="relative z-10">
          {isOpen ? <FiX size={20} className="text-white" /> : <FiMessageSquare size={20} className="text-yellow-400" />}
        </div>
        {hasUnread && !isOpen && (
          <span className="absolute -top-1 -right-1 h-5 min-w-[20px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center border border-white/20">1</span>
        )}
        {/* subtle halo */}
        <span className="absolute inset-0 rounded-full ring-2 ring-yellow-400/20 opacity-70" aria-hidden />
      </button>
    </div>
  );
};

export default Chatbot;

/*
Design notes:
- Accent color follows IMDb‑like yellow (Tailwind: bg-yellow-400) to match your site.
- Subtle glass panel, clean bubbles, round send button → more professional, less flashy.
- Unread badge appears on the toggle button when a new assistant message arrives while closed.
- ESC closes the chat; Enter sends.
*/
