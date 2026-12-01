'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Listing, ListingComment } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  MapPin, 
  ShieldCheck, 
  Star, 
  HelpCircle, 
  AlertTriangle, 
  Search, 
  Sparkles, 
  MessageSquare,
  Bookmark,
  Check,
  Sofa,
  Home
} from 'lucide-react';
import { ListingQAModal } from '@/components/ListingQAModal';
import { formatCompactTime } from '@/components/ListingCard';
import { getListingDetailUrl } from '@/utils/seoUrl';

interface ThoughtCardProps {
  thought: Listing;
  fullBleedMobile?: boolean;
}

export const ThoughtCard: React.FC<ThoughtCardProps> = ({ thought, fullBleedMobile = false }) => {
  const { user, openAuthModal } = useAuth();

  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(thought.likesCount ?? 0);
  const [isSaved, setIsSaved] = useState(false);
  const [isQAModalOpen, setIsQAModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [imgRatio, setImgRatio] = useState<number | null>(null);

  const [comments, setComments] = useState<ListingComment[]>(
    thought.comments && thought.comments.length > 0 ? thought.comments : []
  );

  const handleLike = () => {
    if (liked) {
      setLikesCount((prev) => prev - 1);
      setLiked(false);
    } else {
      setLikesCount((prev) => prev + 1);
      setLiked(true);
    }
  };

  const handleBookmark = () => {
    if (!user) {
      openAuthModal();
      return;
    }
    const nextSaved = !isSaved;
    setIsSaved(nextSaved);
    setToastMsg(nextSaved ? 'Thought saved to bookmarks!' : 'Removed from bookmarks');
    setTimeout(() => setToastMsg(null), 2500);
  };

  const handleShare = () => {
    const url = typeof window !== 'undefined' ? `${window.location.origin}${getListingDetailUrl(thought)}` : '';
    if (navigator.share) {
      navigator.share({
        title: thought.title,
        text: `Community Thought on RoomAndJob: "${thought.title}"`,
        url,
      }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      setToastMsg('Link copied to clipboard!');
      setTimeout(() => setToastMsg(null), 2500);
    }
  };

  const handleAddComment = (text: string) => {
    const newComment: ListingComment = {
      id: `c_${Date.now()}`,
      author: user?.name || user?.phone || 'Community Member',
      text: text.trim(),
      createdAt: 'Just now',
    };
    setComments((prev) => [...prev, newComment]);
  };

  const handleReplyComment = (commentId: string, replyText: string) => {
    setComments((prev) =>
      prev.map((c) => {
        if (c.id === commentId) {
          return {
            ...c,
            reply: {
              text: replyText.trim(),
              createdAt: 'Just now',
              repliedBy: thought.posterName,
              posterType: thought.posterType || 'person',
            },
          };
        }
        return c;
      })
    );
  };

  // Category Theme Badges
  const getCategoryTheme = (category: string) => {
    switch (category) {
      case 'Seeker Looking':
        return {
          bg: 'bg-blue-50 text-[#073B70] border-blue-200',
          icon: <Search className="w-3.5 h-3.5 text-[#073B70]" />,
        };
      case 'Area Question':
        return {
          bg: 'bg-amber-50 text-amber-900 border-amber-300',
          icon: <HelpCircle className="w-3.5 h-3.5 text-amber-600" />,
        };
      case 'Scam Alert':
        return {
          bg: 'bg-red-50 text-red-700 border-red-300',
          icon: <AlertTriangle className="w-3.5 h-3.5 text-red-600" />,
        };
      case 'Rental Advice':
        return {
          bg: 'bg-emerald-50 text-[#1E9E5A] border-emerald-300',
          icon: <ShieldCheck className="w-3.5 h-3.5 text-[#1E9E5A]" />,
        };
      case 'Selling Furniture':
        return {
          bg: 'bg-orange-50 text-[#B45309] border-orange-200',
          icon: <Sofa className="w-3.5 h-3.5 text-[#D96A00]" />,
        };
      case 'Selling Furnished Room':
        return {
          bg: 'bg-teal-50 text-teal-900 border-teal-200',
          icon: <Home className="w-3.5 h-3.5 text-teal-700" />,
        };
      default:
        return {
          bg: 'bg-indigo-50 text-indigo-900 border-indigo-200',
          icon: <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />,
        };
    }
  };

  const catTheme = getCategoryTheme(thought.category);

  return (
    <>
      <div
        className={`bg-[#FFFFFF] hover:border-[#073B70]/30 shadow-xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden relative group ${
          fullBleedMobile
            ? '-mx-3 sm:mx-0 rounded-none sm:rounded-3xl border-y sm:border border-[#DDE3EA]'
            : 'rounded-2xl sm:rounded-3xl border border-[#DDE3EA]'
        }`}
      >
        
        {/* Floating Toast Notification */}
        {toastMsg && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 bg-[#073B70] text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-md animate-in fade-in flex items-center gap-1.5 whitespace-nowrap">
            <Check className="w-3 h-3 text-[#FF8500]" />
            <span>{toastMsg}</span>
          </div>
        )}

        <div className="p-3.5 sm:p-5 space-y-3 sm:space-y-3.5">
          {/* 1. AUTHOR & POST INFO HEADER */}
          <div className="flex items-start justify-between gap-2 border-b border-gray-100 pb-2.5 sm:pb-3">
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#073B70] to-[#1E9E5A] text-white font-black text-xs flex items-center justify-center shrink-0 shadow-2xs">
                {thought.posterAvatar ? (
                  <img
                    src={thought.posterAvatar}
                    alt={thought.posterName}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <span>{thought.posterName.charAt(0)}</span>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-extrabold text-xs sm:text-sm text-[#263445] truncate block">
                    {thought.posterName}
                  </span>

                  {/* P or A Badge */}
                  <span
                    title={
                      thought.posterType === 'agency'
                        ? 'A = Agency / Broker'
                        : 'P = Person / Individual'
                    }
                    className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-black cursor-help shrink-0 ${
                      thought.posterType === 'agency'
                        ? 'bg-blue-100 text-[#073B70] border border-blue-200'
                        : 'bg-gray-100 text-gray-700 border border-gray-200'
                    }`}
                  >
                    {thought.posterType === 'agency' ? 'A' : 'P'}
                  </span>

                  {/* Verified Badge (Strictly for Active Premium Plan or Rs. 999/yr Verified Badge) */}
                  {(thought.posterPlan === 'BUSINESS' || thought.isBadgeVerified) && (
                    <span
                      title={thought.posterPlan === 'BUSINESS' ? 'Official Verified Agency / Premium Poster' : 'Official Verified Identity (Annual Rs. 999/yr Verified)'}
                      className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-md text-[9px] font-black bg-blue-50 text-[#073B70] border border-blue-200 shadow-2xs"
                    >
                      <ShieldCheck className="w-3 h-3 text-[#1E9E5A]" />
                      <span>Verified</span>
                    </span>
                  )}
                </div>

                {/* Subtitle: Location & Time */}
                <div className="flex items-center gap-1.5 text-[11px] text-gray-500 mt-0.5 min-w-0">
                  <span className="flex items-center gap-0.5 font-medium text-gray-600 truncate">
                    <MapPin className="w-3 h-3 text-[#FF8500] shrink-0" />
                    <span className="truncate">{thought.area}, {thought.city}</span>
                  </span>
                  <span className="shrink-0">•</span>
                  <span className="text-gray-400 font-medium shrink-0">
                    {formatCompactTime(thought.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            {/* Category Pill Tag */}
            <div className={`px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-xl text-[11px] sm:text-xs font-bold border flex items-center gap-1 sm:gap-1.5 shrink-0 ${catTheme.bg}`}>
              {catTheme.icon}
              <span>{thought.category}</span>
            </div>
          </div>

          {/* 2. THOUGHT BODY & DISCUSSION CONTENT */}
          <div className="space-y-2">
            <h3 className="font-extrabold text-sm sm:text-base text-[#073B70] leading-snug group-hover:text-[#FF8500] transition-colors">
              {thought.title}
            </h3>

            <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-normal whitespace-pre-line">
              {thought.thoughtContent || thought.remarks || 'Community discussion topic.'}
            </p>
          </div>

          {/* 3. OPTIONAL MEDIA OR ACCENT CALLOUT */}
          {thought.images && thought.images.length > 0 ? (() => {
            const isExtreme = imgRatio !== null && (imgRatio < 0.68 || imgRatio > 2.4);
            return (
              <div
                className={`relative -mx-3.5 sm:mx-0 sm:rounded-2xl overflow-hidden bg-[#F2F5F9] border-y sm:border border-gray-200 flex items-center justify-center ${
                  isExtreme ? 'h-[320px] sm:h-[400px]' : ''
                }`}
              >
                {isExtreme && (
                  <img
                    src={thought.images[0]}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-35 pointer-events-none select-none"
                  />
                )}
                <img
                  src={thought.images[0]}
                  alt={thought.title}
                  onLoad={(e) => {
                    const el = e.currentTarget;
                    if (el.naturalWidth && el.naturalHeight) {
                      setImgRatio(el.naturalWidth / el.naturalHeight);
                    }
                  }}
                  className={
                    isExtreme
                      ? 'relative z-[1] w-full h-full object-contain p-0.5'
                      : 'relative z-[1] w-full h-auto max-h-[380px] sm:max-h-[460px] object-cover group-hover:scale-[1.01] transition duration-300 block'
                  }
                />
              </div>
            );
          })() : (
            <div className="p-2.5 sm:p-3 bg-gradient-to-r from-blue-50/50 via-slate-50 to-indigo-50/40 rounded-xl sm:rounded-2xl border border-gray-100 flex items-center justify-between gap-2 text-[11px] text-gray-500">
              <span className="flex items-center gap-1.5 font-medium truncate">
                <span className="w-2 h-2 rounded-full bg-[#1E9E5A] animate-pulse shrink-0"></span>
                <span className="truncate">Open Community Chautari Discussion</span>
              </span>
              <span className="font-bold text-[#073B70] shrink-0">Free Peer Chat</span>
            </div>
          )}
        </div>

        {/* 4. CARD FOOTER: SOCIAL ACTIONS */}
        <div className="px-3.5 sm:px-4 py-2.5 sm:py-3 bg-[#F8FAFC] border-t border-gray-100 flex items-center justify-between gap-2">
          {/* Left Actions: Like & Comments */}
          <div className="flex items-center gap-3">
            {/* Like Button */}
            <button
              type="button"
              onClick={handleLike}
              className={`flex items-center gap-1.5 text-xs font-bold transition px-2.5 py-1 rounded-xl cursor-pointer ${
                liked
                  ? 'bg-red-50 text-red-500'
                  : 'text-gray-600 hover:text-red-500 hover:bg-gray-100'
              }`}
            >
              <Heart className={`w-4 h-4 ${liked ? 'fill-red-500' : ''}`} />
              <span>{likesCount}</span>
            </button>

            {/* Community Answers / Q&A Button */}
            <button
              type="button"
              onClick={() => setIsQAModalOpen(true)}
              className="flex items-center gap-1.5 text-xs font-bold text-[#073B70] hover:bg-blue-50 px-2.5 py-1 rounded-xl transition cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 text-[#073B70]" />
              <span>{comments.length} Answers</span>
            </button>
          </div>

          {/* Right Actions: Share & Bookmark */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleBookmark}
              className={`p-1.5 rounded-xl transition cursor-pointer ${
                isSaved ? 'text-[#FF8500] bg-[#FFF8F0]' : 'text-gray-400 hover:text-gray-700'
              }`}
              title="Bookmark thought"
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#FF8500]' : ''}`} />
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="p-1.5 rounded-xl text-gray-400 hover:text-[#073B70] transition cursor-pointer"
              title="Share thought"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* COMMUNITY ANSWERS & REPLIES MODAL */}
      <ListingQAModal
        listing={thought}
        isOpen={isQAModalOpen}
        onClose={() => setIsQAModalOpen(false)}
        comments={comments}
        onAddComment={handleAddComment}
        onReplyComment={handleReplyComment}
      />
    </>
  );
};

