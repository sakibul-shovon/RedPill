import React, { useState, useRef, useEffect } from 'react';
import { FiSend, FiX, FiMessageSquare } from 'react-icons/fi';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Add type declarations for Vite env variables
interface ImportMetaEnv {
  readonly VITE_GEMINI_API_KEY?: string;
  // add other env variables here if needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Message {
  text: string; 
  isUser: boolean;
}

const FAQ = [
  {
    question: "features",
    answer: "RedPill offers several key features:\n• Advanced movie search & filtering\n• AI-powered movie recommendations\n• Social networking with fellow movie enthusiasts\n• Comprehensive review system\n• Watchlist management\n• Community groups and discussions"
  },
  {
    question: "review",
    answer: "On RedPill, you can write reviews in multiple formats:\n• Quick ratings\n• Detailed written reviews\n• Rate specific aspects like plot, acting, cinematography\n• Vote on other users' reviews\n• Participate in community discussions"
  },
  {
    question: "recommendations",
    answer: "RedPill's AI-powered recommendation system suggests movies based on:\n• Your viewing history\n• Rating patterns\n• Genre preferences\n• Similar movies you've enjoyed\n• What your friends are watching"
  },
  {
    question: "watchlist",
    answer: "You can manage your watchlist by:\n• Adding movies you want to watch\n• Setting priority levels\n• Tracking your progress\n• Getting notifications for new releases\n• Organizing movies into custom lists"
  },
  {
    question: "hello",
    answer: "Hello! I'm RedPill's movie assistant. I can help you with information about our features, movie recommendations, reviews, and community features. What would you like to know?"
  },
  {
    question: "help",
    answer: "I can help you with:\n• Platform features\n• Movie recommendations\n• Review system\n• Watchlist management\n• Community features\n\nWhat would you like to learn more about?"
  },
  {
    question: "community",
    answer: "RedPill's community features include:\n• Movie discussion groups\n• Genre-specific communities\n• Virtual watch parties\n• Friend recommendations based on movie taste\n• Real-time chat during movie premieres"
  }
];

// Update RATE_LIMITS constant
const RATE_LIMITS = {
  REQUESTS_PER_MINUTE: 2,    // Reduced from 60 to 2
  REQUESTS_PER_DAY: 10,      // Reduced from 60 to 10
  COOLDOWN_PERIOD: 30000     // 30 seconds in milliseconds
};

interface RateLimitStorage {
  requestTimes: number[];
  dailyRequestTimes: number[];
  lastRequestTime: number;
}

const Chatbot: React.FC = () => {
  // Initialize Gemini API with environment variable
  const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
  console.log('API Key:', GEMINI_API_KEY ? 'Found' : 'Not found');
  const genAI = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null;

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      text: "👋 Welcome to RedPill! I can help you with:\n\n" +
           "• Movie recommendations\n" +
           "• Platform features\n" +
           "• Review system\n" +
           "• Watchlist management\n" +
           "• Community features\n\n" +
           "What would you like to know about?",
      isUser: false
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [rateLimitInfo, setRateLimitInfo] = useState<RateLimitStorage>(() => {
    const stored = localStorage.getItem('chatbotRateLimits');
    return stored ? JSON.parse(stored) : {
      requestTimes: [],
      dailyRequestTimes: [],
      lastRequestTime: 0
    };
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    // Clean up old rate limit data on component mount
    const now = Date.now();
    const oneDayAgo = now - 86400000;
    
    setRateLimitInfo(prev => ({
      ...prev,
      requestTimes: prev.requestTimes.filter(time => time > now - 60000),
      dailyRequestTimes: prev.dailyRequestTimes.filter(time => time > oneDayAgo)
    }));
  }, []);

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const isMovieRelatedQuestion = (input: string): boolean => {
    const movieKeywords = [
      'movie', 'film', 'watch', 'review', 'rating', 'genre', 'recommendation',
      'feature', 'community', 'watchlist', 'redpill', 'social', 'friend',
      'chat', 'group', 'discuss', 'trending', 'popular', 'new release'
    ];
    
    return movieKeywords.some(keyword => 
      input.toLowerCase().includes(keyword)
    );
  };

  const checkRateLimits = (): boolean => {
    const now = Date.now();
    const oneMinuteAgo = now - 60000;
    const oneDayAgo = now - 86400000;

    // Clean up old timestamps
    const recentRequests = rateLimitInfo.requestTimes.filter(time => time > oneMinuteAgo);
    const dailyRequests = rateLimitInfo.dailyRequestTimes.filter(time => time > oneDayAgo);

    // Check limits
    if (recentRequests.length >= RATE_LIMITS.REQUESTS_PER_MINUTE) {
      setMessages(prev => [...prev, {
        text: "You've reached the per-minute request limit. Please wait a moment before trying again.",
        isUser: false
      }]);
      return false;
    }

    if (dailyRequests.length >= RATE_LIMITS.REQUESTS_PER_DAY) {
      setMessages(prev => [...prev, {
        text: "You've reached the daily request limit. Please try using our FAQ keywords like 'features', 'review', or 'community'.",
        isUser: false
      }]);
      return false;
    }

    // Update rate limit info
    const newRateLimitInfo = {
      requestTimes: [...recentRequests, now],
      dailyRequestTimes: [...dailyRequests, now],
      lastRequestTime: now
    };
    setRateLimitInfo(newRateLimitInfo);
    localStorage.setItem('chatbotRateLimits', JSON.stringify(newRateLimitInfo));

    return true;
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = { text: inputMessage, isUser: true };
    setMessages(prev => [...prev, userMessage]);

    // Check FAQ first
    const faqMatch = FAQ.find(item => 
      inputMessage.toLowerCase().includes(item.question.toLowerCase())
    );

    if (faqMatch) {
      setMessages(prev => [...prev, { text: faqMatch.answer, isUser: false }]);
    } else if (!checkRateLimits()) {
      // Rate limit reached - message already set by checkRateLimits
      return;
    } else {
      // Continue with AI request
      try {
        // Cooldown check
        if (Date.now() - rateLimitInfo.lastRequestTime < RATE_LIMITS.COOLDOWN_PERIOD) {
          setMessages(prev => [...prev, { 
            text: "Please wait a moment before making another AI request. Try using keywords like 'features', 'review', or 'community' in the meantime.",
            isUser: false 
          }]);
          return;
        }

        if (genAI) {
  const model = genAI.getGenerativeModel({ 
    model: "gemini-1.5-flash", // CHANGE THIS LINE
    generationConfig: {
      maxOutputTokens: 200,
      temperature: 0.7,
      topP: 0.8,
      topK: 40
    }
  });

          const prompt = `You are a helpful assistant for RedPill movie platform. Keep answers brief and movie-focused. Question: ${inputMessage}`;
          
          const result = await model.generateContent(prompt);
          const response = await result.response;
          const text = response.text();
          
          setMessages(prev => [...prev, { text, isUser: false }]);
        }
      } catch (error: any) {
        console.error('Error generating response:', error);
        
        if (error.message.includes('429') || error.message.includes('quota')) {
          setMessages(prev => [...prev, { 
            text: "Let me help you with our FAQ instead. Try keywords like 'features', 'review', or 'community'.",
            isUser: false 
          }]);
        } else {
          setMessages(prev => [...prev, { 
            text: "I'll help you with our built-in responses. What would you like to know about our features?",
            isUser: false 
          }]);
        }
      }
    }

    setInputMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {/* Chat Window */}
      <div className={`absolute bottom-16 right-0 w-96 h-[500px] flex flex-col bg-white rounded-lg shadow-xl overflow-hidden transition-all duration-300 ease-in-out border border-gray-200 ${
        isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
      }`}>
        {/* Header */}
        <div className="bg-blue-600 text-white p-4 flex justify-between items-center">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <FiMessageSquare size={20} />
            RedPill Assistant
          </h3>
          <button 
            onClick={toggleChat}
            className="hover:bg-blue-700 p-1.5 rounded-full transition-colors"
          >
            <FiX size={20} />
          </button>
        </div>
        
        {/* Messages */}
        <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
          {messages.map((message, index) => (
            <div 
              key={index}
              className={`max-w-[85%] p-3 rounded-lg mb-2 ${
                message.isUser 
                  ? 'bg-blue-600 text-white ml-auto rounded-br-none' 
                  : 'bg-gray-200 text-gray-800 rounded-bl-none'
              }`}
              style={{ whiteSpace: 'pre-line' }}
            >
              {message.text}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        
        {/* Input Area */}
        <div className="p-4 border-t border-gray-200 bg-white">
          <div className="relative">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask about movies or features..."
              className="w-full p-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim()}
              className={`absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full transition-colors ${
                inputMessage.trim() 
                  ? 'text-blue-600 hover:bg-gray-100' 
                  : 'text-gray-400'
              }`}
            >
              <FiSend size={20} />
            </button>
          </div>
        </div>
      </div>
      
      {/* Toggle Button */}
      <button
        onClick={toggleChat}
        className="w-14 h-14 rounded-full bg-blue-600 text-white shadow-lg flex items-center justify-center hover:bg-blue-700 transition-colors"
      >
        {isOpen ? <FiX size={24} /> : <FiMessageSquare size={24} />}
      </button>
    </div>
  );
};

export default Chatbot;