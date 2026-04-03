import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Sparkles, 
  BookOpen, 
  TrendingUp, 
  Globe, 
  ShoppingBag, 
  Plane, 
  GraduationCap, 
  ArrowRight,
  Loader2,
  AlertCircle,
  History,
  Trash2,
  ExternalLink,
  Copy,
  Check
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { generateResearchResponse } from './services/geminiService';
import { cn } from './lib/utils';

interface ResearchHistory {
  id: string;
  query: string;
  response: string;
  timestamp: number;
}

const QUICK_TOPICS = [
  { icon: GraduationCap, label: 'Education', query: 'Explain the concept of Quantum Entanglement for a high school student.' },
  { icon: TrendingUp, label: 'Finance', query: 'What are the best investment strategies for early 2026?' },
  { icon: Plane, label: 'Travel', query: 'Plan a 3-day cultural itinerary for Kyoto, Japan.' },
  { icon: ShoppingBag, label: 'Shopping', query: 'Compare the top 3 noise-canceling headphones available right now.' },
  { icon: Globe, label: 'Technology', query: 'What are the most significant breakthroughs in AI this year?' },
];

export default function App() {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentResponse, setCurrentResponse] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ResearchHistory[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const responseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedHistory = localStorage.getItem('research_history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  const saveToHistory = (query: string, response: string) => {
    const newEntry: ResearchHistory = {
      id: crypto.randomUUID(),
      query,
      response,
      timestamp: Date.now(),
    };
    setHistory(prev => {
      const updated = [newEntry, ...prev].slice(0, 20);
      localStorage.setItem('research_history', JSON.stringify(updated));
      return updated;
    });
  };

  const handleSearch = async (searchQuery: string = query) => {
    if (!searchQuery.trim()) return;
    
    setIsLoading(true);
    setError(null);
    setCurrentResponse(null);
    setQuery(searchQuery);

    try {
      const result = await generateResearchResponse(searchQuery);
      setCurrentResponse(result);
      saveToHistory(searchQuery, result);
      
      // Scroll to response
      setTimeout(() => {
        responseRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('research_history');
  };

  const copyToClipboard = () => {
    if (currentResponse) {
      navigator.clipboard.writeText(currentResponse);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-30 w-full bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <Sparkles className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-display font-bold tracking-tight text-slate-900">
              OmniSearch <span className="text-blue-600">AI</span>
            </h1>
          </div>
          
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
            title="Research History"
          >
            <History className="w-6 h-6" />
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl sm:text-5xl font-display font-bold text-slate-900 mb-4 tracking-tight">
            Deep Research, <span className="text-blue-600 italic">Simplified.</span>
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Your multi-domain assistant for education, finance, travel, and more. 
            Get structured insights and verified resources in seconds.
          </p>
        </motion.div>

        {/* Search Bar */}
        <div className="relative mb-12">
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="What would you like to research today?"
              className="block w-full pl-12 pr-32 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all text-lg placeholder:text-slate-400"
            />
            <div className="absolute inset-y-2 right-2 flex items-center">
              <button
                onClick={() => handleSearch()}
                disabled={isLoading || !query.trim()}
                className="h-full px-6 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-medium rounded-xl transition-all flex items-center gap-2 shadow-md shadow-blue-100"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                <span>Research</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Topics */}
        {!currentResponse && !isLoading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12"
          >
            {QUICK_TOPICS.map((topic, idx) => (
              <button
                key={idx}
                onClick={() => {
                  handleSearch(topic.query);
                }}
                className="flex items-start gap-4 p-4 bg-white border border-slate-200 rounded-xl hover:border-blue-300 hover:shadow-md hover:shadow-blue-50 transition-all text-left group"
              >
                <div className="p-2 bg-slate-100 rounded-lg group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                  <topic.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 mb-1">{topic.label}</h3>
                  <p className="text-sm text-slate-500 line-clamp-2">{topic.query}</p>
                </div>
              </button>
            ))}
          </motion.div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="relative mb-6">
              <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
              <Sparkles className="absolute inset-0 m-auto w-6 h-6 text-blue-600 animate-pulse" />
            </div>
            <h3 className="text-xl font-display font-semibold text-slate-900 mb-2">Analyzing the web...</h3>
            <p className="text-slate-500 animate-pulse">Gathering insights and verified resources for you.</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-6 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-4 mb-8"
          >
            <AlertCircle className="w-6 h-6 text-red-600 shrink-0" />
            <div>
              <h3 className="font-semibold text-red-900 mb-1">Research Failed</h3>
              <p className="text-red-700">{error}</p>
              <button 
                onClick={() => handleSearch()}
                className="mt-3 text-sm font-bold text-red-600 hover:text-red-800 flex items-center gap-1"
              >
                Try Again <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* Response Section */}
        <AnimatePresence mode="wait">
          {currentResponse && (
            <motion.div
              key="response"
              ref={responseRef}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white border border-slate-200 rounded-3xl shadow-xl shadow-slate-200/50 overflow-hidden mb-12"
            >
              <div className="bg-slate-900 px-8 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-white">
                  <BookOpen className="w-5 h-5 text-blue-400" />
                  <span className="font-display font-semibold">Research Report</span>
                </div>
                <div className="text-slate-400 text-sm font-mono">
                  {new Date().toLocaleDateString()}
                </div>
              </div>
              <div className="p-8 sm:p-10">
                <div className="markdown-body">
                  <ReactMarkdown>{currentResponse}</ReactMarkdown>
                </div>
              </div>
              <div className="bg-slate-50 px-8 py-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-sm text-slate-500 italic">
                  "Think like a researcher, act like a mentor."
                </p>
                <div className="flex items-center gap-3">
                   <button 
                    onClick={copyToClipboard}
                    className={cn(
                      "px-4 py-2 text-sm font-medium rounded-lg transition-all flex items-center gap-2",
                      copied ? "text-green-600 bg-green-50" : "text-slate-600 hover:text-blue-600 hover:bg-blue-50"
                    )}
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? "Copied!" : "Copy Report"}
                  </button>
                  <button 
                    onClick={() => {
                      setQuery('');
                      setCurrentResponse(null);
                    }}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-all"
                  >
                    New Research
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* History Sidebar Overlay */}
      <AnimatePresence>
        {showHistory && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistory(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white z-50 shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <History className="w-5 h-5 text-blue-600" />
                  <h2 className="text-xl font-display font-bold text-slate-900">Research History</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={clearHistory}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    title="Clear History"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => setShowHistory(false)}
                    className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all"
                  >
                    <ArrowRight className="w-6 h-6" />
                  </button>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {history.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                      <History className="w-8 h-8 text-slate-300" />
                    </div>
                    <h3 className="font-semibold text-slate-900 mb-1">No history yet</h3>
                    <p className="text-slate-500 text-sm">Your research reports will appear here.</p>
                  </div>
                ) : (
                  history.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setQuery(item.query);
                        setCurrentResponse(item.response);
                        setShowHistory(false);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-full p-4 bg-white border border-slate-100 rounded-xl hover:border-blue-200 hover:shadow-sm transition-all text-left group"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                          {new Date(item.timestamp).toLocaleDateString()}
                        </span>
                        <ExternalLink className="w-3 h-3 text-slate-300 group-hover:text-blue-500 transition-colors" />
                      </div>
                      <h4 className="font-semibold text-slate-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
                        {item.query}
                      </h4>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="py-8 border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-500 text-sm mb-2">
            Powered by Gemini AI & OmniSearch Research Engine
          </p>
          <div className="flex items-center justify-center gap-6">
            <a href="#" className="text-xs font-medium text-slate-400 hover:text-blue-600 transition-colors">Privacy Policy</a>
            <a href="#" className="text-xs font-medium text-slate-400 hover:text-blue-600 transition-colors">Terms of Service</a>
            <a href="#" className="text-xs font-medium text-slate-400 hover:text-blue-600 transition-colors">Contact Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
