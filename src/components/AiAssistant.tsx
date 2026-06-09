import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, RefreshCw, Copy, Check, CopyCheck, FileText, Bot, HelpCircle, FileCheck2, Lightbulb, AlertCircle, Smile, Trash2, ArrowRight, History, MessageCircle } from 'lucide-react';
import { Message, Faq, CannedReply, Review } from '../types';

interface AiAssistantProps {
  faqs: Faq[];
  replies: CannedReply[];
  reviews: Review[];
}

interface HistoryItem {
  id: string;
  query: string;
  response: string;
  timestamp: string;
}

export default function AiAssistant({ faqs, replies, reviews }: AiAssistantProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'rewrite' | 'history'>('chat');
  
  // Chat state
  const [chatInput, setChatInput] = useState('');
  const [sellerDraft, setSellerDraft] = useState('');
  const [chatHistory, setChatHistory] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'আসসালামু আলাইকুম! আমি Insaf AI সেলস অ্যাসিস্ট্যান্ট। আপনার কাস্টমারের প্রশ্নটি আমাকে বলুন বা বাম পাশের সহকারী বক্সে লিখুন। আমি আপনার স্টোর করা তথ্য পর্যালোচনা করে একটি আকর্ষণীয় ও ভদ্র উত্তর তৈরি করে দেব।',
      timestamp: new Date()
    }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [copiedChatText, setCopiedChatText] = useState(false);
  const [copiedMsgIndex, setCopiedMsgIndex] = useState<number | null>(null);

  // Quick Direct Chat input
  const [directInput, setDirectInput] = useState('');

  // Rewriter state
  const [draftInput, setDraftInput] = useState('');
  const [variations, setVariations] = useState<string[]>([]);
  const [isRewriteLoading, setIsRewriteLoading] = useState(false);
  const [rewriteError, setRewriteError] = useState<string | null>(null);
  const [copiedVariationIndex, setCopiedVariationIndex] = useState<number | null>(null);

  // Saved Reply History
  const [replyHistory, setReplyHistory] = useState<HistoryItem[]>([]);

  // Bottom scroll ref
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Load History on Mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('insaf_chat_history');
      if (saved) {
        setReplyHistory(JSON.parse(saved));
      }
    } catch(e) {
      console.error('Could not load history');
    }
  }, []);

  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, isChatLoading]);

  const saveReplyToHistory = (query: string, response: string) => {
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      query,
      response,
      timestamp: new Date().toISOString()
    };
    const updatedHistory = [newItem, ...replyHistory].slice(0, 50); // Keep last 50
    setReplyHistory(updatedHistory);
    localStorage.setItem('insaf_chat_history', JSON.stringify(updatedHistory));
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    let userContent = chatInput.trim();
    if (sellerDraft.trim()) {
      userContent += `\n\n[হিন্ট: ${sellerDraft.trim()}]`;
    }

    const userMsg: Message = {
      role: 'user',
      content: userContent,
      timestamp: new Date()
    };

    setChatHistory(prev => [...prev, userMsg]);
    setIsChatLoading(true);
    setChatError(null);

    const originalInput = chatInput;
    const originalDraft = sellerDraft;
    
    setChatInput('');
    setSellerDraft('');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: originalInput.trim(),
          sellerDraft: originalDraft.trim(),
          faqs,
          replies,
          reviews
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to get answer');

      const assistantMsg: Message = {
        role: 'assistant',
        content: data.reply,
        timestamp: new Date()
      };

      setChatHistory(prev => [...prev, assistantMsg]);
      saveReplyToHistory(originalInput.trim(), data.reply);
    } catch (err: any) {
      setChatError(err.message || 'নেটওয়ার্ক বা সিস্টেম এরর।');
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleDirectChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!directInput.trim() || isChatLoading) return;

    const userMsg: Message = {
      role: 'user',
      content: directInput.trim(),
      timestamp: new Date()
    };

    setChatHistory(prev => [...prev, userMsg]);
    setDirectInput('');
    setIsChatLoading(true);
    setChatError(null);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg.content,
          faqs,
          replies,
          reviews
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to get answer');

      const assistantMsg: Message = {
        role: 'assistant',
        content: data.reply,
        timestamp: new Date()
      };

      setChatHistory(prev => [...prev, assistantMsg]);
      saveReplyToHistory(userMsg.content, data.reply);
    } catch (err: any) {
      setChatError(err.message || 'নেটওয়ার্ক বা সিস্টেম এরর।');
    } finally {
      setIsChatLoading(false);
    }
  };

  const applyPreset = (customerQ: string, customA: string) => {
    setChatInput(customerQ);
    setSellerDraft(customA);
  };

  const handleRewriteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftInput.trim() || isRewriteLoading) return;

    setIsRewriteLoading(true);
    setRewriteError(null);
    setVariations([]);

    try {
      const response = await fetch('/api/variations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          draft: draftInput.trim(),
          faqs,
          replies,
          reviews
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to rewrite draft');

      setVariations(data.variations || []);
    } catch (err: any) {
      setRewriteError(err.message || 'Error communicating with AI.');
    } finally {
      setIsRewriteLoading(false);
    }
  };

  const copyToClipboard = (text: string, type: 'chat' | 'rewrite', index?: number) => {
    navigator.clipboard.writeText(text);
    if (type === 'chat') {
      if (index !== undefined) {
        setCopiedMsgIndex(index);
        setTimeout(() => setCopiedMsgIndex(null), 2000);
      } else {
        setCopiedChatText(true);
        setTimeout(() => setCopiedChatText(false), 2000);
      }
    } else if (type === 'rewrite' && index !== undefined) {
      setCopiedVariationIndex(index);
      setTimeout(() => setCopiedVariationIndex(null), 2000);
    }
  };

  const clearChatHistory = () => {
    if (window.confirm("আপনি কি চ্যাট হিস্ট্রি মুছে ফেলতে চান?")) {
      setChatHistory([
        {
          role: 'assistant',
          content: 'চ্যাট হিস্ট্রি রিসেট করা হয়েছে। আপনার নতুন কাস্টমার মেসেজ এখানে প্রসেস করুন।',
          timestamp: new Date()
        }
      ]);
    }
  };

  const clearSavedHistory = () => {
    if (window.confirm("আপনি কি আপনার গত কথোপকথনের রিপ্লাই হিস্ট্রি সম্পূর্ণ মুছে ফেলতে চান?")) {
      setReplyHistory([]);
      localStorage.removeItem('insaf_chat_history');
    }
  };

  const cleanLastChatReply = chatHistory.filter(m => m.role === 'assistant').slice(-1)[0]?.content || '';

  return (
    <div id="ai-assistant-container" className="space-y-4">
      {/* Tab Selectors */}
      <div className="flex border-b border-slate-200 overflow-x-auto custom-scrollbar">
        <button
          onClick={() => setActiveTab('chat')}
          className={`px-3.5 py-2.5 text-[11px] sm:text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'chat'
              ? 'border-orange-500 text-orange-600 bg-orange-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Bot className={`w-3.5 h-3.5 ${activeTab === 'chat' ? 'text-orange-600' : 'text-slate-400'}`} />
          স্কিল্ড এআই চ্যাটবট (AI Chat)
        </button>
        <button
          onClick={() => setActiveTab('rewrite')}
          className={`px-3.5 py-2.5 text-[11px] sm:text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'rewrite'
              ? 'border-orange-500 text-orange-600 bg-orange-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className={`w-3.5 h-3.5 ${activeTab === 'rewrite' ? 'text-orange-600' : 'text-slate-400'}`} />
          মেসেজ রি-রাইটার (Rewrite)
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-3.5 py-2.5 text-[11px] sm:text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'history'
              ? 'border-orange-500 text-orange-600 bg-orange-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <History className={`w-3.5 h-3.5 ${activeTab === 'history' ? 'text-orange-600' : 'text-slate-400'}`} />
          রিপ্লাই হিস্ট্রি
        </button>
      </div>

      {/* Tab Content 1: Chat Assistant & Chatbot */}
      {activeTab === 'chat' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          
          {/* Left Column: Direct Helper Input Panel & Presets */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            
            {/* Quick Presets for Demo */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
              <h4 className="text-[11px] font-bold tracking-wider uppercase text-slate-500 mb-3 flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                কুইক ডেমো টেমপ্লেট
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  ["ঢাকার বাইরে কি ডেলিভারি হবে ভাই?", "ঢাকার বাইরে ক্যাশ অন ডেলিভারি দেওয়া যাবে। চার্জ ১৫০ টাকা।"],
                  ["প্রোডাক্টের কোন রিভিউ আছে ভাই?", "আমাদের পেইজে অনেক ভালো রিভিউ রয়েছে।"],
                  ["দাম অনেক বেশি মনে হচ্ছে। কমানো যায় না?", "২ বা তার বেশি অর্ডারে ১০% ডিসকাউন্ট দিতে পারবো।"],
                  ["কীভাবে অর্ডার কনফার্ম করতে হবে?", "নিজের নাম, মোবাইল নম্বর এবং ঠিকানা প্রদান করুন।"]
                ].map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => applyPreset(item[0], item[1])}
                    className="p-2.5 text-left bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-200 rounded-lg transition-all text-[11px] text-slate-700 font-semibold truncate flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowRight className="w-3 h-3 text-orange-400 shrink-0" />
                    {item[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Smart Formulation Form */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between shadow-sm">
              <div>
                <h3 className="font-bold text-sm text-slate-800 mb-1.5 flex items-center gap-1.5">
                  <Bot className="w-4 h-4 text-orange-500" />
                  উন্নত উত্তর ফর্মুলেশন
                </h3>
                <p className="text-slate-500 text-[11px] mb-4 leading-relaxed font-medium">
                  এখানে কাস্টমারের সঠিক বার্তাটি লিখুন। আপনি চাইলে নিজের স্পেশাল নির্দেশ বা পয়েন্টও দিতে পারেন।
                </p>
                
                <form onSubmit={handleChatSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] text-slate-700 font-bold block">
                      কাস্টমারের প্রশ্ন (Customer Message):
                    </label>
                    <textarea
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="যেমনঃ ঢাকার বাইরে কি হোম ডেলিভারি দেওয়া সম্ভব?..."
                      rows={3}
                      required
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-[12px] text-slate-900 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 placeholder-slate-400 font-medium leading-relaxed resize-y"
                    />
                  </div>

                  {/* Optional Seller Hint / Answer keypoint */}
                  <div className="space-y-1.5 bg-orange-50/50 p-3 border border-orange-100 rounded-lg">
                    <label className="text-[11px] text-orange-800 font-bold flex items-center justify-between">
                      আপনার সংকেত / উত্তর (ঐচ্ছিক):
                      <span className="text-[9px] bg-orange-200 text-orange-800 px-1.5 py-0.5 rounded font-extrabold uppercase">Hint</span>
                    </label>
                    <input
                      type="text"
                      value={sellerDraft}
                      onChange={(e) => setSellerDraft(e.target.value)}
                      placeholder="উদাহরণ: ডেলিভারি ১৬০ টাকা, বিকাশ করতে হবে ৫০০।"
                      className="w-full bg-white border border-orange-200 rounded-lg px-3 py-2 text-[12px] text-slate-900 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 placeholder-slate-400 font-medium"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isChatLoading || !chatInput.trim()}
                    className="w-full inline-flex justify-center items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-4 py-2.5 rounded-lg transition-all cursor-pointer disabled:opacity-50 shadow-md"
                  >
                    {isChatLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        উত্তর বানানো হচ্ছে...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        স্মার্ট উত্তর জেনারেট করুন
                      </>
                    )}
                  </button>
                </form>
              </div>

              {chatError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-red-600 text-xs mt-4 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{chatError}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Live Chatbot Conversation Stream */}
          <div className="lg:col-span-7 flex flex-col h-full min-h-[450px]">
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col flex-1 h-full shadow-sm justify-between">
              
              {/* Header inside chat box */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse shrink-0" />
                  <span className="font-bold text-slate-800 text-xs">ইন্টারেক্টিভ সেলস কনভারসেশন</span>
                </div>
                <button
                  type="button"
                  onClick={clearChatHistory}
                  className="px-2 py-1 hover:bg-slate-50 border border-transparent hover:border-slate-200 text-slate-400 hover:text-red-500 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                >
                  <Trash2 className="w-3 h-3" />
                  মুছে ফেলুন
                </button>
              </div>

              {/* Chat Message Window */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-2 min-h-[280px] max-h-[460px] pb-3 custom-scrollbar">
                {chatHistory.map((msg, index) => {
                  const isUser = msg.role === 'user';
                  const isCopied = copiedMsgIndex === index;
                  
                  return (
                    <div
                      key={index}
                      className={`flex flex-col max-w-[85%] sm:max-w-[75%] ${
                        isUser ? 'ml-auto items-end animate-fade-in' : 'mr-auto items-start'
                      }`}
                    >
                      {/* Name tag */}
                      <div className="flex items-center gap-1.5 mb-1 text-[10px] font-bold text-slate-500">
                        {isUser ? (
                          <span>আপনি (Seller)</span>
                        ) : (
                          <span className="text-orange-600 flex items-center gap-1">
                            <Bot className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                            Insaf AI বট
                          </span>
                        )}
                        <span className="text-slate-300">•</span>
                        <span className="text-slate-400 font-medium">
                          {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      {/* Bubble content */}
                      <div className={`p-3.5 rounded-2xl text-[12px] sm:text-sm whitespace-pre-wrap leading-relaxed relative group shadow-sm ${
                        isUser
                          ? 'bg-slate-100 text-slate-800 rounded-tr-sm border border-slate-200 font-medium'
                          : 'bg-orange-50 border border-orange-200/60 text-slate-900 rounded-tl-sm font-medium'
                      }`}>
                        {msg.content}

                        {/* Hover Quick copy button for Assistant reply */}
                        {!isUser && (
                          <div className="mt-3 pt-2 border-t border-orange-200/50 flex flex-col sm:flex-row items-end sm:items-center justify-between gap-2">
                             <span className="text-[9px] text-orange-400 font-medium italic">Powered by Insaf AI</span>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(msg.content, 'chat', index)}
                              className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                                isCopied
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-white hover:bg-orange-100 text-orange-600 shadow-sm border border-orange-200'
                              }`}
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3 h-3" /> কপি হয়েছে
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" /> কপি করুন
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {isChatLoading && (
                  <div className="flex items-start gap-2 mr-auto max-w-[80%] animate-pulse">
                    <div className="p-1.5 bg-orange-100 rounded-full text-orange-500 mt-1 shrink-0">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold text-slate-500">AI উত্তর তৈরি করছে...</span>
                      <div className="p-3 bg-slate-50 rounded-2xl rounded-tl-sm border border-slate-200 text-slate-500 text-xs mt-1">
                        আপনার স্টোর ডেটা সোর্স প্রস্তুত করা হচ্ছে। একটু অপেক্ষা করুন...
                      </div>
                    </div>
                  </div>
                )}
                
                <div ref={chatBottomRef} />
              </div>

              {/* Bottom Interactive Dialog entry for Freeform general chatting */}
              <div className="mt-4 pt-4 border-t border-slate-100">
                <form onSubmit={handleDirectChatSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={directInput}
                    onChange={(e) => setDirectInput(e.target.value)}
                    placeholder="সরাসরি এআই চ্যাটবটের সাথে কথা বলুন..."
                    className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 placeholder-slate-400 font-medium"
                  />
                  <button
                    type="submit"
                    disabled={isChatLoading || !directInput.trim()}
                    className="bg-orange-500 hover:bg-orange-600 text-white font-bold p-3 sm:px-4 rounded-xl transition-all cursor-pointer disabled:opacity-50 shrink-0 shadow-md flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span className="hidden sm:inline">পাঠান</span>
                  </button>
                </form>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Tab Content 2: Rewrite variations */}
      {activeTab === 'rewrite' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <h3 className="font-bold text-sm text-slate-800 tracking-tight mb-2 flex items-center gap-2">
              <FileText className="text-orange-500 w-5 h-5" />
              মেসেজ ড্রাফট রি-রাইটার
            </h3>
            <p className="text-slate-500 text-xs mb-4 leading-relaxed font-medium">
              সাধারণ খসড়া বা বাংলিশ উত্তর লিখুন। এআই নিমেষেই আপনার জন্য ৩-৪ টি মনকাড়া প্রফেশনাল ভ্যারিয়েশন জেনারেট করে দেবে যা সহজে কপি করে ক্লায়েন্টকে পাঠানো যাবে।
            </p>

            <form onSubmit={handleRewriteSubmit} className="space-y-3">
              <textarea
                value={draftInput}
                onChange={(e) => setDraftInput(e.target.value)}
                placeholder="যেমন: vai custom pattern ase, apni pic den plz..."
                rows={3}
                required
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-[12px] text-slate-800 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 placeholder-slate-400 font-medium leading-relaxed resize-y"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isRewriteLoading || !draftInput.trim()}
                  className="inline-flex justify-center items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-5 py-2.5 rounded-lg transition-all cursor-pointer disabled:opacity-50 shadow-md"
                >
                  {isRewriteLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      ভ্যারিয়েশন তৈরি হচ্ছে...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      ৩টি বিকল্প রূপ জেনারেট করুন
                    </>
                  )}
                </button>
              </div>
            </form>

            {rewriteError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-600 text-xs mt-4 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{rewriteError}</span>
              </div>
            )}
          </div>

          {/* Render Variations of rewrite draft */}
          {variations.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 px-1 mt-6">
                <Sparkles className="w-4 h-4 text-orange-500" />
                <h4 className="text-xs font-bold text-slate-700 tracking-wider">জেনারেটেড প্রফেশনাল অল্টারনেটিভসমূহ:</h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {variations.map((variant, i) => {
                  const isCopied = copiedVariationIndex === i;
                  return (
                    <div
                      key={i}
                      className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between transition-all shadow-sm relative overflow-hidden"
                    >
                      <div className="pb-3 border-b border-slate-100 mb-3 flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-800">
                          ভ্যারিয়েশন #{i + 1}
                        </span>
                      </div>
                      
                      <p className="text-[12px] sm:text-[13px] text-slate-700 leading-relaxed mb-4 whitespace-pre-wrap font-medium">
                        {variant}
                      </p>

                      <div className="flex justify-end pt-2">
                        <button
                          onClick={() => copyToClipboard(variant, 'rewrite', i)}
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                            isCopied
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5" /> কপি হয়েছে
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" /> কপি করুন
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab Content 3: Reply History */}
      {activeTab === 'history' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <div>
              <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                <History className="text-orange-500 w-5 h-5" />
                পূর্ববর্তী জেনারেটেড রিপ্লাই
              </h3>
              <p className="text-slate-500 text-xs mt-1 font-medium">এখান থেকে আগের তৈরি করা উত্তরগুলো সহজে খুঁজে কপি করতে পারবেন।</p>
            </div>
            
            {replyHistory.length > 0 && (
              <button 
                onClick={clearSavedHistory}
                className="text-[11px] font-bold text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg border border-transparent hover:border-red-100 transition-all flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" /> মুছে ফেলুন
              </button>
            )}
          </div>

          {replyHistory.length === 0 ? (
            <div className="py-10 text-center text-slate-400 font-medium text-[13px] flex flex-col items-center gap-2">
              <MessageCircle className="w-10 h-10 text-slate-200" />
              কোন অতীত রিপ্লাই হিস্ট্রি পাওয়া যায়নি। 
              <br/>এআই চ্যাটবট ব্যবহার করলে এখানে আপনার তৈরি করা রিপ্লাই জমা থাকবে।
            </div>
          ) : (
            <div className="space-y-4">
              {replyHistory.map((item, i) => {
                 const isCopied = copiedMsgIndex === i; // reuse state variable
                 return (
                  <div key={item.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 shadow-sm flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="text-[11px] font-bold text-slate-400 flex items-center justify-between">
                        <span className="flex items-center gap-1">
                          <Bot className="w-3.5 h-3.5 text-slate-300" /> কাস্টমার প্রশ্ন / প্রম্পট:
                        </span>
                        <span>{new Date(item.timestamp).toLocaleString()}</span>
                      </div>
                      <p className="text-[12px] text-slate-600 font-medium italic border-l-2 border-slate-300 pl-2">
                        "{item.query}"
                      </p>
                      <div className="pt-2">
                        <div className="text-[11px] font-bold text-orange-600 flex items-center gap-1 mb-1">
                          <Sparkles className="w-3.5 h-3.5" /> এআই উত্তর:
                        </div>
                        <p className="text-[13px] text-slate-800 font-semibold whitespace-pre-wrap leading-relaxed">
                          {item.response}
                        </p>
                      </div>
                    </div>
                    
                    <div className="sm:border-l sm:border-slate-200 sm:pl-4 flex sm:flex-col items-center justify-center shrink-0">
                      <button
                        onClick={() => copyToClipboard(item.response, 'chat', i)}
                        className={`w-full inline-flex sm:flex-col items-center justify-center gap-1.5 text-[11px] font-bold px-4 py-2 sm:py-3 rounded-lg transition-all cursor-pointer ${
                          isCopied
                            ? 'bg-emerald-500 text-white shadow-md border border-emerald-600'
                            : 'bg-white hover:bg-orange-50 text-orange-600 border border-slate-200 hover:border-orange-200 shadow-sm'
                        }`}
                      >
             {isCopied ? (
                          <>
                            <Check className="w-4 h-4" /> কপি হয়েছে
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" /> কপি করুন
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                 )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
