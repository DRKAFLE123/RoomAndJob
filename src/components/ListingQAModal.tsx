'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Listing, ListingComment } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { 
  HelpCircle, 
  X, 
  Send, 
  CornerDownRight, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  ShieldCheck, 
  User, 
  Store,
  MessageSquare
} from 'lucide-react';

interface ListingQAModalProps {
  listing: Listing;
  isOpen: boolean;
  onClose: () => void;
  comments: ListingComment[];
  onAddComment: (text: string) => void;
  onReplyComment: (commentId: string, replyText: string) => void;
}

export const ListingQAModal: React.FC<ListingQAModalProps> = ({
  listing,
  isOpen,
  onClose,
  comments,
  onAddComment,
  onReplyComment,
}) => {
  const { user, openAuthModal } = useAuth();
  const [questionText, setQuestionText] = useState('');
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [ownerMode, setOwnerMode] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close on Escape key and auto-focus comment input on open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';

      // Automatically place the cursor in the comment input box immediately
      const focusTimer = setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }, 50);

      return () => {
        clearTimeout(focusTimer);
        window.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'unset';
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Determine if viewing as owner/poster
  const isPosterOwner = ownerMode || Boolean(
    user && (
      user.name?.toLowerCase() === listing.posterName.toLowerCase() ||
      user.phone === listing.posterPhone ||
      (user.role === 'AGENCY' && listing.posterType === 'agency')
    )
  );

  const quickRoomQuestions = [
    '💧 24h water supply status?',
    '⚡ Electricity sub-meter cost?',
    '🚗 Bike/Car parking available?',
    '🕒 Night gate lock timing?',
    '💰 Advance deposit requirement?',
    '☀️ Sunlight / Balcony open?'
  ];

  const quickJobQuestions = [
    '🕒 Flexible shift timings for students?',
    '💼 Minimum experience required?',
    '🍛 Meal / Tea allowance included?',
    '💰 Monthly salary payout date?',
    '📍 Exact office / store location?'
  ];

  const quickQuestions = listing.type === 'room' ? quickRoomQuestions : quickJobQuestions;

  const handleSubmitQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;
    if (!user) {
      openAuthModal();
      return;
    }

    onAddComment(questionText.trim());
    setQuestionText('');
    setFeedbackMsg('Your question has been posted! The poster will be notified.');
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const handleSendReply = (commentId: string) => {
    if (!replyText.trim()) return;
    onReplyComment(commentId, replyText.trim());
    setReplyingToId(null);
    setReplyText('');
    setFeedbackMsg('Official reply published.');
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const handleQuickQuestionClick = (q: string) => {
    // Strip leading emoji
    const cleanText = q.replace(/^[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]\s*/u, '');
    setQuestionText(cleanText);
    inputRef.current?.focus();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#DDE3EA] flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* MODAL HEADER */}
        <div className="p-3.5 sm:p-5 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC] gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-2xl bg-[#073B70] text-white flex items-center justify-center shadow-xs shrink-0">
              <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm sm:text-lg font-black text-[#263445] truncate">
                  Questions &amp; Answers
                </h2>
                <span className="text-[10px] sm:text-xs font-bold px-1.5 sm:px-2 py-0.2 rounded-full bg-[#073B70]/10 text-[#073B70] shrink-0">
                  {comments.length}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-gray-500 line-clamp-1">
                {listing.title} • {listing.area}, {listing.city}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Owner test toggle */}
            <button
              type="button"
              onClick={() => setOwnerMode(!ownerMode)}
              className={`text-[10px] sm:text-[11px] px-2 sm:px-2.5 py-1 rounded-xl font-bold transition border cursor-pointer whitespace-nowrap ${
                isPosterOwner
                  ? 'bg-amber-100 border-amber-300 text-amber-900'
                  : 'bg-white border-[#DDE3EA] text-gray-500 hover:text-[#073B70]'
              }`}
              title="Toggle owner mode to reply to questions"
            >
              {isPosterOwner 
                ? (listing.posterType === 'agency' ? 'Agency [A]' : 'Poster [P]') 
                : 'Owner Test'}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full hover:bg-gray-200 text-gray-400 hover:text-gray-700 flex items-center justify-center transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* TRUST BANNER */}
        <div className="px-4 sm:px-5 py-2.5 bg-blue-50/70 border-b border-blue-100 text-[11px] text-[#073B70] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#1E9E5A] shrink-0" />
            <span>Public Q&amp;A helps all seekers. Only the verified poster ({listing.posterName}) can answer.</span>
          </div>
        </div>

        {/* FEEDBACK TOAST */}
        {feedbackMsg && (
          <div className="mx-4 mt-3 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#1E9E5A] flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedbackMsg}</span>
          </div>
        )}

        {/* SCROLLABLE Q&A BODY */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          
          {/* Quick Questions Chips */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
              Quick Questions:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {quickQuestions.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleQuickQuestionClick(q)}
                  className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-[#073B70] hover:border-blue-200 border border-slate-200 text-slate-700 text-xs font-medium transition cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3">
            <span className="text-xs font-bold text-[#263445] block mb-3">
              All Questions ({comments.length})
            </span>

            {comments.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <MessageSquare className="w-8 h-8 text-gray-300 mx-auto" />
                <p className="text-xs font-semibold text-gray-500">
                  No public questions yet for this listing.
                </p>
                <p className="text-[11px] text-gray-400">
                  Be the first to ask about water, parking, deposit, or requirements!
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {comments.map((item) => (
                  <div 
                    key={item.id} 
                    className="p-3.5 sm:p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3 hover:border-[#CBD5E1] transition shadow-2xs"
                  >
                    {/* QUESTION SECTION */}
                    <div className="flex items-start gap-2.5">
                      <span className="w-6 h-6 rounded-lg bg-[#073B70] text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                        Q
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="text-xs font-bold text-[#263445] flex items-center gap-1.5">
                            {item.author}
                            <span className="text-[10px] font-normal text-gray-400">
                              • Seeker
                            </span>
                          </span>
                          <span className="text-[10px] text-gray-400 flex items-center gap-0.5">
                            <Clock className="w-3 h-3" />
                            {item.createdAt}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-[#1E293B] leading-relaxed">
                          {item.text}
                        </p>
                      </div>
                    </div>

                    {/* ANSWER SECTION */}
                    {item.reply ? (
                      <div className="ml-4 sm:ml-6 pl-3 sm:pl-4 border-l-2 border-[#1E9E5A]/40 bg-emerald-50/40 rounded-r-xl p-2.5 sm:p-3 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="w-5 h-5 rounded-md bg-[#1E9E5A] text-white font-black text-[10px] flex items-center justify-center shrink-0">
                              A
                            </span>
                            <span className="text-xs font-black text-[#073B70]">
                              {item.reply.repliedBy}
                            </span>
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-[#1E9E5A] text-white">
                              {item.reply.posterType === 'agency' ? 'Agency Verified' : 'Owner Verified'}
                            </span>
                          </div>
                          <span className="text-[10px] text-gray-400">
                            {item.reply.createdAt}
                          </span>
                        </div>
                        <p className="text-xs text-[#263445] leading-relaxed font-medium pl-6">
                          {item.reply.text}
                        </p>
                      </div>
                    ) : (
                      /* UNANSWERED STATE */
                      <div className="ml-4 sm:ml-6 pl-3 sm:pl-4 border-l-2 border-amber-300 py-1">
                        {isPosterOwner ? (
                          replyingToId === item.id ? (
                            <div className="p-2.5 bg-blue-50/90 rounded-xl border border-blue-200 space-y-2 mt-1">
                              <span className="text-[11px] font-bold text-[#073B70] block">
                                Replying as {listing.posterName} ({listing.posterType === 'agency' ? 'Agency' : 'Owner'}):
                              </span>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={replyText}
                                  onChange={(e) => setReplyText(e.target.value)}
                                  placeholder="Type official answer for seekers..."
                                  className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-[#DDE3EA] focus:border-[#073B70] text-xs outline-none"
                                  autoFocus
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSendReply(item.id)}
                                  className="px-3.5 py-1.5 rounded-lg bg-[#073B70] hover:bg-[#052A50] text-white font-bold text-xs transition cursor-pointer"
                                >
                                  Answer
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReplyingToId(null);
                                    setReplyText('');
                                  }}
                                  className="px-2 py-1.5 rounded-lg border border-gray-300 text-gray-600 text-xs cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setReplyingToId(item.id);
                                setReplyText('');
                              }}
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#073B70] hover:underline cursor-pointer"
                            >
                              <CornerDownRight className="w-3.5 h-3.5" />
                              <span>Answer this question as {listing.posterName}</span>
                            </button>
                          )
                        ) : (
                          <span className="text-[11px] text-gray-400 italic flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Awaiting official response from {listing.posterName}
                          </span>
                        )}
                      </div>
                    )}

                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* MODAL FOOTER: ASK QUESTION INPUT */}
        <div className="p-3 sm:p-4 border-t border-[#E2E8F0] bg-white">
          <form onSubmit={handleSubmitQuestion} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#073B70]/10 text-[#073B70] font-black text-xs flex items-center justify-center shrink-0">
              {user?.name ? user.name.charAt(0) : 'U'}
            </div>
            <input
              ref={inputRef}
              autoFocus
              type="text"
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Ask a question about water, rent, deposit, or timings..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#F1F5F9] border border-[#CBD5E1] focus:border-[#073B70] focus:bg-white text-xs sm:text-sm text-[#263445] outline-none font-medium transition"
            />
            <button
              type="submit"
              disabled={!questionText.trim()}
              className="px-4 py-2.5 rounded-xl bg-[#073B70] hover:bg-[#052A50] disabled:bg-gray-300 text-white font-bold text-xs transition flex items-center gap-1.5 shrink-0 cursor-pointer disabled:cursor-not-allowed shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ask</span>
            </button>
          </form>
          <span className="text-[10px] text-gray-400 block mt-1.5 text-center">
            Questions are public to help other seekers make informed decisions.
          </span>
        </div>

      </div>
    </div>
  );
};
