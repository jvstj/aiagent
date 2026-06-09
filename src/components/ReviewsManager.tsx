import React, { useState } from 'react';
import { collection, doc, deleteDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Review } from '../types';
import { MessageSquareReply, AlertCircle, Plus, Search, Trash2, Edit, X, Star, MessageSquareCode, User, Calendar, Smile } from 'lucide-react';

interface ReviewsManagerProps {
  reviews: Review[];
  currentUser: any;
}

export default function ReviewsManager({ reviews, currentUser }: ReviewsManagerProps) {
  const [search, setSearch] = useState('');
  const [platform, setPlatform] = useState<'Facebook' | 'WhatsApp' | 'Other'>('Facebook');
  const [customerName, setCustomerName] = useState('');
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPlatform, setEditPlatform] = useState<'Facebook' | 'WhatsApp' | 'Other'>('Facebook');
  const [editCustomerName, setEditCustomerName] = useState('');
  const [editComment, setEditComment] = useState('');
  const [editRating, setEditRating] = useState<number>(5);
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!customerName.trim() || !comment.trim()) return;

    const reviewId = 'review_' + Date.now();
    const path = 'reviews';
    try {
      await setDoc(doc(db, path, reviewId), {
        platform,
        customerName: customerName.trim(),
        comment: comment.trim(),
        rating: Number(rating),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        authorId: currentUser.uid,
        authorEmail: currentUser.email || 'unknown@domain.com',
      });
      setCustomerName('');
      setComment('');
      setRating(5);
      setIsAdding(false);
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const handleUpdate = async (reviewId: string) => {
    setError(null);
    if (!editCustomerName.trim() || !editComment.trim()) return;

    const path = `reviews`;
    try {
      await updateDoc(doc(db, path, reviewId), {
        platform: editPlatform,
        customerName: editCustomerName.trim(),
        comment: editComment.trim(),
        rating: Number(editRating),
        updatedAt: serverTimestamp(),
      });
      setEditingId(null);
    } catch (err: any) {
      setError("You are only allowed to edit your own saved comments.");
      handleFirestoreError(err, OperationType.UPDATE, `${path}/${reviewId}`);
    }
  };

  const handleDelete = async (reviewId: string) => {
    if (!confirm('Are you sure you want to delete this customer comment?')) return;
    setError(null);
    const path = `reviews`;
    try {
      await deleteDoc(doc(db, path, reviewId));
    } catch (err: any) {
      setError("Delete failed: You can only delete comments you saved.");
      handleFirestoreError(err, OperationType.DELETE, `${path}/${reviewId}`);
    }
  };

  const startEditing = (review: Review) => {
    setEditingId(review.id);
    setEditPlatform(review.platform);
    setEditCustomerName(review.customerName);
    setEditComment(review.comment);
    setEditRating(review.rating);
  };

  const filteredReviews = reviews.filter(
    (review) =>
      review.customerName.toLowerCase().includes(search.toLowerCase()) ||
      review.comment.toLowerCase().includes(search.toLowerCase()) ||
      review.platform.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div id="reviews-section" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold flex items-center gap-1.5 text-slate-800 uppercase tracking-wide">
            <Smile className="w-5 h-5 text-orange-500" />
            ভালো কমেন্ট ও কাস্টমার রিভিউ (Testimonials)
          </h2>
          <p className="text-slate-500 text-[11px] mt-1 font-medium">
            ফেসবুক এবং হোয়াটসঅ্যাপের সফল বেচাকেনা বা ভালো ভালো রিভিউ সেভ করে রাখুন যা টিমমেটরা দেখতে পাবে।
          </p>
        </div>
        {!isAdding && (
          <button
            id="btn-add-review-toggle"
            onClick={() => setIsAdding(true)}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 bg-orange-50 hover:bg-orange-100 text-orange-600 text-[11px] font-bold px-3.5 py-2 rounded-lg border border-orange-200 cursor-pointer transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            নতুন কমেন্ট/রিভিউ যুক্ত করুন
          </button>
        )}
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-600 text-[11px] font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Add Reviews form */}
      {isAdding && (
        <form onSubmit={handleCreate} className="bg-white border border-slate-200 rounded-xl p-4 space-y-4 shadow-sm transition-all animate-fade-in relative">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <h3 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">রিসেন্ট কমেন্ট/রিভিউ সংরক্ষণ ফর্ম</h3>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-tight">প্ল্যাটফর্ম (Platform)</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
              >
                <option value="Facebook">Facebook</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-tight">কাস্টমারের নাম (Customer Name)</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g., Tanveer Rahman"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 placeholder-slate-400 font-medium"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-tight">রেটিং (Rating)</label>
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 w-max">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  type="button"
                  key={num}
                  onClick={() => setRating(num)}
                  className="p-1 hover:scale-110 transition-transform cursor-pointer"
                >
                  <Star className={`w-5 h-5 ${num <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-tight">কাস্টমার মতামত (Review Comment)</label>
            <textarea
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="e.g., ভাই প্রোডাক্ট কোয়ালিটি অনেক জোস এবং ডেলিভারিও খুব ফাস্ট পেয়েছি! ধন্যবাদ এআই সেলস শপকে!"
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
              className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-4 py-2 rounded-lg shadow-sm transition-colors cursor-pointer"
            >
              রিভিউ সেভ করুন
            </button>
          </div>
        </form>
      )}

      {/* Reviews list */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="কাস্টমার নাম বা মতামত দিয়ে খুঁজুন..."
            className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 placeholder-slate-400 shadow-sm transition-all"
          />
        </div>

        {filteredReviews.length === 0 ? (
          <div className="text-center py-10 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs font-medium">
            {search ? 'কোন রিভিউ পাওয়া যায়নি।' : 'কোন ভালো কাস্টমার রিভিউ পাওয়া যায়নি।'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredReviews.map((review) => {
              const isOwner = review.authorId === currentUser.uid;
              const isEditing = editingId === review.id;

              return (
                <div
                  key={review.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between hover:border-orange-300 hover:shadow-md transition-all shadow-sm group relative"
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <select
                          value={editPlatform}
                          onChange={(e) => setEditPlatform(e.target.value as any)}
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-orange-500"
                        >
                          <option value="Facebook">Facebook</option>
                          <option value="WhatsApp">WhatsApp</option>
                          <option value="Other">Other</option>
                        </select>
                        <input
                          type="text"
                          value={editCustomerName}
                          onChange={(e) => setEditCustomerName(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-orange-500"
                        />
                      </div>
                      <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-2 w-max">
                        {[1, 2, 3, 4, 5].map((num) => (
                          <button
                            type="button"
                            key={num}
                            onClick={() => setEditRating(num)}
                            className="p-1 cursor-pointer"
                          >
                            <Star className={`w-4 h-4 ${num <= editRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                          </button>
                        ))}
                      </div>
                      <textarea
                        value={editComment}
                        onChange={(e) => setEditComment(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-orange-500 resize-y"
                        rows={3}
                      />
                      <div className="flex justify-end gap-2 text-xs font-bold">
                        <button
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 bg-white text-slate-600 hover:bg-slate-50 border border-slate-200 rounded-lg cursor-pointer"
                        >
                          বাতিল
                        </button>
                        <button
                          onClick={() => handleUpdate(review.id)}
                          className="px-3 py-1.5 bg-orange-500 text-white hover:bg-orange-600 shadow-sm border border-orange-600 rounded-lg cursor-pointer"
                        >
                          আপডেট
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                              review.platform === 'Facebook'
                                ? 'bg-blue-50 text-blue-600 border border-blue-200'
                                : review.platform === 'WhatsApp'
                                ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }`}>
                              {review.platform}
                            </span>
                            <span className="font-bold text-sm text-slate-800 line-clamp-1">{review.customerName}</span>
                          </div>

                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                            <button
                              onClick={() => startEditing(review)}
                              className="p-1.5 hover:bg-orange-50 text-slate-400 hover:text-orange-600 rounded transition-colors cursor-pointer"
                              title="সম্পাদনা করুন"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(review.id)}
                              className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer"
                              title="মুছে ফেলুন"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Stars display */}
                        <div className="flex items-center gap-1 pb-2">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                            />
                          ))}
                        </div>

                        <p className="text-xs text-slate-600 italic pl-3 leading-relaxed border-l-2 border-orange-300 font-medium bg-slate-50 py-2 rounded-r-lg">
                          "{review.comment}"
                        </p>
                      </div>

                      {/* Card meta details footer */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10px] text-slate-400 font-semibold mt-3">
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3 text-slate-400" />
                          <span>সংরক্ষণকারী: {review.authorEmail.split('@')[0]}</span>
                          {isOwner && <span className="font-bold text-orange-500 bg-orange-50 px-1 rounded border border-orange-100">You</span>}
                        </span>
                        {review.createdAt && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            <span>
                              {review.createdAt.toDate ? review.createdAt.toDate().toLocaleDateString() : 'রিয়ে-টাইম'}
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
