'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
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
  Play
} from 'lucide-react';
import { ListingQAModal } from '@/components/ListingQAModal';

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
}

export const ListingCard: React.FC<ListingCardProps> = ({ listing }) => {
  const { user, openAuthModal } = useAuth();
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(listing.likesCount);
  const [isSaved, setIsSaved] = useState(false);
  const initialSaves = listing.savesCount ?? (Math.max(1, Math.floor(listing.likesCount * 0.6) + (parseInt(listing.id.slice(-2), 16) || 2) % 7));
  const [savesCount, setSavesCount] = useState<number>(initialSaves);
  const [showHeartBurst, setShowHeartBurst] = useState(false);
  const lastTapRef = useRef<number>(0);
  const touchStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const [showContact, setShowContact] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Double-tap image to like
  const triggerHeartBurst = () => {
    if (!liked) {
      setLikesCount((prev) => prev + 1);
      setLiked(true);
    }
    setShowHeartBurst(true);
    setTimeout(() => setShowHeartBurst(false), 800);
  };

  const handleImageTouchStart = (e: React.TouchEvent) => {
    if (e.touches && e.touches.length > 0) {
      touchStartPosRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    }
  };

  const handleImageTouchEnd = (e: React.TouchEvent) => {
    // If user dragged finger more than 10px, they are scrolling the page or carousel, not tapping!
    if (e.changedTouches && e.changedTouches.length > 0 && touchStartPosRef.current) {
      const dx = Math.abs(e.changedTouches[0].clientX - touchStartPosRef.current.x);
      const dy = Math.abs(e.changedTouches[0].clientY - touchStartPosRef.current.y);
      if (dx > 10 || dy > 10) {
        return;
      }
    }

    const now = Date.now();
    if (now - lastTapRef.current < 320) {
      triggerHeartBurst();
    }
    lastTapRef.current = now;
  };

  // Public Q&A Modal State
  const [isQAModalOpen, setIsQAModalOpen] = useState(false);
  const [comments, setComments] = useState<ListingComment[]>(
    listing.comments && listing.comments.length > 0
      ? listing.comments
      : [
          {
            id: `c_${listing.id}_1`,
            author: 'Rohan KC',
            text: listing.type === 'room' ? 'Is 24h water supply available in winter?' : 'Are shift timings flexible for students?',
            createdAt: '2h ago',
            reply: {
              text: listing.type === 'room' ? 'Yes, we have a private deep-boring system + Melamchi line pipeline.' : 'Yes, morning and evening shifts can be arranged around class schedules.',
              createdAt: '1h ago',
              repliedBy: listing.posterName,
              posterType: listing.posterType || 'person',
            }
          }
        ]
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
    const url = `${window.location.origin}/listing/${listing.id}`;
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
        className="bg-[#FFFFFF] rounded-3xl border border-[#DDE3EA] overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between group touch-pan-y scroll-mt-24"
      >
      
      {/* 1. CARD TOP: Poster Info & Commission Badge */}
      <div className="p-3.5 sm:p-4 pb-3 flex items-start justify-between border-b border-[#F2F5F9] gap-2">
        
        {/* Poster Avatar & Details */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-full bg-[#F2F5F9] border border-[#DDE3EA] flex items-center justify-center font-black text-[#073B70] text-xs flex-shrink-0">
            {listing.posterName.charAt(0)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Link 
                href={`/listing/${listing.id}#more-by-poster`}
                title={`View all listings by ${listing.posterName}`}
                className="font-bold text-xs sm:text-sm text-[#263445] hover:text-[#073B70] hover:underline truncate block"
              >
                {listing.posterName}
              </Link>

              {/* P (Person) or A (Agency) badge with hover explanation */}
              <span 
                title={listing.posterType === 'agency' ? 'A = Agency / Broker: Commercial agent finding rooms/jobs for clients' : 'P = Person / Individual: Direct owner, flatmate, or employer'}
                className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-black cursor-help flex-shrink-0 ${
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
                  className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-md text-[9px] font-black bg-blue-50 text-[#073B70] border border-blue-200 shadow-2xs"
                >
                  <ShieldCheck className="w-3 h-3 text-[#1E9E5A]" />
                  <span>Verified</span>
                </span>
              )}
            </div>
            
            {/* Subtitle: Rating, Deals & Time */}
            <div className="flex items-center gap-1.5 text-[11px] text-gray-500 mt-0.5">
              <span className="flex items-center gap-0.5 font-semibold text-gray-700">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {listing.posterRating}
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

        {/* Customer-Facing Service Charge Badge */}
        <div className="flex flex-col items-end flex-shrink-0">
          {listing.commissionPercent === 0 ? (
            <div className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-xl text-xs font-bold text-[#1E9E5A] shadow-2xs">
              <Check className="w-3.5 h-3.5 text-[#1E9E5A]" />
              <span>0%</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1 bg-[#FFF8F0] border border-[#FF8500]/30 px-2.5 py-1 rounded-xl text-xs font-bold text-[#073B70] shadow-2xs">
              <Coins className="w-3.5 h-3.5 text-[#FF8500]" />
              <span>{listing.commissionPercent}% Fee</span>
            </div>
          )}
          <span className="text-[10px] text-gray-400 font-medium mt-0.5 pr-0.5">
            {listing.commissionPercent === 0 ? 'Direct deal (Free)' : 'One-Time service fee'}
          </span>
        </div>

      </div>

      {/* 2. CARD IMAGE WITH BEAUTIFUL OVERLAYS */}
      <div 
        className="relative w-full h-52 sm:h-56 bg-[#F2F5F9] overflow-hidden group select-none touch-pan-y"
        onTouchStart={handleImageTouchStart}
        onTouchEnd={handleImageTouchEnd}
        onDoubleClick={(e) => {
          e.preventDefault();
          triggerHeartBurst();
        }}
      >
        {/* Double-tap burst heart animation overlay */}
        {showHeartBurst && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30 animate-in zoom-in-50 fade-in duration-200">
            <Heart className="w-16 h-16 fill-red-500 text-red-500 drop-shadow-xl scale-125 transition-transform animate-pulse" />
          </div>
        )}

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
          href={`/listing/${listing.id}`} 
          onClick={() => {
            if (typeof window !== 'undefined') {
              sessionStorage.setItem('roomandjob_feed_scroll_pos', window.scrollY.toString());
              sessionStorage.setItem('roomandjob_last_listing_id', listing.id);
            }
          }}
          className="block w-full h-full relative"
        >
          <Image
            src={listing.images[0]}
            alt={listing.title}
            fill
            draggable={false}
            unoptimized={Boolean(listing.images[0]?.startsWith('data:'))}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover group-hover:scale-103 transition-transform duration-300 pointer-events-none select-none"
          />
          
          {/* Top-Left Category Badge */}
          <div className="absolute top-3 left-3">
            <span className="inline-flex items-center gap-1 bg-[#073B70]/90 backdrop-blur-md text-white text-xs font-bold px-2.5 py-1 rounded-lg shadow-sm">
              {listing.category === 'Shutter' ? <Store className="w-3 h-3" /> : listing.type === 'room' ? <Home className="w-3 h-3" /> : <Briefcase className="w-3 h-3" />}
              <span>{listing.category}</span>
            </span>
          </div>

          {/* Video Tour Indicator Badge */}
          {listing.videoUrl && (
            <div className="absolute top-3 right-12 z-10 pointer-events-none">
              <span className="inline-flex items-center gap-1.5 bg-black/85 backdrop-blur-md text-white text-[10px] font-black px-2.5 py-1 rounded-lg border border-white/20 shadow-xs">
                <Play className="w-2.5 h-2.5 fill-white text-white shrink-0" />
                <span>Video Tour</span>
              </span>
            </div>
          )}

          {/* Auto-Generated Poster / Remarks Indicator Badge */}
          {(listing.hasAutoGeneratedPoster || (listing.images?.[0] && listing.images[0].startsWith('data:image/svg+xml'))) && (
            <div className="absolute top-3 right-12 z-10 pointer-events-none">
              <span className="inline-flex items-center gap-1 bg-[#073B70]/90 backdrop-blur-md text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-md border border-amber-400/30 shadow-xs">
                <FileText className="w-3 h-3 text-amber-300" /> Remarks Poster
              </span>
            </div>
          )}

          {/* Bottom-Left Price Tag */}
          <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/80 shadow-md">
            <span className="text-base sm:text-lg font-black text-[#073B70]">
              {formatPrice(listing.price, listing.city)}
            </span>
            <span className="text-xs text-gray-500 font-medium">/{listing.pricePeriod || 'month'}</span>
          </div>
        </Link>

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
          title={isSaved ? "Saved" : "Save Listing"}
          aria-label={isSaved ? "Saved" : "Save Listing"}
          className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md shadow-md transition transform active:scale-90 ${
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

      {/* 3. CARD CONTENT DETAILS */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          {/* Title */}
          <Link 
            href={`/listing/${listing.id}`}
            onClick={() => {
              if (typeof window !== 'undefined') {
                sessionStorage.setItem('roomandjob_feed_scroll_pos', window.scrollY.toString());
                sessionStorage.setItem('roomandjob_last_listing_id', listing.id);
              }
            }}
          >
            <h2 className="font-bold text-[#263445] text-sm sm:text-base leading-snug group-hover:text-[#073B70] transition-colors line-clamp-2">
              {listing.title}
            </h2>
          </Link>

          {/* Location & Landmark (Cleanly Aligned) */}
          <div className="mt-2.5 flex items-baseline justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-[#263445] min-w-0">
              <MapPin className="w-3.5 h-3.5 text-[#FF8500] shrink-0 self-center" />
              <span className="truncate">{listing.area}, {listing.city}</span>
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

          {/* Facility / Tag Pills */}
          {((listing.facilities && listing.facilities.length > 0) || (listing.whoCanRent && listing.whoCanRent !== 'Any' && listing.whoCanRent !== 'Anyone')) && (
            <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
              {listing.whoCanRent && listing.whoCanRent !== 'Any' && listing.whoCanRent !== 'Anyone' && (
                <span className="text-[11px] bg-amber-50 text-amber-900 font-bold px-2 py-0.5 rounded-lg border border-amber-200/90">
                  {listing.whoCanRent}
                </span>
              )}
              {listing.facilities?.slice(0, listing.whoCanRent && listing.whoCanRent !== 'Any' && listing.whoCanRent !== 'Anyone' ? 2 : 3).map((f) => (
                <span 
                  key={f}
                  className="text-[11px] bg-[#F8FAFC] text-slate-700 font-medium px-2 py-0.5 rounded-lg border border-slate-200/90"
                >
                  {f}
                </span>
              ))}
              {listing.facilities && listing.facilities.length > (listing.whoCanRent && listing.whoCanRent !== 'Any' && listing.whoCanRent !== 'Anyone' ? 2 : 3) && (
                <span className="text-[11px] text-gray-400 font-semibold self-center ml-0.5">
                  +{listing.facilities.length - (listing.whoCanRent && listing.whoCanRent !== 'Any' && listing.whoCanRent !== 'Anyone' ? 2 : 3)} more
                </span>
              )}
            </div>
          )}

          {(listing.jobType || listing.workplaceType) && (
            <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
              {listing.jobType && (
                <span className="text-[11px] bg-blue-50 text-[#073B70] font-bold px-2 py-0.5 rounded-md border border-blue-200">
                  {listing.jobType}
                </span>
              )}
              {listing.workplaceType && (
                <span className="text-[11px] bg-amber-50 text-amber-900 font-bold px-2 py-0.5 rounded-md border border-amber-200/80 flex items-center gap-1">
                  <span>📍 {listing.workplaceType}</span>
                </span>
              )}
            </div>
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

        {/* 4. CARD FOOTER: Social stats & Action button */}
        <div className="pt-3 border-t border-[#F2F5F9] flex items-center justify-between">
          <div className="flex items-center gap-3.5 text-gray-500">
            {/* React / Like */}
            <button 
              onClick={handleLike}
              className={`flex items-center gap-1 text-xs font-semibold transition ${
                liked ? 'text-red-500' : 'hover:text-red-500'
              }`}
            >
              <Heart className={`w-4 h-4 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
              <span>{likesCount}</span>
            </button>

            {/* Comments / Q&A Button */}
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setIsQAModalOpen(true);
              }}
              className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[#073B70] transition cursor-pointer"
              title="View public questions & answers"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{comments.length}</span>
            </button>

            {/* Public Saves Count */}
            <span 
              className="flex items-center gap-1 text-xs font-semibold text-gray-500" 
              title={`${savesCount} people saved this listing`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#FF8500] text-[#FF8500]' : 'text-gray-400'}`} />
              <span>{savesCount}</span>
            </span>

            {/* Share */}
            <button 
              onClick={handleShare}
              className="p-1 rounded-md hover:text-[#073B70] hover:bg-[#F2F5F9] transition"
              title="Share listing link"
            >
              <Share2 className="w-4 h-4" />
            </button>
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
