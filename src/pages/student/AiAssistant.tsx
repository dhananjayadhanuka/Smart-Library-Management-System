import { useState, useRef, useEffect } from 'react';
import React from 'react';
import { Bot, User, Send, Loader2 } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function AiAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hi! I am your Library AI Assistant. I can help you find books, summarize topics, or answer questions about the library.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userMessage,
          context: "You are talking to a student in a university library system."
        })
      });

      if (!response.ok) throw new Error('API Error');
      const data = await response.json();
      
      setMessages(prev => [...prev, { role: 'assistant', content: data.text }]);
    } catch (error) {
      console.error("Chat Error", error);
      setMessages(prev => [...prev, { role: 'assistant', content: "I'm sorry, I'm having trouble connecting right now. Please try again later." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-6rem)] md:h-[calc(100vh-8rem)] flex flex-col bg-white md:rounded-xl md:shadow-[0_2px_10px_rgba(44,41,38,0.04)] md:border border-[#E8E2D9] overflow-hidden">
      <div className="px-6 py-4 border-b border-[#E8E2D9] bg-[#F5F2EE] flex items-center">
        <div className="h-10 w-10 bg-[#4A5D4E] rounded-full flex items-center justify-center mr-4 text-white">
          <Bot className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-xl font-serif font-bold text-[#2C2926]">AI Library Assistant</h2>
          <p className="text-xs text-[#8C8479] font-bold uppercase tracking-wider mt-0.5">Powered by Gemini</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#FDFCFB]">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-[#E8E2D9] ml-3 text-[#2C2926]' : 'bg-[#F5F2EE] mr-3 text-[#4A5D4E]'}`}>
                {msg.role === 'user' ? <User className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
              </div>
              <div className={`px-4 py-3 rounded-2xl ${msg.role === 'user' ? 'bg-[#4A5D4E] text-white rounded-tr-sm' : 'bg-white border border-[#E8E2D9] shadow-sm text-[#2C2926] rounded-tl-sm'}`}>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</p>
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="flex max-w-[80%] flex-row">
              <div className="flex-shrink-0 h-8 w-8 rounded-full bg-[#F5F2EE] mr-3 flex items-center justify-center text-[#4A5D4E]">
                <Bot className="h-5 w-5" />
              </div>
              <div className="px-4 py-3 rounded-2xl bg-white border border-[#E8E2D9] shadow-sm text-[#8C8479] rounded-tl-sm flex items-center space-x-2">
                <Loader2 className="h-4 w-4 animate-spin text-[#4A5D4E]" />
                <span className="text-sm font-medium">Thinking...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-[#E8E2D9] bg-white">
        <form onSubmit={handleSend} className="relative">
          <input
            type="text"
            className="w-full pl-4 pr-12 py-3 bg-[#FDFCFB] border border-[#E8E2D9] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A5D4E] focus:border-[#4A5D4E] transition-all text-[#2C2926] placeholder-[#8C8479]"
            placeholder="Ask about a book, topic, or library rules..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <button 
            type="submit" 
            disabled={!input.trim() || loading}
            className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 bg-[#4A5D4E] text-white rounded-md flex items-center justify-center hover:bg-[#3D4C40] transition-colors disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
