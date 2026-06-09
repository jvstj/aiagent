import React, { useState } from 'react';
import { collection, doc, deleteDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { CannedReply } from '../types';
import { ClipboardList, AlertCircle, Plus, Search, Trash2, Edit, X, Copy, Check, User, Calendar } from 'lucide-react';

interface CannedRepliesProps {
  replies: CannedReply[];
  currentUser: any;
}

export default function CannedReplies({ replies, currentUser }: CannedRepliesProps) {
  const [search, setSearch] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !content.trim()) return;

    const replyId = 'reply_' + Date.now();
    const path = 'canned_replies';
    try {
      await setDoc(doc(db, path, replyId), {
        title: title.trim(),
        content: content.trim(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        authorId: currentUser.uid,
        authorEmail: currentUser.email || 'unknown@domain.com',
      });
      setTitle('');
      setContent('');
      setIsAdding(false);
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const handleUpdate = async (replyId: string) => {
    setError(null);
    if (!editTitle.trim() || !editContent.trim()) return;

    const path = `canned_replies`;
    try {
      await updateDoc(doc(db, path, replyId), {
        title: editTitle.trim(),
        content: editContent.trim(),
        updatedAt: serverTimestamp(),
      });
      setEditingId(null);
    } catch (err: any) {
      setError("You are only allowed to edit your own replies.");
      handleFirestoreError(err, OperationType.UPDATE, `${path}/${replyId}`);
    }
  };

  const handleDelete = async (replyId: string) => {
    if (!confirm('Are you sure you want to delete this canned reply?')) return;
    setError(null);
    const path = `canned_replies`;
    try {
      await deleteDoc(doc(db, path, replyId));
    } catch (err: any) {
      setError("Delete failed: You can only delete your own canned replies.");
      handleFirestoreError(err, OperationType.DELETE, `${path}/${replyId}`);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const startEditing = (reply: CannedReply) => {
    setEditingId(reply.id);
    setEditTitle(reply.title);
    setEditContent(reply.content);
  };

  const filteredReplies = replies.filter(
    (reply) =>
      reply.title.toLowerCase().includes(search.toLowerCase()) ||
      reply.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div id="canned-replies-section" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold flex items-center gap-1.5 text-slate-800 uppercase tracking-wide">
            <ClipboardList className="w-5 h-5 text-orange-500" />
            কুইক ক্যানড রিপ্লাই (Quick Replies)
          </h2>
          <p className="text-slate-500 text-[11px] mt-0.5 font-medium">
            ফেসবুক এবং হোয়াটসঅ্যাপে দ্রুত পাঠানোর জন্য উত্তর বা মেসেজ টেমপ্লেট সেভ করে রাখুন।
          </p>
        </div>
        {!isAdding && (
          <button
            id="btn-add-reply-toggle"
            onClick={() => setIsAdding(true)}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 bg-orange-50 hover:bg-orange-100 text-orange-600 text-[11px] font-bold px-3.5 py-2 rounded-lg border border-orange-200 cursor-pointer transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            নতুন কুইক রিপ্লাই যোগ করুন
          </button>
        )}
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-600 text-[11px] font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Add form */}
      {isAdding && (
        <form onSubmit={handleCreate} className="bg-white border border-slate-200 rounded-xl p-4 space-y-4 shadow-sm transition-all animate-fade-in relative">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <h3 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">নতুন কুইক রিপ্লাই ফর্ম</h3>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-tight">রিপ্লাইয়ের নাম/শিরোনাম (Title)</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., ওয়েলকাম মেসেজ (প্রথম কুশল বিনিময়)"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 placeholder-slate-400"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-tight">মেসেজের মূল অংশ (Content)</label>
            <textarea
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="e.g., আসসালামু আলাইকুম স্যার। আমাদের পেজে মেসেজ করার জন্য ধন্যবাদ।"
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
              className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer shadow-sm"
            >
              যোগ করুন
            </button>
          </div>
        </form>
      )}

      {/* Grid view of cards with Search */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="রিপ্লাইয়ের নাম বা টেক্সট দিয়ে খুঁজুন..."
            className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 placeholder-slate-400 shadow-sm transition-all"
          />
        </div>

        {filteredReplies.length === 0 ? (
          <div className="text-center py-10 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs font-medium">
            {search ? 'কোন কুইক রিপ্লাই মিল পাওয়া যায়নি।' : 'কোন কুইক রিপ্লাই অ্যাড করা নেই। ডানদিকের "নতুন কুইক রিপ্লাই যোগ করুন" বাটনে ক্লিক করে প্রথম রেসপন্স সেভ করুন।'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredReplies.map((reply) => {
              const isOwner = reply.authorId === currentUser.uid;
              const isEditing = editingId === reply.id;
              const isCopied = copiedId === reply.id;

              return (
                <div
                  key={reply.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between hover:border-orange-300 hover:shadow-md transition-all shadow-sm group relative overflow-hidden"
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <div>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-orange-500"
                        />
                      </div>
                      <div>
                        <textarea
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          rows={3}
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-orange-500 resize-y"
                        />
                      </div>
                      <div className="flex justify-end gap-2 text-xs font-bold">
                        <button
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 bg-white text-slate-600 hover:bg-slate-50 border border-slate-200 rounded-lg cursor-pointer"
                        >
                          বাতিল
                        </button>
                        <button
                          onClick={() => handleUpdate(reply.id)}
                          className="px-3 py-1.5 bg-orange-500 text-white hover:bg-orange-600 rounded-lg cursor-pointer shadow-sm"
                        >
                          আপডেট
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-3 mb-2">
                          <h3 className="font-bold text-sm text-slate-800 line-clamp-1">
                            {reply.title}
                          </h3>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                            <button
                              onClick={() => startEditing(reply)}
                              className="p-1.5 hover:bg-orange-50 text-slate-400 hover:text-orange-600 rounded transition-colors cursor-pointer"
                              title="সম্পাদনা করুন"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(reply.id)}
                              className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer"
                              title="মুছে ফেলুন"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 relative group/content">
                          <p className="text-xs text-slate-600 line-clamp-3 min-h-[3rem] whitespace-pre-wrap leading-relaxed font-medium">
                            {reply.content}
                          </p>
                          <button
                            onClick={() => copyToClipboard(reply.content, reply.id)}
                            className={`absolute bottom-2 right-2 p-1.5 rounded transition-all shadow-sm cursor-pointer ${
                              isCopied
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-white hover:bg-orange-100 text-slate-400 hover:text-orange-600 border border-slate-200 shadow-sm opacity-0 group-hover/content:opacity-100'
                            }`}
                            title="কপি করুন"
                          >
                            {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      {/* Card meta details footer */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10px] text-slate-400 font-semibold">
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          <span>{reply.authorEmail.split('@')[0]}</span>
                          {isOwner && <span className="font-bold text-orange-500 bg-orange-50 px-1 rounded">You</span>}
                        </span>
                        {reply.updatedAt && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span>
                              {reply.updatedAt.toDate ? reply.updatedAt.toDate().toLocaleDateString() : 'রিয়েল-টাইম'}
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
