import React, { useState, useEffect, useRef } from 'react';
import { Message } from '../types';
import { createChatSession, sendMessageToChat } from '../services/geminiService';
import { Send, Bot, User, Sparkles, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Chat, GenerateContentResponse } from '@google/genai';

interface Props {
  contextData?: string;
}

export const ChatBot: React.FC<Props> = ({ contextData }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "Merhaba! Ben eğitim asistanınızım. Okul, öğretim stratejileri veya detaylı analiz hakkında bana her şeyi sorabilirsiniz." }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatSessionRef = useRef<Chat | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize or Reset chat when context changes (new school search)
  useEffect(() => {
    chatSessionRef.current = createChatSession(contextData);
    // If context changes, we could optionally clear messages or add a system note
    if (contextData) {
        setMessages(prev => [...prev, { role: 'model', text: "Yeni okul raporunu inceledim. Bununla ilgili özel sorularınız var mı?" }]);
    }
  }, [contextData]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || !chatSessionRef.current || isLoading) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
        // Add a placeholder for the streaming response
        setMessages(prev => [...prev, { role: 'model', text: '', isThinking: true }]);
        
        const stream = await sendMessageToChat(chatSessionRef.current!, userMessage);
        
        let fullText = '';
        
        for await (const chunk of stream) {
            const c = chunk as GenerateContentResponse;
            if (c.text) {
                fullText += c.text;
                setMessages(prev => {
                    const newMessages = [...prev];
                    const lastMsg = newMessages[newMessages.length - 1];
                    // Update the last message
                    if (lastMsg.role === 'model') {
                        lastMsg.text = fullText;
                        lastMsg.isThinking = false; // Started receiving text, so thinking is arguably done or happening in parallel
                    }
                    return newMessages;
                });
            }
        }
    } catch (error) {
        console.error("Chat error", error);
        setMessages(prev => [...prev, { role: 'model', text: "Şu anda düşünürken bir sorun yaşıyorum. Lütfen tekrar deneyin." }]);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="bg-slate-800 p-4 flex items-center justify-between text-white">
        <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-primary-400" />
            <span className="font-semibold">Yapay Zeka Danışmanı</span>
        </div>
        <div className="flex items-center gap-1 text-xs bg-slate-700 px-2 py-1 rounded-full text-primary-200 border border-slate-600">
            <Sparkles className="w-3 h-3" />
            <span>Gemini 3 Pro Düşünme Modu</span>
        </div>
      </div>

      {/* Messages Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'model' && (
                <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-5 h-5 text-primary-600" />
                </div>
            )}
            
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                msg.role === 'user' 
                ? 'bg-primary-600 text-white rounded-br-none' 
                : 'bg-white text-slate-700 border border-slate-200 rounded-bl-none'
            }`}>
                {msg.isThinking && !msg.text ? (
                   <div className="flex items-center gap-2 text-slate-400 italic">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Düşünülüyor...</span>
                   </div> 
                ) : (
                    <div className="markdown-body">
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                    </div>
                )}
            </div>

            {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-slate-500" />
                </div>
            )}
          </div>
        ))}
      </div>

      {/* Input Area */}
      <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-100">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tavsiye veya açıklama isteyin..."
            disabled={isLoading}
            className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-primary-500 focus:border-primary-500 block w-full pl-4 pr-12 py-3"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className={`absolute right-2 p-2 rounded-lg transition-colors ${
                isLoading || !input.trim() 
                ? 'text-slate-300 cursor-not-allowed' 
                : 'text-primary-600 hover:bg-primary-50'
            }`}
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </div>
      </form>
    </div>
  );
};