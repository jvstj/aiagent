import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { Faq, CannedReply, Review } from './types';
import FaqManager from './components/FaqManager';
import CannedReplies from './components/CannedReplies';
import ReviewsManager from './components/ReviewsManager';
import AiAssistant from './components/AiAssistant';
import { Bot, HelpCircle, FileCheck2, Smile, MessageSquareCode, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSellsy } from '@fortawesome/free-brands-svg-icons';

const byPrefixAndName = {
  fab: {
    sellsy: faSellsy
  }
};

export default function App() {
  const [user, setUser] = useState<any>({
    uid: 'public_guest',
    email: 'guest@insaf.ai',
    displayName: 'Public Guest'
  });
  const [authLoading, setAuthLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'ai' | 'faqs' | 'replies' | 'reviews'>('ai');

  // Real-time synced state arrays
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [replies, setReplies] = useState<CannedReply[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  // Real-time Database listeners (Always load for public guest user)
  useEffect(() => {
    if (!user) {
      setFaqs([]);
      setReplies([]);
      setReviews([]);
      return;
    }

    // 1. Listen to FAQs
    const faqQuery = query(collection(db, 'faqs'), orderBy('createdAt', 'desc'));
    const unsubFaqs = onSnapshot(faqQuery, (snapshot) => {
      const data: Faq[] = [];
      snapshot.forEach((docSnap) => {
        data.push({ id: docSnap.id, ...docSnap.data() } as Faq);
      });
      setFaqs(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'faqs');
    });

    // 2. Listen to Canned Replies
    const replyQuery = query(collection(db, 'canned_replies'), orderBy('createdAt', 'desc'));
    const unsubReplies = onSnapshot(replyQuery, (snapshot) => {
      const data: CannedReply[] = [];
      snapshot.forEach((docSnap) => {
        data.push({ id: docSnap.id, ...docSnap.data() } as CannedReply);
      });
      setReplies(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'canned_replies');
    });

    // 3. Listen to Reviews
    const reviewQuery = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'));
    const unsubReviews = onSnapshot(reviewQuery, (snapshot) => {
      const data: Review[] = [];
      snapshot.forEach((docSnap) => {
        data.push({ id: docSnap.id, ...docSnap.data() } as Review);
      });
      setReviews(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'reviews');
    });

    // Cleanups on unmount
    return () => {
      unsubFaqs();
      unsubReplies();
      unsubReviews();
    };
  }, [user]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center font-sans">
        <div className="relative">
          <div className="w-12 h-12 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin" />
          <Bot className="w-5 h-5 text-orange-400 absolute inset-0 m-auto animate-pulse" />
        </div>
        <p className="text-slate-500 text-xs font-semibold mt-4 tracking-wider uppercase">সিঙ্ক করা হচ্ছে...</p>
      </div>
    );
  }

  // Not logged in => Auth layout
  if (!user) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center font-sans">
        <p className="text-slate-500 text-xs">নো ইউজার সেশন উপলব্ধ।</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      
      {/* 1. Header Toolbar */}
      <header id="app-header" className="bg-white border-b border-slate-200 sticky top-0 z-50 px-4 py-2.5 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Logo & title */}
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-orange-50 rounded-lg border border-orange-100 text-orange-600 shadow-sm flex items-center justify-center">
              <FontAwesomeIcon icon={byPrefixAndName.fab['sellsy']} className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-sm sm:text-base text-slate-900 tracking-tight">
                Insaf AI
              </span>
              <span className="hidden sm:inline-block ml-2 text-[9px] bg-orange-100 text-orange-700 font-bold px-1.5 py-0.5 rounded border border-orange-200">
                Sales Assistant Expert
              </span>
            </div>
          </div>

          {/* User badge & status */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="text-[10px] font-bold text-emerald-700">
                পাবলিক ওয়ার্কস্পেস (সংযুক্ত)
              </span>
            </div>
          </div>

        </div>
      </header>

      {/* 2. Main Workspace Layout */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-4 sm:px-6 flex flex-col gap-4">
        
        {/* Navigation Tabbar */}
        <div className="grid grid-cols-2 md:flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
          
          <button
            id="tab-btn-ai"
            onClick={() => setActiveTab('ai')}
            className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
              activeTab === 'ai'
                ? 'bg-orange-50 text-orange-600 border border-orange-200/50 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            এআই অ্যাসিস্ট্যান্ট
          </button>

          <button
            id="tab-btn-faqs"
            onClick={() => setActiveTab('faqs')}
            className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
              activeTab === 'faqs'
                ? 'bg-orange-50 text-orange-600 border border-orange-200/50 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            FAQ ম্যানেজার
          </button>

          <button
            id="tab-btn-replies"
            onClick={() => setActiveTab('replies')}
            className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
              activeTab === 'replies'
                ? 'bg-orange-50 text-orange-600 border border-orange-200/50 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            কুইক রিপ্লাই
          </button>

          <button
            id="tab-btn-reviews"
            onClick={() => setActiveTab('reviews')}
            className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
              activeTab === 'reviews'
                ? 'bg-orange-50 text-orange-600 border border-orange-200/50 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Smile className="w-3.5 h-3.5" />
            রিভিউ
          </button>

        </div>

        {/* 3. Render High Density components */}
        <section id="dashboard-content" className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-sm min-h-[400px]">
          {activeTab === 'ai' && (
            <AiAssistant faqs={faqs} replies={replies} reviews={reviews} />
          )}

          {activeTab === 'faqs' && (
            <FaqManager faqs={faqs} currentUser={user} />
          )}

          {activeTab === 'replies' && (
            <CannedReplies replies={replies} currentUser={user} />
          )}

          {activeTab === 'reviews' && (
            <ReviewsManager reviews={reviews} currentUser={user} />
          )}
        </section>

      </main>

      {/* 4. Footer credits bar */}
      <footer className="mt-auto py-3 border-t border-slate-200 bg-white text-center">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-[10px] text-slate-500 font-medium tracking-wide">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-orange-500" />
            <span>real-time workspace synced to Firestore databases</span>
          </span>
          <span>© 2026 Insaf AI. Developed by Tanveer.</span>
        </div>
      </footer>

    </div>
  );
}
