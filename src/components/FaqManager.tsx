import React, { useState } from 'react';
import { collection, doc, deleteDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Faq } from '../types';
import { FileQuestion, AlertCircle, Plus, Search, Trash2, Edit, Save, X, Sparkles, User, Calendar } from 'lucide-react';

interface FaqManagerProps {
  faqs: Faq[];
  currentUser: any;
}

export default function FaqManager({ faqs, currentUser }: FaqManagerProps) {
  const [search, setSearch] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQuestion, setEditQuestion] = useState('');
  const [editAnswer, setEditAnswer] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!question.trim() || !answer.trim()) return;

    const faqId = 'faq_' + Date.now();
    const path = 'faqs';
    try {
      await setDoc(doc(db, path, faqId), {
        question: question.trim(),
        answer: answer.trim(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        authorId: currentUser.uid,
        authorEmail: currentUser.email || 'unknown@domain.com',
      });
      // Reset inputs
      setQuestion('');
      setAnswer('');
      setIsAdding(false);
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const handleUpdate = async (faqId: string) => {
    setError(null);
    if (!editQuestion.trim() || !editAnswer.trim()) return;

    const path = `faqs`;
    try {
      await updateDoc(doc(db, path, faqId), {
        question: editQuestion.trim(),
        answer: editAnswer.trim(),
        updatedAt: serverTimestamp(),
      });
      setEditingId(null);
    } catch (err: any) {
      setError("You are only allowed to edit your own FAQs.");
      handleFirestoreError(err, OperationType.UPDATE, `${path}/${faqId}`);
    }
  };

  const handleDelete = async (faqId: string) => {
    if (!confirm('Are you sure you want to delete this FAQ?')) return;
    setError(null);
    const path = `faqs`;
    try {
      await deleteDoc(doc(db, path, faqId));
    } catch (err: any) {
      setError("Delete failed: You can only delete your own created FAQs.");
      handleFirestoreError(err, OperationType.DELETE, `${path}/${faqId}`);
    }
  };

  const startEditing = (faq: Faq) => {
    setEditingId(faq.id);
    setEditQuestion(faq.question);
    setEditAnswer(faq.answer);
  };

  const filteredFaqs = faqs.filter(
    (faq) =>
      faq.question.toLowerCase().includes(search.toLowerCase()) ||
      faq.answer.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div id="faq-section" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold flex items-center gap-2 text-slate-800 uppercase tracking-wide">
            <FileQuestion className="w-5 h-5 text-orange-500" />
            ফ্রিকোয়েন্টলি আস্কড কোয়েশ্চেনস (FAQ)
          </h2>
          <p className="text-slate-500 text-[11px] mt-1 font-medium">
            কাস্টমারের সচরাচর জিজ্ঞাসিত প্রশ্ন এবং উত্তরগুলি গুছিয়ে রাখুন এখানে।
          </p>
        </div>
        {!isAdding && (
          <button
            id="btn-add-faq-toggle"
            onClick={() => setIsAdding(true)}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 bg-orange-50 hover:bg-orange-100 text-orange-600 text-xs font-bold px-3.5 py-2 rounded-lg border border-orange-200 cursor-pointer transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            নতুন FAQ যোগ করুন
          </button>
        )}
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-600 text-[11px] font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Add FAQ form */}
      {isAdding && (
        <form onSubmit={handleCreate} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-4 transition-all animate-fade-in relative">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">নতুন FAQ ফর্ম</h3>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-tight">কাস্টমারের প্রশ্ন (Question)</label>
            <input
              type="text"
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g., ডেলিভারি চার্জ কত?"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 placeholder-slate-400 font-medium"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-tight">উত্তর (Answer)</label>
            <textarea
              required
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="e.g., ঢাকা সিটিতে ৬০ টাকা, ঢাকার বাইরে ১২০ টাকা। সাধারণত ২/৩ দিনে ডেলিভারি করা হয়।"
              rows={3}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 placeholder-slate-400 font-medium resize-y"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="bg-white hover:bg-slate-50 text-slate-600 text-xs font-bold px-4 py-2 rounded-lg border border-slate-200 transition-colors cursor-pointer shadow-sm"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer shadow-sm disabled:opacity-50 flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              সেভ করুন
            </button>
          </div>
        </form>
      )}

      {/* Search and List */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="প্রশ্ন অথবা উত্তর দিয়ে খুঁজুন..."
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 placeholder-slate-400 font-medium shadow-sm transition-all"
          />
        </div>

        {filteredFaqs.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs font-medium bg-slate-50 rounded-xl border border-dashed border-slate-200">
            {search ? 'কোন মিল পাওয়া যায়নি।' : 'কোন FAQ সেভ করা নেই। নতুন একটি যোগ করতে উপরের "নতুন FAQ যোগ করুন" বাটনে ক্লিক করুন।'}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredFaqs.map((faq) => {
              const isOwner = faq.authorId === currentUser.uid;
              const isEditing = editingId === faq.id;

              return (
                <div key={faq.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                  {isEditing ? (
                    <div className="space-y-3 bg-orange-50/50 p-4 rounded-xl border border-orange-100 shadow-inner">
                      <div>
                        <input
                          type="text"
                          value={editQuestion}
                          onChange={(e) => setEditQuestion(e.target.value)}
                          className="w-full bg-white border border-orange-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-orange-500"
                        />
                      </div>
                      <div>
                        <textarea
                          value={editAnswer}
                          onChange={(e) => setEditAnswer(e.target.value)}
                          rows={3}
                          className="w-full bg-white border border-orange-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-orange-500 resize-y"
                        />
                      </div>
                      <div className="flex justify-end gap-2 text-xs font-bold">
                        <button
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 bg-white text-slate-600 hover:bg-slate-50 rounded-lg border border-slate-200 cursor-pointer"
                        >
                          বাতিল
                        </button>
                        <button
                          onClick={() => handleUpdate(faq.id)}
                          className="px-3 py-1.5 bg-orange-500 text-white hover:bg-orange-600 border border-orange-600 rounded-lg cursor-pointer shadow-sm"
                        >
                          আপডেট
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="group">
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="font-bold text-[13px] text-slate-800 flex items-start gap-1.5 leading-relaxed">
                          <span className="text-orange-500 shrink-0">Q:</span>
                          <span>{faq.question}</span>
                        </h4>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                          <button
                            onClick={() => startEditing(faq)}
                            className="p-1.5 hover:bg-blue-50 text-slate-400 hover:text-blue-600 rounded transition-colors cursor-pointer"
                            title="সম্পাদনা করুন"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(faq.id)}
                            className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 pl-5 mt-1.5 leading-relaxed font-medium">
                        <span className="text-emerald-500 font-bold mr-1.5">A:</span>
                        {faq.answer}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pl-5 mt-3 text-[10px] text-slate-400 font-semibold">
                        <span className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md border border-slate-200">
                          <User className="w-3 h-3 text-slate-500" />
                          <span>সংরক্ষণকারী: {faq.authorEmail.split('@')[0]}</span>
                          {isOwner && <span className="text-[9px] text-orange-500 border border-orange-200 px-1 rounded bg-orange-50">You</span>}
                        </span>
                        {faq.createdAt && (
                          <span className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md border border-slate-200">
                            <Calendar className="w-3 h-3 text-slate-500" />
                            <span>
                              {faq.createdAt.toDate ? faq.createdAt.toDate().toLocaleDateString() : 'রিয়েল-টাইম'}
                            </span>
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
