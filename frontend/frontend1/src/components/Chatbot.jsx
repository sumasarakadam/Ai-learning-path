import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { aiService } from '../services/api';

const Chatbot = ({ isOpen, onClose, user }) => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `Hi ${user?.name || 'there'}! I'm your AI Personal Coach. How can I help you today?` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // History for Gemini (excluding the current user message)
      // Gemini expects: [ { role: 'user', parts: [...] }, { role: 'model', parts: [...] } ]
      // It MUST start with 'user' role if history is provided.
      const history = messages
        .filter((_, idx) => idx > 0) // Skip welcome message
        .map(m => ({
          role: m.role,
          content: m.content
        }));

      const res = await aiService.chat(input, history, user?.id);
      const aiMessage = { role: 'assistant', content: res.data.response };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error. Please try again later." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="fixed bottom-8 right-8 w-96 h-[500px] bg-white/80 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl border border-white/20 z-50 flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="p-6 bg-gradient-to-r from-violet-600 to-indigo-600 text-white flex justify-between items-center shadow-lg">
            <div className="flex items-center gap-3">
              <span className="text-3xl">🤖</span>
              <div>
                <h3 className="font-black text-sm uppercase tracking-widest">AI Coach</h3>
                <div className="flex items-center gap-2">
                   <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></div>
                   <p className="text-[10px] font-bold opacity-80">Always Online</p>
                </div>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-full transition-all"
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div className="flex-grow overflow-y-auto p-6 space-y-6 bg-gradient-to-b from-transparent to-slate-50/50">
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] p-4 rounded-3xl text-sm leading-relaxed shadow-md transition-all ${
                  m.role === 'user' 
                    ? 'bg-gradient-to-br from-violet-600 to-indigo-700 text-white rounded-tr-none font-medium' 
                    : 'bg-slate-800 text-white rounded-tl-none border border-slate-700 font-normal'
                }`}>
                  {m.content}
                </div>
              </motion.div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white/90 p-4 rounded-3xl rounded-tl-none shadow-md border border-slate-100 flex gap-1.5">
                  <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce delay-100"></div>
                  <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce delay-200"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
 
          {/* Input */}
          <form onSubmit={handleSend} className="p-6 bg-white border-t border-slate-100 flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              className="flex-grow bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all shadow-inner"
            />
            <button 
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-gradient-to-r from-violet-600 to-indigo-600 h-12 w-12 flex items-center justify-center text-white rounded-2xl hover:shadow-violet-200 hover:shadow-xl active:scale-95 transition-all disabled:opacity-50 shadow-lg"
            >
              <span className="text-xl">🚀</span>
            </button>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Chatbot;
