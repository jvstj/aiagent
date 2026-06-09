import React from 'react';
import { User, ShieldCheck, Sparkles, MessageSquareCode, Users, Layers } from 'lucide-react';
import { loginWithGoogle } from '../firebase';

interface AuthLayoutProps {
  onLoginSuccess: () => void;
  loading: boolean;
}

export default function AuthLayout({ onLoginSuccess, loading }: AuthLayoutProps) {
  const handleLogin = async () => {
    try {
      await loginWithGoogle();
      onLoginSuccess();
    } catch (e) {
      console.error("Login failed:", e);
    }
  };

  return (
    <div id="auth-screen" className="min-h-screen bg-[#070b13] flex flex-col items-center justify-center px-4 relative overflow-hidden font-sans">
      {/* Decorative gradient glowing spots */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-900/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-900/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full relative z-10 bg-[#0f172a]/70 border border-slate-800/80 backdrop-blur-xl rounded-2xl p-8 text-center shadow-2xl">
        <div className="flex justify-center mb-6">
          <div className="p-3 bg-indigo-500/10 rounded-2xl border border-indigo-500/20 text-indigo-400">
            <MessageSquareCode className="w-10 h-10" />
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-slate-100 to-purple-200 tracking-tight mb-2">
          AI Sales Copilot
        </h1>
        <p className="text-slate-400 text-sm mb-8 leading-relaxed">
          আপনার ফেসবুক এবং হোয়াটসঅ্যাপ সেলিং সহজ করতে আলটিমেট এআই হাব। FAQ, ক্যানড রিপ্লাই এবং রিভিউ সিঙ্ক করুন সহজে।
        </p>

        <div className="space-y-4 mb-8 text-left">
          <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-900/30 border border-slate-800/50">
            <Layers className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" />
            <div>
              <h4 className="text-xs font-semibold text-slate-200">সেন্ট্রাল ডাটাবেস হাব</h4>
              <p className="text-[11px] text-slate-400 leading-normal">সব FAQ, দ্রুত উত্তর (replies) এবং কাস্টমার রিভিউ এক জায়গায় সেভ থাকবে।</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-900/30 border border-slate-800/50">
            <Sparkles className="w-5 h-5 text-purple-400 mt-0.5 shrink-0" />
            <div>
              <h4 className="text-xs font-semibold text-slate-200">এআই থিংকিং অ্যাসিস্ট্যান্ট</h4>
              <p className="text-[11px] text-slate-400 leading-normal">রিয়েল-টাইম কাস্টমার মেসেজ রিপ্লাই এবং লেখার সাথে সাথে ৩-৪ টি মনকাড়া ভ্যারিয়েশন জেনারেট।</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-900/30 border border-slate-800/50">
            <Users className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
            <div>
              <h4 className="text-xs font-semibold text-slate-200">টিম কলাবোরেশন</h4>
              <p className="text-[11px] text-slate-400 leading-normal">যেকোনো টিম মেম্বার গুগল দিয়ে লগইন করে একই বাটন, রিপ্লাই ও ডাটা অ্যাক্সেস করতে পারবে।</p>
            </div>
          </div>
        </div>

        <button
          id="btn-google-login"
          onClick={handleLogin}
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 active:scale-[0.98] transition-all text-white text-sm font-semibold py-3 px-4 rounded-xl shadow-lg border border-indigo-400/20 disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Login with Google
            </>
          )}
        </button>

        <div className="mt-6 flex items-center justify-center gap-1 text-[11px] text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Secured with Firebase Authentication</span>
        </div>
      </div>
    </div>
  );
}
