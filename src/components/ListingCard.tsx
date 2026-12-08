'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { Listing, ListingComment } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { 
  MapPin, 
  ShieldCheck, 
  Star, 
  Heart, 
  MessageCircle, 
  Share2, 
  Clock, 
  Briefcase, 
  Home, 
  DollarSign,
  Coins,
  PhoneCall,
  Check,
  Store,
  Bookmark,
  FileText,
  AlertCircle,
  Play,
  ChevronLeft,
  ChevronRight,
  Users,
  EyeOff,
  Trash2,
  Maximize2
} from 'lucide-react';
import { ListingQAModal } from '@/components/ListingQAModal';
import { FollowButton } from '@/components/FollowButton';
import { FullScreenPhotoViewer } from '@/components/FullScreenPhotoViewer';
import { getListingDetailUrl } from '@/utils/seoUrl';
import { getAvatarGradientClass, getOptimizedImageUrl, getPhotoFrameMode } from '@/lib/imageUtils';
import { formatDistanceLabel } from '@/lib/geoUtils';

export const formatCompactTime = (timeStr: string): string => {
  if (!timeStr) return '';
  const trimmed = timeStr.trim();

  // Pattern matches for "X hours ago", "X hrs ago", "X hr ago", "X hour ago"
  const hrMatch = trimmed.match(/^(\d+)\s*(?:hours?|hrs?)\s*ago$/i);
  if (hrMatch) return `${hrMatch[1]}h`;

  // Pattern matches for "X minutes ago", "X mins ago", "X min ago"
  const minMatch = trimmed.match(/^(\d+)\s*(?:minutes?|mins?)\s*ago$/i);
  if (minMatch) return `${minMatch[1]}m`;

  // Pattern matches for "X days ago", "X day ago"
  const dayMatch = trimmed.match(/^(\d+)\s*(?:days?|d)\s*ago$/i);
  if (dayMatch) return `${dayMatch[1]}d`;

  // Pattern matches for "X weeks ago", "X week ago"
  const weekMatch = trimmed.match(/^(\d+)\s*(?:weeks?|wks?)\s*ago$/i);
  if (weekMatch) return `${weekMatch[1]}w`;

  // Pattern matches for "X months ago", "X month ago"
  const monthMatch = trimmed.match(/^(\d+)\s*(?:months?|mos?)\s*ago$/i);
  if (monthMatch) return `${monthMatch[1]}mo`;

  if (trimmed.toLowerCase() === 'just now') return 'now';

  // If already compact like "1h", "2d", "1w", "Nov 18", "Oct 26", return as is
  if (/^(\d+[hmwd]|now|[A-Za-z]{3}\s+\d{1,2})$/i.test(trimmed)) {
    return trimmed;
  }

  // If it's a parseable date string
  const parsedDate = new Date(trimmed);
  if (!isNaN(parsedDate.getTime())) {
    const now = new Date();
    const diffMs = now.getTime() - parsedDate.getTime();
    if (diffMs < 0) return 'now';
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHr = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHr / 24);

    if (diffMin < 1) return 'now';
    if (diffMin < 60) return `${diffMin}m`;
    if (diffHr < 24) return `${diffHr}h`;
    if (diffDays < 7) return `${diffDays}d`;
    if (diffDays < 28) return `${Math.floor(diffDays / 7)}w`;

    return parsedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  return trimmed;
};

interface ListingCardProps {
  listing: Listing;
  fullBleedMobile?: boolean;
  distanceKm?: number | null;
  onRemoveListing?: (listingId: string) => void;
}

export const ListingCard: React.FC<ListingCardProps> = ({
  listing,
  fullBleedMobile = false,
  distanceKm = null,
  onRemoveListing,
}) => {
  const { user, openAuthModal } = useAuth();
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(listing.likesCount ?? 0);
  const [isSaved, setIsSaved] = useState(false);
  const [savesCount, setSavesCount] = useState<number>(listing.savesCount ?? 0);
  const [showContact, setShowContact] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [isManagingPost, setIsManagingPost] = useState(false);
  const [fullscreenPhotoIdx, setFullscreenPhotoIdx] = useState<number | null>(null);

  const isOwnerOrAdmin = Boolean(
    user &&
      ((user.id && listing.posterId && user.id === listing.posterId) ||
        (user.phone && listing.posterPhone && user.phone === listing.posterPhone) ||
        user.role === 'ADMIN')
  );

  const handleUnlistPost = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isManagingPost) return;
    setIsManagingPost(true);
    try {
      const res = await fetch(`/api/posts/${listing.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'PAUSED' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setToastMsg(data.error || 'Could not unlist post.');
        setTimeout(() => setToastMsg(null), 3000);
        return;
      }
      onRemoveListing?.(listing.id);
    } catch {
      setToastMsg('Network error unlisting post.');
      setTimeout(() => setToastMsg(null), 3000);
    } finally {
      setIsManagingPost(false);
    }
  };

  const handleDeletePost = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isManagingPost) return;
    if (!confirm(`Permanently delete "${listing.title}"? This cannot be undone.`)) return;
    setIsManagingPost(true);
    try {
      const res = await fetch(`/api/posts/${listing.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        setToastMsg(data.error || 'Could not delete post.');
        setTimeout(() => setToastMsg(null), 3000);
        return;
      }
      onRemoveListing?.(listing.id);
    } catch {
      setToastMsg('Network error deleting post.');
      setTimeout(() => setToastMsg(null), 3000);
    } finally {
      setIsManagingPost(false);
    }
  };
  const [imgRatios, setImgRatios] = useState<Record<number, number>>({});
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const touchStartXRef = useRef<number | null>(null);

  // Service fee toggle between percent and converted amount on hover/tap
  const [showFeeAmount, setShowFeeAmount] = useState(false);
  const [isFeeHovered, setIsFeeHovered] = useState(false);
  const feeAmount = listing.commissionAmount || Math.round((listing.price * (listing.commissionPercent || 0)) / 100);
  const isDisplayingAmount = showFeeAmount || isFeeHovered;

  // Public Q&A / Comments Modal State (no auto-comments)
  const [isQAModalOpen, setIsQAModalOpen] = useState(false);
  const [comments, setComments] = useState<ListingComment[]>(
    listing.comments && listing.comments.length > 0 ? listing.comments : []
  );

  const handleAddComment = (text: string) => {
    const newComment: ListingComment = {
      id: `c_${Date.now()}`,
      author: user?.name || user?.phone || 'Verified Seeker',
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
              repliedBy: listing.posterName,
              posterType: listing.posterType || 'person',
            },
          };
        }
        return c;
      })
    );
  };

  const handleLike = () => {
    if (liked) {
      setLikesCount(likesCount - 1);
      setLiked(false);
    } else {
      setLikesCount(likesCount + 1);
      setLiked(true);
    }
  };

  const handleWhatsAppClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      openAuthModal();
      return;
    }

    const rawPhone = listing.posterPhone || '';
    if (!rawPhone) {
      setToastMsg('Phone number not provided by poster. Please ask in Q&A.');
      setTimeout(() => setToastMsg(null), 3000);
      return;
    }
    const cleanPhone = rawPhone.replace(/[^0-9]/g, '');
    const itemType = listing.type === 'room' ? 'room' : 'job';
    const prefilledMsg = `Namaste! I saw your ${itemType} '${listing.title}' on RoomAndJob (ID #${listing.id}). Is it still available?`;
    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(prefilledMsg)}`;
    
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}${getListingDetailUrl(listing)}`;
    if (navigator.share) {
      navigator.share({
        title: listing.title,
        text: `${listing.title} on RoomAndJob - ${listing.area}, ${listing.city}`,
        url,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url);
      alert('Listing link copied to clipboard!');
    }
  };

  const formatPrice = (price: number, city: string) => {
    if (['Delhi NCR', 'Bengaluru', 'Mumbai', 'Pune', 'Hyderabad', 'Kolkata', 'Chandigarh'].includes(city) || listing.country === 'India') return `₹${price.toLocaleString()}`;
    if (['Seoul', 'Ansan', 'Suwon', 'Busan', 'Daegu'].includes(city) || listing.country === 'South Korea') return `₩${price.toLocaleString()}`;
    if (['Tokyo', 'Osaka', 'Nagoya', 'Fukuoka', 'Yokohama'].includes(city) || listing.country === 'Japan') return `¥${price.toLocaleString()}`;
    return `NPR ${price.toLocaleString()}`;
  };

  return (
    <>
      <article 
        id={`listing-${listing.id}`}
        className={`overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between group touch-pan-y scroll-mt-24 ${
          listing.type === 'job' ? 'bg-[#F8FBFF]' : 'bg-[#FFFFFF]'
        } ${
          fullBleedMobile
            ? `-mx-3 sm:mx-0 rounded-none sm:rounded-3xl border-y sm:border ${
                listing.type === 'job' ? 'border-[#D4E2F4]' : 'border-[#DDE3EA]'
              }`
            : `rounded-2xl sm:rounded-3xl border ${
                listing.type === 'job' ? 'border-[#D4E2F4]' : 'border-[#DDE3EA]'
              }`
        }`}
      >
      
      {/* 1. CARD TOP: Poster Info & Commission Badge (Facebook-style 40px colored avatar + compact inline meta) */}
      <div
        className={`px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between border-b gap-2 ${
          listing.type === 'job' ? 'border-[#E1ECFA]' : 'border-[#F2F5F9]'
        }`}
      >
        
        {/* Poster Avatar & Details */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-white text-[15px] flex-shrink-0 overflow-hidden shadow-xs ring-2 ring-white ${
              listing.posterAvatar ? 'bg-[#E2E8F0]' : getAvatarGradientClass(listing.posterName)
            }`}
          >
            {listing.posterAvatar ? (
              <img
                src={getOptimizedImageUrl(listing.posterAvatar, 120)}
                alt={listing.posterName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{listing.posterName.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <div className="min-w-0 flex flex-col justify-center">
            <div className="flex items-center gap-1 flex-wrap leading-none">
              <Link 
                href={`${getListingDetailUrl(listing)}#more-by-poster`}
                title={`View all listings by ${listing.posterName}`}
                className="font-bold text-[12px] sm:text-[13px] leading-tight text-[#263445] hover:text-[#073B70] hover:underline truncate block"
              >
                {listing.posterName}
              </Link>

              {/* P (Person) or A (Agency) badge with hover explanation */}
              <span 
                title={listing.posterType === 'agency' ? 'A = Agency / Broker: Commercial agent finding rooms/jobs for clients' : 'P = Person / Individual: Direct owner, flatmate, or employer'}
                className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-full text-[9px] font-black cursor-help flex-shrink-0 ${
                  listing.posterType === 'agency'
                    ? 'bg-blue-100 text-[#073B70] border border-blue-200'
                    : 'bg-gray-100 text-gray-700 border border-gray-200'
                }`}
              >
                {listing.posterType === 'agency' ? 'A' : 'P'}
              </span>

              {/* Official Verification Badge (Strictly for Active Premium Plan or Rs. 999/yr Verified Badge) */}
              {(listing.posterPlan === 'BUSINESS' || listing.isBadgeVerified) && (
                <span 
                  title={listing.posterPlan === 'BUSINESS' ? 'Official Verified Agency / Premium Poster' : 'Official Verified Identity (Annual Rs. 999/yr Verified)'}
                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[8px] font-black bg-blue-50 text-[#073B70] border border-blue-200 leading-none"
                >
                  <ShieldCheck className="w-2.5 h-2.5 text-[#1E9E5A]" />
                  <span>Verified</span>
                </span>
              )}
            </div>
            
            {/* Subtitle: Rating, Deals & Time (compact so name + meta stays smaller than 40px avatar) */}
            <div className="flex items-center gap-1 text-[10px] leading-tight text-gray-500 mt-0.5">
              <span className="flex items-center gap-0.5 font-semibold text-gray-700">
                <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                {listing.dealsCompleted > 0 && listing.posterRating > 0 ? listing.posterRating : 'New'}
              </span>
              <span>•</span>
              <span>{listing.dealsCompleted} deals</span>
              <span>•</span>
              <span 
                title={listing.createdAt}
                className="text-gray-400 font-medium hover:text-gray-600 transition-colors cursor-default"
              >
                {formatCompactTime(listing.createdAt)}
              </span>
            </div>
          </div>
        </div>

        {/* Follow Poster Button cleanly positioned at Top Right */}
        <div className="flex items-center flex-shrink-0">
          <FollowButton
            targetUserId={listing.posterId}
            targetName={listing.posterName}
            initialIsFollowing={listing.isFollowingPoster}
            initialFollowsYou={listing.isFollowedByPoster}
            initialFollowersCount={listing.posterFollowersCount}
            compact
          />
        </div>

      </div>

      {/* 2. CARD MEDIA OR CLEAN JOB OPENING / NO-PHOTO ROOM STAGE */}
      {(() => {
        const isJob = listing.type === 'job';
        const uploadedImages = (listing.images || []).filter(
          (src) =>
            Boolean(src) &&
            !src.startsWith('data:image/svg+xml') &&
            !(isJob && src.includes('images.unsplash.com'))
        );
        const isNoPhotoPost =
          listing.hasAutoGeneratedPoster ||
          uploadedImages.length === 0 ||
          Boolean(listing.images?.[0]?.startsWith('data:image/svg+xml'));

        // A1. JOB OPENING HEADER BAR (No dark blue fill & no photo: Category + Vacancies + Save)
        if (isJob && uploadedImages.length === 0) {
          const vacancyCount = listing.vacancies && listing.vacancies > 0 ? listing.vacancies : 1;

          return (
            <div className="px-3 sm:px-4 pt-3 pb-1">
              {(listing.isUnavailable || listing.status === 'TAKEN') && (
                <div className="mb-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-600 text-white text-[10px] font-black uppercase">
                  <AlertCircle className="w-3 h-3" />
                  <span>Taken / Closed</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center flex-wrap gap-1.5 min-w-0">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EEF4FF] text-[#073B70] border border-[#CFE0FC] text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wide">
                    <Briefcase className="w-3 h-3 text-[#FF8500] shrink-0" />
                    <span className="truncate">{listing.category}</span>
                  </span>

                  <span className="inline-flex items-center gap-1 bg-[#FFF4E5] border border-[#FF8500]/35 text-[#B45309] px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold">
                    <Users className="w-3 h-3 text-[#FF8500]" />
                    <span>{vacancyCount} {vacancyCount > 1 ? 'Vacancies' : 'Vacancy'}</span>
                  </span>
                </div>

                {/* Bookmark Button cleanly aligned on right */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (!user) {
                      openAuthModal();
                      return;
                    }
                    const nextState = !isSaved;
                    setIsSaved(nextState);
                    setSavesCount((prev) => (nextState ? prev + 1 : Math.max(0, prev - 1)));
                    setToastMsg(nextState ? `Saved! (${savesCount + 1} people saved this)` : 'Removed from saved listings');
                    setTimeout(() => setToastMsg(null), 3000);
                  }}
                  title={isSaved ? 'Saved' : 'Save Listing'}
                  aria-label={isSaved ? 'Saved' : 'Save Listing'}
                  className={`w-8 h-8 rounded-full flex items-center justify-center border transition transform active:scale-90 cursor-pointer shrink-0 ${
                    isSaved
                      ? 'bg-[#FF8500] border-[#FF8500] text-white'
                      : 'bg-white border-[#DDE3EA] hover:border-[#073B70] text-gray-600 hover:text-[#073B70]'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-white text-white' : 'text-gray-700'}`} />
                </button>
              </div>

              {toastMsg && (
                <div className="mt-2 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-[10px] font-bold text-center">
                  {toastMsg}
                </div>
              )}
            </div>
          );
        }

        // A2. PHOTO-LESS ROOMS (EQUAL HEIGHT)
        if (isNoPhotoPost) {
          const bodySnippet = listing.remarks?.trim() || listing.description?.trim() || '';

          return (
            <div className="relative mx-3 sm:mx-4 mt-2.5 sm:mt-3 mb-1 rounded-xl sm:rounded-2xl overflow-hidden border border-[#DDE3EA] bg-gradient-to-br from-[#F8FAFC] via-[#FFFFFF] to-[#EEF2F7] shadow-2xs">
              <Link
                href={getListingDetailUrl(listing)}
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    sessionStorage.setItem('roomandjob_feed_scroll_pos', window.scrollY.toString());
                    sessionStorage.setItem('roomandjob_last_listing_id', listing.id);
                  }
                }}
                className="block p-3.5 sm:p-4 relative h-[245px] sm:h-[320px] flex flex-col justify-between text-[#1E293B]"
              >
                <div>
                  {(listing.isUnavailable || listing.status === 'TAKEN') && (
                    <div className="mb-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-600 text-white text-[10px] font-black uppercase">
                      <AlertCircle className="w-3 h-3" />
                      <span>Taken / Unavailable</span>
                    </div>
                  )}

                  <div className="flex items-center flex-wrap gap-1.5 pr-9">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wide bg-[#FF8500] text-white border border-[#FF8500]">
                      <Home className="w-3 h-3" />
                      <span>Available • {listing.category}</span>
                    </span>
                  </div>

                  {bodySnippet ? (
                    <div className="mt-2.5 bg-white border border-[#E2E8F0] rounded-xl p-3 shadow-2xs">
                      <p className="text-xs sm:text-sm text-[#334155] leading-relaxed font-medium whitespace-pre-line line-clamp-5">
                        {bodySnippet.replace(/\*\*/g, '')}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-2.5 text-xs text-slate-500 italic">
                      Tap to view space details &amp; contact owner directly.
                    </p>
                  )}
                </div>

                <div className="pt-2 flex items-center justify-between text-[11px] font-bold text-[#073B70] border-t border-[#E2E8F0] mt-2">
                  <span className="truncate">{listing.area}, {listing.city}</span>
                  <span className="shrink-0 text-[#D96A00]">View Space →</span>
                </div>
              </Link>

              {/* Bookmark Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!user) {
                    openAuthModal();
                    return;
                  }
                  const nextState = !isSaved;
                  setIsSaved(nextState);
                  setSavesCount((prev) => (nextState ? prev + 1 : Math.max(0, prev - 1)));
                  setToastMsg(nextState ? `Saved! (${savesCount + 1} people saved this)` : 'Removed from saved listings');
                  setTimeout(() => setToastMsg(null), 3000);
                }}
                title={isSaved ? 'Saved' : 'Save Listing'}
                aria-label={isSaved ? 'Saved' : 'Save Listing'}
                className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center border shadow-2xs transition transform active:scale-90 cursor-pointer ${
                  isSaved
                    ? 'bg-[#FF8500] border-[#FF8500] text-white'
                    : 'bg-white border-[#DDE3EA] hover:border-[#073B70] text-gray-600 hover:text-[#073B70]'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-white text-white' : 'text-gray-700'}`} />
              </button>

              {toastMsg && (
                <div className="px-3 py-1.5 bg-emerald-600 text-white text-[10px] font-bold text-center">
                  {toastMsg}
                </div>
              )}
            </div>
          );
        }

        // B. ROOM / FLAT OR JOB VACANCY PHOTO(S) — EQUAL-SIZED FRAME WITH UNCROPPED FLYER & MOBILE PHOTO ADJUSTMENT
        const totalImgs = uploadedImages.length;
        const safeIdx = Math.min(activeImgIdx, totalImgs - 1);
        const currentSrc = getOptimizedImageUrl(uploadedImages[safeIdx], 900);
        const currentRatio = imgRatios[safeIdx] ?? null;
        const frameMode = isJob ? 'contain' : getPhotoFrameMode(currentRatio);

        return (
          <div
            onTouchStart={(e) => {
              touchStartXRef.current = e.targetTouches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartXRef.current === null || totalImgs <= 1) return;
              const diff = touchStartXRef.current - e.changedTouches[0].clientX;
              if (diff > 45 && safeIdx < totalImgs - 1) setActiveImgIdx(safeIdx + 1);
              if (diff < -45 && safeIdx > 0) setActiveImgIdx(safeIdx - 1);
              touchStartXRef.current = null;
            }}
            className="relative w-full h-[245px] sm:h-[320px] bg-[#EDF2F7] border-b border-[#EEF2F6] overflow-hidden group select-none touch-pan-y"
          >
            {/* Unavailable / Taken Property Badge */}
            {(listing.isUnavailable || listing.status === 'TAKEN') && (
              <div className="absolute inset-0 bg-black/45 backdrop-blur-[1px] flex items-center justify-center z-20 pointer-events-none">
                <span className="px-3.5 py-1.5 rounded-full bg-red-600 text-white text-xs font-black tracking-wide uppercase shadow-lg border border-white/30 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  <span>Taken / Unavailable</span>
                </span>
              </div>
            )}

            <Link
              href={getListingDetailUrl(listing)}
              onClick={() => {
                if (typeof window !== 'undefined') {
                  sessionStorage.setItem('roomandjob_feed_scroll_pos', window.scrollY.toString());
                  sessionStorage.setItem('roomandjob_last_listing_id', listing.id);
                }
              }}
              className="block w-full h-full relative"
            >
              {frameMode === 'contain' && currentSrc && (
                <img
                  src={currentSrc}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-40 pointer-events-none select-none"
                />
              )}

              <img
                src={currentSrc}
                alt={listing.title}
                draggable={false}
                loading="lazy"
                decoding="async"
                onLoad={(e) => {
                  const el = e.currentTarget;
                  if (el.naturalWidth && el.naturalHeight) {
                    const ratio = el.naturalWidth / el.naturalHeight;
                    setImgRatios((prev) =>
                      prev[safeIdx] === ratio ? prev : { ...prev, [safeIdx]: ratio }
                    );
                  }
                }}
                className={
                  frameMode === 'contain'
                    ? 'relative z-[1] w-full h-full object-contain p-1 transition-transform duration-300 pointer-events-none select-none'
                    : 'relative z-[1] w-full h-full object-cover object-center group-hover:scale-[1.01] transition-transform duration-300 pointer-events-none select-none block'
                }
              />

              {/* Top-Left Category Badge (Light pill for Jobs, crisp navy badge for Rooms) */}
              <div className="absolute top-2.5 left-2.5 z-[2]">
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-sm ${
                    isJob
                      ? 'bg-[#EEF4FF]/95 text-[#073B70] border border-[#CFE0FC]'
                      : 'bg-[#073B70]/90 text-white'
                  }`}
                >
                  {listing.category === 'Shutter' ? (
                    <Store className="w-3 h-3" />
                  ) : listing.type === 'room' ? (
                    <Home className="w-3 h-3" />
                  ) : (
                    <Briefcase className="w-3 h-3 text-[#FF8500]" />
                  )}
                  <span>{listing.category}</span>
                </span>
              </div>

              {/* Fullscreen Expand Trigger (opens photo full-screen according to ratio without leaving feed) */}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setFullscreenPhotoIdx(safeIdx);
                }}
                title="Open photo full screen"
                aria-label="Open photo full screen"
                className="absolute bottom-2.5 left-2.5 z-[3] w-8 h-8 rounded-full bg-black/55 hover:bg-black/80 backdrop-blur-md text-white flex items-center justify-center transition active:scale-90 cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>

              {/* Photo Counter Pill when multi-photo */}
              {totalImgs > 1 && (
                <div className="absolute bottom-2.5 right-2.5 z-[2] px-2 py-0.5 rounded-full bg-black/65 backdrop-blur-md text-white text-[10px] font-bold pointer-events-none">
                  {safeIdx + 1} / {totalImgs}
                </div>
              )}

              {/* Video Tour Indicator Badge */}
              {listing.videoUrl && (
                <div className="absolute top-2.5 right-12 z-10 pointer-events-none">
                  <span className="inline-flex items-center gap-1 bg-black/85 backdrop-blur-md text-white text-[10px] font-black px-2 py-1 rounded-lg border border-white/20 shadow-xs">
                    <Play className="w-2.5 h-2.5 fill-white text-white shrink-0" />
                    <span>Video</span>
                  </span>
                </div>
              )}
            </Link>

            {/* Inline Multi-Photo Carousel Arrows */}
            {totalImgs > 1 && (
              <>
                {safeIdx > 0 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setActiveImgIdx(safeIdx - 1);
                    }}
                    aria-label="Previous photo"
                    className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center transition cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                )}
                {safeIdx < totalImgs - 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setActiveImgIdx(safeIdx + 1);
                    }}
                    aria-label="Next photo"
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center transition cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
                <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-[2] flex items-center gap-1">
                  {uploadedImages.map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 rounded-full transition-all ${
                        safeIdx === idx ? 'w-4 bg-white' : 'w-1.5 bg-white/55'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}

            {/* Top-Right Saved / Bookmark Button */}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!user) {
                  openAuthModal();
                  return;
                }
                const nextState = !isSaved;
                setIsSaved(nextState);
                setSavesCount((prev) => (nextState ? prev + 1 : Math.max(0, prev - 1)));
                setToastMsg(nextState ? `Saved! (${savesCount + 1} people saved this)` : 'Removed from saved listings');
                setTimeout(() => setToastMsg(null), 3000);
              }}
              title={isSaved ? 'Saved' : 'Save Listing'}
              aria-label={isSaved ? 'Saved' : 'Save Listing'}
              className={`absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md shadow-md transition transform active:scale-90 cursor-pointer ${
                isSaved
                  ? 'bg-[#FF8500] text-white shadow-[#FF8500]/30'
                  : 'bg-white/90 hover:bg-white text-gray-600 hover:text-[#073B70]'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-white text-white' : 'text-gray-700'}`} />
            </button>

            {/* Saved Feedback Badge */}
            {toastMsg && (
              <div className="absolute top-12 right-3 z-20 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-bold shadow-md animate-in fade-in">
                {toastMsg}
              </div>
            )}
          </div>
        );
      })()}

      {/* 3. CARD CONTENT DETAILS (Title-First Hierarchy -> Location -> Monthly Amount + Service Fee) */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2.5">
        <div>
          {/* 1. PROMINENT TITLE AT TOP */}
          <Link 
            href={getListingDetailUrl(listing)}
            onClick={() => {
              if (typeof window !== 'undefined') {
                sessionStorage.setItem('roomandjob_feed_scroll_pos', window.scrollY.toString());
                sessionStorage.setItem('roomandjob_last_listing_id', listing.id);
              }
            }}
          >
            <h2
              className={`font-black text-[#073B70] text-[15px] sm:text-[17px] leading-snug group-hover:text-[#FF8500] transition-colors line-clamp-2 ${
                listing.type === 'room' ? 'min-h-[2.5rem] sm:min-h-[2.85rem]' : ''
              }`}
            >
              {listing.title}
            </h2>
          </Link>

          {/* 2. LOCATION, DISTANCE & LANDMARK */}
          <div className="mt-1.5 flex items-baseline justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-[#263445] min-w-0">
              <MapPin className="w-3.5 h-3.5 text-[#FF8500] shrink-0 self-center" />
              <span className="truncate">{listing.area}, {listing.city}</span>
              {typeof distanceKm === 'number' && Number.isFinite(distanceKm) && (
                <span className="text-[10px] font-extrabold text-[#1E9E5A] bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded-md shrink-0">
                  {formatDistanceLabel(distanceKm)}
                </span>
              )}
            </div>
            {listing.landmark && (
              <span 
                className="text-[11px] text-gray-400 font-normal truncate max-w-[48%] shrink-0 text-right" 
                title={listing.landmark}
              >
                ({listing.landmark})
              </span>
            )}
          </div>

          {/* 3. AMOUNT PER MONTH + ONE-TIME SERVICE CHARGE BOX BELOW */}
          <div className="mt-2.5 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-2">
            <div className="min-w-0">
              {listing.type === 'job' && listing.pricePeriod === 'negotiable' ? (
                listing.price > 0 ? (
                  <div className="inline-flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm sm:text-base font-black text-[#073B70]">
                      {formatPrice(listing.price, listing.city)}
                    </span>
                    <span className="text-[11px] text-gray-500 font-semibold">/month</span>
                    <span className="text-[10px] font-black text-[#1E9E5A] bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-md">
                      Negotiable
                    </span>
                  </div>
                ) : (
                  <span className="text-sm sm:text-base font-black text-[#073B70] block">
                    Salary Negotiable
                  </span>
                )
              ) : listing.type === 'job' && listing.price === 0 ? (
                <span className="text-sm sm:text-base font-black text-[#073B70] block">
                  {/intern/i.test(listing.jobType || '') ? 'Unpaid Intern' : 'Unpaid'}
                </span>
              ) : (
                <div className="inline-flex items-baseline gap-1">
                  <span className="text-sm sm:text-base font-black text-[#073B70]">
                    {formatPrice(listing.price, listing.city)}
                  </span>
                  <span className="text-[11px] text-gray-500 font-semibold">
                    /{listing.pricePeriod || 'month'}
                  </span>
                </div>
              )}
              <span className="text-[10px] font-bold uppercase tracking-wide text-gray-400 block mt-0.5">
                {listing.type === 'room'
                  ? 'Monthly Rent'
                  : listing.price === 0
                  ? 'Compensation'
                  : 'Monthly Salary'}
              </span>
            </div>

            {/* One-Time Service Charge / 0% Free Badge right beside Rent / Salary */}
            <div className="flex flex-col items-end flex-shrink-0">
              {listing.commissionPercent === 0 ? (
                <div className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-xl text-[11px] font-bold text-[#1E9E5A] shadow-2xs">
                  <Check className="w-3.5 h-3.5 text-[#1E9E5A]" />
                  <span>0% Free</span>
                </div>
              ) : (
                <button
                  type="button"
                  onMouseEnter={() => setIsFeeHovered(true)}
                  onMouseLeave={() => setIsFeeHovered(false)}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowFeeAmount((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1 bg-[#FFF8F0] hover:bg-[#FFEED9] border border-[#FF8500]/30 hover:border-[#FF8500] px-2.5 py-1 rounded-xl text-[11px] font-bold text-[#073B70] shadow-2xs transition-all active:scale-95 cursor-pointer"
                  title={`Click or hover to toggle between ${listing.commissionPercent}% and ${formatPrice(feeAmount, listing.city)}`}
                >
                  <Coins className="w-3.5 h-3.5 text-[#FF8500] shrink-0" />
                  <span className="transition-all duration-200">
                    {isDisplayingAmount ? formatPrice(feeAmount, listing.city) : `${listing.commissionPercent}% Fee`}
                  </span>
                </button>
              )}
              <span className="text-[10px] text-gray-400 font-medium mt-0.5 pr-0.5 select-none">
                {listing.commissionPercent === 0
                  ? 'Direct deal (Free)'
                  : isDisplayingAmount
                  ? `${listing.commissionPercent}% one-time fee`
                  : 'One-Time service fee'}
              </span>
            </div>
          </div>

          {/* Facility / Tag Pills (Single crisp row for uniform Room cards) */}
          {listing.type === 'room' ? (
            <div className="flex items-center gap-1.5 mt-2.5 overflow-x-auto scrollbar-none min-h-[26px]">
              {listing.whoCanRent && listing.whoCanRent !== 'Any' && listing.whoCanRent !== 'Anyone' && (
                <span className="text-[11px] bg-amber-50 text-amber-900 font-bold px-2 py-0.5 rounded-lg border border-amber-200/90 shrink-0">
                  {listing.whoCanRent}
                </span>
              )}
              {listing.facilities?.slice(0, listing.whoCanRent && listing.whoCanRent !== 'Any' && listing.whoCanRent !== 'Anyone' ? 2 : 3).map((f) => (
                <span 
                  key={f}
                  className="text-[11px] bg-[#F8FAFC] text-slate-700 font-medium px-2 py-0.5 rounded-lg border border-slate-200/90 shrink-0"
                >
                  {f}
                </span>
              ))}
              {listing.facilities && listing.facilities.length > (listing.whoCanRent && listing.whoCanRent !== 'Any' && listing.whoCanRent !== 'Anyone' ? 2 : 3) && (
                <span className="text-[11px] text-gray-400 font-semibold self-center ml-0.5 shrink-0">
                  +{listing.facilities.length - (listing.whoCanRent && listing.whoCanRent !== 'Any' && listing.whoCanRent !== 'Anyone' ? 2 : 3)} more
                </span>
              )}
              {(!listing.facilities || listing.facilities.length === 0) && (!listing.whoCanRent || listing.whoCanRent === 'Any' || listing.whoCanRent === 'Anyone') && (
                <span className="text-[11px] bg-[#F8FAFC] text-slate-600 font-medium px-2 py-0.5 rounded-lg border border-slate-200/90 shrink-0">
                  {listing.category}
                </span>
              )}
            </div>
          ) : null}

          {/* Job Schedule, Experience, Qualification, Shift, 24h Duty, Khana Basna / Food & Lodge, and Deadline Pills */}
          {(listing.jobType || listing.workingHours || listing.workplaceType || listing.is24Hours || listing.hasFoodAndShelter || listing.deadline || listing.experience || listing.qualification) && (
            <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
              {listing.is24Hours ? (
                <span className="text-[11px] bg-blue-50 text-[#073B70] font-bold px-2 py-0.5 rounded-md border border-blue-200 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#073B70]" />
                  <span>24 Hrs Duty</span>
                </span>
              ) : (
                <>
                  {listing.jobType && (
                    <span className="text-[11px] bg-blue-50 text-[#073B70] font-bold px-2 py-0.5 rounded-md border border-blue-200">
                      {listing.jobType}
                    </span>
                  )}
                  {listing.workingHours && (
                    <span className="text-[11px] bg-slate-100 text-[#263445] font-bold px-2 py-0.5 rounded-md border border-slate-200 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#073B70]" />
                      <span>{listing.workingHours}</span>
                    </span>
                  )}
                </>
              )}
              {listing.experience && (
                <span className="text-[11px] bg-indigo-50 text-indigo-800 font-bold px-2 py-0.5 rounded-md border border-indigo-200/80">
                  Exp: {listing.experience}
                </span>
              )}
              {listing.qualification && (
                <span className="text-[11px] bg-purple-50 text-purple-800 font-bold px-2 py-0.5 rounded-md border border-purple-200/80">
                  Qual: {listing.qualification}
                </span>
              )}
              {listing.hasFoodAndShelter && (
                <span className="text-[11px] bg-emerald-50 text-[#1E9E5A] font-bold px-2 py-0.5 rounded-md border border-emerald-200">
                  {listing.country === 'Nepal' ? 'Khana Basna' : 'Food & Lodge'}
                </span>
              )}
              {listing.deadline && (
                <span className="text-[11px] bg-red-50 text-red-700 font-bold px-2 py-0.5 rounded-md border border-red-200">
                  Deadline: {new Date(listing.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              )}
              {listing.workplaceType && (
                <span className="text-[11px] bg-amber-50 text-amber-900 font-bold px-2 py-0.5 rounded-md border border-amber-200/80 flex items-center gap-1">
                  <span>📍 {listing.workplaceType}</span>
                </span>
              )}
            </div>
          )}

          {/* Clean See Requirements Action Link for text-based Jobs (hidden for Photo-Only Vacancy Flyers) */}
          {listing.type === 'job' &&
            (Boolean(listing.requirements?.trim()) ||
              !(listing.images || []).some(
                (src) =>
                  Boolean(src) &&
                  !src.startsWith('data:image/svg+xml') &&
                  !src.includes('images.unsplash.com')
              )) && (
            <Link
              href={`${getListingDetailUrl(listing)}#job-requirements`}
              onClick={() => {
                if (typeof window !== 'undefined') {
                  sessionStorage.setItem('roomandjob_feed_scroll_pos', window.scrollY.toString());
                  sessionStorage.setItem('roomandjob_last_listing_id', listing.id);
                }
              }}
              className="mt-3 bg-white hover:bg-[#F2F7FF] border border-[#CFE0F5] hover:border-[#073B70]/50 rounded-xl px-3 py-2 transition flex items-center justify-between gap-2 group/req"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#073B70]">
                <FileText className="w-3.5 h-3.5 text-[#FF8500] shrink-0" />
                <span>See Requirements</span>
              </span>
              <span className="text-[11px] font-black text-[#FF8500] group-hover/req:translate-x-0.5 transition-transform shrink-0">
                View Details →
              </span>
            </Link>
          )}

          {/* Unlocked Contact details */}
          {showContact && (
            <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs space-y-1 animate-in fade-in">
              <div className="flex items-center gap-1.5 font-bold text-[#1E9E5A]">
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Verified Contact Unlocked:</span>
              </div>
              <div className="font-mono font-black text-sm text-[#073B70]">
                +977 9841XXXXXX (Poster Contact)
              </div>
              <span className="text-[10px] text-gray-500 block">
                Contact poster directly. Service charge is paid directly to poster only upon physical viewing and agreement.
              </span>
            </div>
          )}
        </div>

        {/* 4. CARD FOOTER: Social stats (Like, Comment, Share) & Action button */}
        <div className="pt-2.5 sm:pt-3 border-t border-[#F2F5F9] flex items-center justify-between gap-2">
          <div className="flex items-center gap-3.5 sm:gap-5 text-gray-500">
            {/* React / Like */}
            <button 
              onClick={handleLike}
              className={`flex items-center gap-1.5 text-xs sm:text-sm font-semibold transition active:scale-110 cursor-pointer ${
                liked ? 'text-red-500' : 'hover:text-red-500'
              }`}
              title={liked ? "Unlike listing" : "Like listing"}
            >
              <Heart className={`w-[18px] h-[18px] sm:w-5 sm:h-5 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
              <span>{likesCount}</span>
            </button>

            {/* Comments / Q&A Button */}
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setIsQAModalOpen(true);
              }}
              className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gray-500 hover:text-[#073B70] transition active:scale-110 cursor-pointer"
              title="View public questions & answers"
            >
              <MessageCircle className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
              <span>{comments.length}</span>
            </button>

            {/* Share Button */}
            <button 
              onClick={handleShare}
              className="p-1 rounded-lg text-gray-500 hover:text-[#073B70] hover:bg-[#F2F5F9] transition active:scale-110 cursor-pointer"
              title="Share listing link"
            >
              <Share2 className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
            </button>

            {/* Quick Owner Unlist / Delete Controls */}
            {isOwnerOrAdmin && (
              <div className="flex items-center gap-1 pl-1 border-l border-gray-200">
                <button
                  type="button"
                  disabled={isManagingPost}
                  onClick={handleUnlistPost}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-bold transition cursor-pointer disabled:opacity-50"
                  title="Unlist (hide from Live Feed; manage in Dashboard)"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Unlist</span>
                </button>
                <button
                  type="button"
                  disabled={isManagingPost}
                  onClick={handleDeletePost}
                  className="p-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition cursor-pointer disabled:opacity-50"
                  title="Delete wrong post permanently"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Action Button: WhatsApp vs Taken */}
          {(listing.isUnavailable || listing.status === 'TAKEN') ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 text-gray-500 text-xs font-bold border border-gray-200">
              <AlertCircle className="w-3.5 h-3.5 text-gray-400" />
              <span>Taken</span>
            </span>
          ) : (
            <button 
              onClick={handleWhatsAppClick}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-bold transition shadow-2xs hover:shadow-xs active:scale-95 cursor-pointer"
              title="Chat directly on WhatsApp with poster"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
              </svg>
              <span>WhatsApp</span>
            </button>
          )}
        </div>

      </div>

    </article>

    {/* Mobile-First Full-Screen Ratio-Preserving Photo Viewer */}
    <FullScreenPhotoViewer
      images={listing.images || []}
      initialIndex={fullscreenPhotoIdx ?? 0}
      title={listing.title}
      isOpen={fullscreenPhotoIdx !== null}
      onClose={() => setFullscreenPhotoIdx(null)}
    />

    {/* 5. PUBLIC QUESTIONS & ANSWERS MODAL (Non-disruptive, does not stretch grid cards) */}
    <ListingQAModal
      listing={listing}
      isOpen={isQAModalOpen}
      onClose={() => setIsQAModalOpen(false)}
      comments={comments}
      onAddComment={handleAddComment}
      onReplyComment={handleReplyComment}
    />
  </>
  );
};
