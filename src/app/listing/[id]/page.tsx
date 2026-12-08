'use client';

import React, { useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { ListingCard } from '@/components/ListingCard';
import { ListingSlider } from '@/components/ListingSlider';
import { PosterListingsCarousel } from '@/components/PosterListingsCarousel';
import { ListingQAModal } from '@/components/ListingQAModal';
import { MOCK_LISTINGS } from '@/data/mockListings';
import { useAuth } from '@/context/AuthContext';
import { Listing, ReviewItem, ListingComment } from '@/types';
import { getListingDetailUrl, parseListingIdFromSlug } from '@/utils/seoUrl';
import { getOptimizedImageUrl } from '@/lib/imageUtils';
import { mapApiPostToListing, clearFeedCache, parseStructuredJobSections } from '@/lib/postMapper';
import { FollowButton } from '@/components/FollowButton';
import { FullScreenPhotoViewer } from '@/components/FullScreenPhotoViewer';
import { 
  MapPin, 
  ShieldCheck, 
  Star, 
  Heart, 
  Share2, 
  Clock, 
  Briefcase, 
  Home, 
  Coins, 
  Check, 
  PhoneCall, 
  MessageCircle, 
  Send, 
  Lock, 
  ArrowLeft,
  ArrowRight,
  Calendar,
  Building,
  Building2,
  UserCheck,
  AlertTriangle,
  CreditCard,
  Flag,
  Handshake,
  X,
  Eye,
  HelpCircle,
  CornerDownRight,
  CheckCircle2,
  FileText,
  MessageSquare,
  Video,
  Play,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  AlertCircle,
  EyeOff,
  Trash2,
  Award,
  GraduationCap,
  ListChecks,
  Maximize2
} from 'lucide-react';
import { getVideoPlatformInfo } from '@/lib/videoUtils';

export default function ListingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, openAuthModal } = useAuth();

  const rawId = (params?.id as string) || '';
  const listingId = useMemo(() => parseListingIdFromSlug(rawId), [rawId]);

  // Initial listing state (loads real post from DB API; no fake fallback listing)
  const initialListing = useMemo(() => {
    return MOCK_LISTINGS.find((l) => l.id === listingId) || null;
  }, [listingId]);

  const emptyListingShell: Listing = useMemo(
    () => ({
      id: listingId,
      type: 'room',
      title: '',
      category: '',
      price: 0,
      commissionAmount: 0,
      commissionPercent: 0,
      city: '',
      area: '',
      images: [],
      posterName: '',
      posterRole: 'Local Resident',
      posterRating: 0,
      dealsCompleted: 0,
      createdAt: '',
      likesCount: 0,
      commentsCount: 0,
    }),
    [listingId]
  );

  const [listing, setListing] = useState<Listing>(initialListing || emptyListingShell);
  const [isLoadingPost, setIsLoadingPost] = useState(!initialListing);

  // Sync document title and upgrade bare /listing/1 URL to rich SEO slug
  React.useEffect(() => {
    if (listing?.title) {
      const locStr = [listing.area, listing.city].filter(Boolean).join(', ');
      document.title = `${listing.title}${locStr ? ` - ${locStr}` : ''} | RoomAndJob`;
      
      // If user navigated directly to bare id (e.g. /listing/1), quietly upgrade URL bar
      if (typeof window !== 'undefined' && rawId && rawId === listing.id) {
        const richUrl = getListingDetailUrl(listing);
        if (window.location.pathname !== richUrl) {
          window.history.replaceState(null, '', richUrl);
        }
      }
    }
  }, [listing, rawId]);

  // Fetch dynamic database post directly from API
  React.useEffect(() => {
    async function fetchDynamicPost() {
      try {
        setIsLoadingPost(true);
        const res = await fetch(`/api/posts/${listingId}`, { cache: 'no-store' });
        const data = await res.json();
        if (data.post) {
          const formatted = mapApiPostToListing(data.post);
          setListing(formatted);
          setLikesCount(formatted.likesCount);
          setSavesCount(formatted.savesCount ?? 0);
        }
      } catch (err) {
        console.warn('Failed to load dynamic post', err);
      } finally {
        setIsLoadingPost(false);
      }
    }

    if (listingId) {
      fetchDynamicPost();
    }
  }, [listingId]);

  const [allDbListings, setAllDbListings] = useState<Listing[]>([]);

  React.useEffect(() => {
    async function loadCatalog() {
      try {
        const res = await fetch('/api/posts', { cache: 'no-store' });
        const data = await res.json();
        if (data.posts && data.posts.length > 0) {
          const formatted: Listing[] = data.posts.map((p: any) => mapApiPostToListing(p));
          setAllDbListings(formatted);
        }
      } catch (err) {
        console.warn('Could not fetch catalog', err);
      }
    }
    loadCatalog();
  }, []);

  // 1. Listings from the same user (excluding current viewed flat/room/job)
  const sameUserListings = useMemo(() => {
    const source = allDbListings.length > 0 ? allDbListings : (initialListing ? [initialListing] : []);
    return source.filter(
      (item) =>
        item.posterName.toLowerCase().trim() === listing.posterName.toLowerCase().trim() &&
        item.id !== listing.id
    );
  }, [listing, allDbListings, initialListing]);

  // 2. All listings by this user (including current, for the "See All" catalog view)
  const allUserListings = useMemo(() => {
    const source = allDbListings.length > 0 ? allDbListings : (initialListing ? [initialListing] : []);
    return source.filter(
      (item) => item.posterName.toLowerCase().trim() === listing.posterName.toLowerCase().trim()
    );
  }, [listing, allDbListings, initialListing]);

  // 3. Similar Listings according to location & category filter
  const similarLocationListings = useMemo(() => {
    const source = allDbListings.length > 0 ? allDbListings : (initialListing ? [initialListing] : []);
    const others = source.filter((item) => item.id !== listing.id);
    const sameCityAndType = others.filter((item) => item.type === listing.type && item.city.toLowerCase() === listing.city.toLowerCase());
    const sameTypeOtherCity = others.filter((item) => item.type === listing.type && item.city.toLowerCase() !== listing.city.toLowerCase());
    return [...sameCityAndType, ...sameTypeOtherCity];
  }, [listing, allDbListings, initialListing]);

  const galleryImages = useMemo(() => {
    return (listing.images || []).filter(
      (src) =>
        Boolean(src) &&
        !src.startsWith('data:image/svg+xml') &&
        !(listing.type === 'job' && src.includes('images.unsplash.com'))
    );
  }, [listing.type, listing.images]);

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(listing.likesCount ?? 0);
  const [isSaved, setIsSaved] = useState(false);
  const [savesCount, setSavesCount] = useState<number>(listing.savesCount ?? 0);
  const [showContact, setShowContact] = useState(false);
  const [isSeeAllUserListingsOpen, setIsSeeAllUserListingsOpen] = useState(false);
  const [isManagingOwnerPost, setIsManagingOwnerPost] = useState(false);
  const [ownerActionMsg, setOwnerActionMsg] = useState<string | null>(null);

  const isOwnerOrAdmin = Boolean(
    user &&
      ((user.id && listing.posterId && user.id === listing.posterId) ||
        (user.phone && listing.posterPhone && user.phone === listing.posterPhone) ||
        user.role === 'ADMIN')
  );

  const handleOwnerStatusChange = async (nextStatus: 'ACTIVE' | 'PAUSED' | 'TAKEN') => {
    if (!listing.id || isManagingOwnerPost) return;
    setIsManagingOwnerPost(true);
    try {
      const res = await fetch(`/api/posts/${listing.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOwnerActionMsg(data.error || 'Could not update post status.');
        return;
      }
      clearFeedCache();
      setListing((prev) => ({
        ...prev,
        status: nextStatus,
        isUnavailable: nextStatus !== 'ACTIVE',
      }));
      setOwnerActionMsg(
        nextStatus === 'PAUSED'
          ? 'Unlisted! This post is now hidden from the Live Feed.'
          : nextStatus === 'TAKEN'
          ? 'Marked as Taken / Closed.'
          : 'Restored! This post is live on the feed again.'
      );
      setTimeout(() => setOwnerActionMsg(null), 4000);
    } catch {
      setOwnerActionMsg('Network error updating listing.');
    } finally {
      setIsManagingOwnerPost(false);
    }
  };

  const handleOwnerDeletePost = async () => {
    if (!listing.id || isManagingOwnerPost) return;
    if (!confirm(`Permanently delete "${listing.title}"? This removes it completely from the database.`)) return;
    setIsManagingOwnerPost(true);
    try {
      const res = await fetch(`/api/posts/${listing.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        setOwnerActionMsg(data.error || 'Failed to delete post.');
        return;
      }
      clearFeedCache();
      router.push('/dashboard');
    } catch {
      setOwnerActionMsg('Network error deleting post.');
    } finally {
      setIsManagingOwnerPost(false);
    }
  };

  // Mobile touch swipe state for photo gallery
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (touchStart === null || touchEnd === null || galleryImages.length <= 1) return;
    const distance = touchStart - touchEnd;
    if (distance > 35 && activePhotoIndex < galleryImages.length - 1) {
      // Swiped left -> next photo
      setActivePhotoIndex((prev) => Math.min(galleryImages.length - 1, prev + 1));
    }
    if (distance < -35 && activePhotoIndex > 0) {
      // Swiped right -> previous photo
      setActivePhotoIndex((prev) => Math.max(0, prev - 1));
    }
  };

  // Public Marketplace Q&A (Comments Modal) State (no auto-comments)
  const [isQAModalOpen, setIsQAModalOpen] = useState(false);
  const [qaList, setQaList] = useState<ListingComment[]>(
    listing.comments && listing.comments.length > 0 ? listing.comments : []
  );

  const handleAddComment = (text: string) => {
    const newComment: ListingComment = {
      id: `c_${Date.now()}`,
      author: user?.name || user?.phone || 'Verified Seeker',
      text: text.trim(),
      createdAt: 'Just now',
    };
    setQaList((prev) => [...prev, newComment]);
  };

  const handleReplyComment = (commentId: string, replyText: string) => {
    setQaList((prev) =>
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

  // Ratings & Reviews State (no auto-reviews)
  const [reviews, setReviews] = useState<ReviewItem[]>(
    listing.reviews && listing.reviews.length > 0 ? listing.reviews : []
  );
  const [userRating, setUserRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [reviewSubmitted, setReviewSubmitted] = useState<boolean>(false);

  // Dynamic Average Rating
  const averageRating = useMemo(() => {
    if (reviews.length === 0) return listing.dealsCompleted > 0 && listing.posterRating > 0 ? listing.posterRating : 0;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return Number((sum / reviews.length).toFixed(1));
  }, [reviews, listing.posterRating, listing.dealsCompleted]);

  // Report Modal & Gallery Fullscreen State
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isPosterPhotoLightboxOpen, setIsPosterPhotoLightboxOpen] = useState(false);
  const [isGalleryFullscreenOpen, setIsGalleryFullscreenOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Already Taken');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSuccess, setReportSuccess] = useState(false);

  const handleLike = () => {
    if (liked) {
      setLikesCount(likesCount - 1);
      setLiked(false);
    } else {
      setLikesCount(likesCount + 1);
      setLiked(true);
    }
  };



  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    if (!user) {
      openAuthModal();
      return;
    }

    const newRev: ReviewItem = {
      id: `rev_${Date.now()}`,
      author: user.name || user.phone || 'Verified User',
      rating: userRating,
      comment: reviewComment.trim(),
      createdAt: 'Just now',
    };

    setReviews([newRev, ...reviews]);
    setReviewComment('');
    setReviewSubmitted(true);
    setTimeout(() => setReviewSubmitted(false), 4000);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReportSuccess(true);
    setTimeout(() => {
      setReportSuccess(false);
      setIsReportModalOpen(false);
      setReportDetails('');
    }, 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: listing.title,
        text: `Check out ${listing.title} on RoomAndJob.com`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Listing link copied to clipboard!');
    }
  };

  const formatPrice = (price: number, city: string) => {
    if (['Delhi NCR', 'Bengaluru', 'Mumbai', 'Pune', 'Hyderabad', 'Kolkata', 'Chandigarh'].includes(city) || listing.country === 'India') return `₹${price.toLocaleString()}`;
    if (city === 'Seoul') return `₩${price.toLocaleString()}`;
    if (city === 'Tokyo') return `¥${price.toLocaleString()}`;
    return `NPR ${price.toLocaleString()}`;
  };

  const listingCountry = listing.country || (
    ['Delhi NCR', 'Delhi', 'New Delhi', 'Mumbai', 'Bengaluru', 'Bangalore', 'Pune', 'Hyderabad', 'Kolkata', 'Chandigarh'].includes(listing.city)
      ? 'India'
      : ['Seoul', 'Ansan', 'Suwon', 'Busan', 'Daegu'].includes(listing.city)
      ? 'South Korea'
      : ['Tokyo', 'Osaka', 'Nagoya', 'Fukuoka', 'Yokohama'].includes(listing.city)
      ? 'Japan'
      : 'Nepal'
  );

  const posterRawPhone = listing.posterPhone || '';
  const cleanPhone = posterRawPhone.replace(/[^0-9]/g, '');
  const itemType = listing.type === 'room' ? 'room/flat' : 'job';
  const whatsappUrl = cleanPhone 
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Namaste! I saw your ${itemType} '${listing.title}' on RoomAndJob. Is it still available?`)}`
    : null;
  const callUrl = posterRawPhone ? `tel:${posterRawPhone}` : null;

  const renderFormattedRequirements = (text: string) => {
    const lines = text.split('\n');
    return (
      <div className="space-y-1">
        {lines.map((line, idx) => {
          const isBullet = line.trimStart().startsWith('•');
          const isNumbered = /^\s*\d+\.\s*/.test(line);
          const parts = line.split(/(\*\*.*?\*\*)/g);
          return (
            <div key={idx} className={`${isBullet || isNumbered ? 'pl-2 sm:pl-3 font-medium' : ''} leading-relaxed`}>
              {parts.map((part, pIdx) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                  return (
                    <strong key={pIdx} className="font-extrabold text-[#073B70]">
                      {part.slice(2, -2)}
                    </strong>
                  );
                }
                return <span key={pIdx}>{part}</span>;
              })}
            </div>
          );
        })}
      </div>
    );
  };

  if (isLoadingPost && !listing.title) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F2F5F9]">
        <Navbar
          currentCountry={listingCountry}
          onSelectCountry={() => {}}
          activeTab="all"
          onSelectTab={() => {}}
          hideBottomNav={true}
        />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-8 h-8 border-3 border-[#073B70] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!listing.title) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F2F5F9]">
        <Navbar
          currentCountry={listingCountry}
          onSelectCountry={() => {}}
          activeTab="all"
          onSelectTab={() => {}}
          hideBottomNav={true}
        />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-3">
          <h2 className="text-lg font-black text-[#073B70]">Listing not found</h2>
          <p className="text-xs text-gray-500">This post may have been removed or is no longer available.</p>
          <Link href="/" className="px-4 py-2 rounded-xl bg-[#073B70] text-white text-xs font-bold">
            Back to Live Feed
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F5F9]">
      <Navbar
        currentCountry={listingCountry}
        onSelectCountry={() => {}}
        activeTab="all"
        onSelectTab={() => {}}
        hideBottomNav={true}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-28 md:pb-12">
        
        {/* Back navigation */}
        <div className="mb-4">
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined' && window.history.length > 1) {
                router.back();
              } else {
                router.push('/');
              }
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#073B70] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to listings in {listing.city}</span>
          </button>
        </div>

        {/* 2-Column Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* LEFT 2 COLS: Photos, Specs, Details & Social Q&A */}
          <div className="lg:col-span-2 space-y-6">

            {/* Steady-Height Photo Gallery for Rooms & Thoughts (No image frame on Jobs) */}
            {galleryImages.length > 0 && (() => {
              const safeIdx = Math.min(activePhotoIndex, galleryImages.length - 1);
              const mainPhotoSrc = getOptimizedImageUrl(galleryImages[safeIdx], 1100);
              return (
                <div className="bg-[#FFFFFF] -mx-3 sm:mx-0 rounded-none sm:rounded-3xl border-y sm:border border-[#DDE3EA] overflow-hidden shadow-xs">
                  <div
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    className="relative w-full h-[300px] sm:h-[420px] lg:h-[460px] bg-[#EDF2F7] select-none group flex items-center justify-center overflow-hidden touch-pan-y"
                  >
                    <img
                      src={mainPhotoSrc}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-35 pointer-events-none select-none"
                    />
                    <img
                      src={mainPhotoSrc}
                      alt={listing.title}
                      draggable={false}
                      decoding="async"
                      onClick={() => {
                        const swipeMoved =
                          touchStart !== null &&
                          touchEnd !== null &&
                          Math.abs(touchStart - touchEnd) > 15;
                        if (!swipeMoved) {
                          setIsGalleryFullscreenOpen(true);
                        }
                      }}
                      className="relative z-[1] w-full h-full object-contain p-1 transition-opacity duration-200 block select-none cursor-zoom-in"
                    />

                    {/* Mobile & Desktop Fullscreen Photo Expand Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsGalleryFullscreenOpen(true);
                      }}
                      title="Open photo full screen"
                      aria-label="Open photo full screen"
                      className="absolute bottom-2.5 right-2.5 sm:bottom-12 sm:right-4 z-[3] p-2 rounded-full bg-black/60 hover:bg-black/85 backdrop-blur-md text-white transition active:scale-90 cursor-pointer"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>

                    {/* Watermark Logo (desktop/tablet so mobile counter pill stays uncluttered) */}
                    <div className="hidden sm:block absolute bottom-4 right-4 z-[2] bg-black/40 px-3 py-1 rounded-lg text-white text-[11px] font-bold tracking-wider select-none pointer-events-none">
                      Room<span className="text-[#FF8500]">And</span>Job.com Verified
                    </div>

                    {/* Photo Counter Pill (Left) */}
                    {galleryImages.length > 1 && (
                      <div className="absolute bottom-2.5 sm:bottom-4 left-2.5 sm:left-4 z-[2] bg-black/65 px-2.5 py-1 rounded-lg text-white text-[11px] sm:text-xs font-bold pointer-events-none">
                        {safeIdx + 1} / {galleryImages.length}
                      </div>
                    )}

                    {/* Left & Right Chevron Arrows for Photo Navigation */}
                    {galleryImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActivePhotoIndex((prev) => Math.max(0, prev - 1));
                          }}
                          disabled={safeIdx === 0}
                          aria-label="Previous photo"
                          className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/45 hover:bg-black/70 text-white disabled:opacity-0 transition z-10 cursor-pointer"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActivePhotoIndex((prev) => Math.min(galleryImages.length - 1, prev + 1));
                          }}
                          disabled={safeIdx === galleryImages.length - 1}
                          aria-label="Next photo"
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/45 hover:bg-black/70 text-white disabled:opacity-0 transition z-10 cursor-pointer"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </>
                    )}

                    {/* Category Pill */}
                    <div className="absolute top-2.5 sm:top-4 left-2.5 sm:left-4 z-[2]">
                      <span
                        className={`inline-flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs font-bold px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl shadow-xs ${
                          listing.type === 'job'
                            ? 'bg-[#EEF4FF]/95 text-[#073B70] border border-[#CFE0FC]'
                            : 'bg-[#073B70]/90 text-white'
                        }`}
                      >
                        {listing.type === 'thought' ? (
                          <MessageSquare className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300" />
                        ) : listing.type === 'job' ? (
                          <Briefcase className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FF8500]" />
                        ) : (
                          <Home className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        )}
                        <span>{listing.thoughtCategory || listing.category}</span>
                      </span>
                    </div>

                    {/* Video Tour Quick Pill Overlay on Photo */}
                    {listing.videoUrl && (
                      <a
                        href={listing.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute top-2.5 sm:top-4 right-2.5 sm:right-4 z-10 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-black/80 hover:bg-black text-white text-[10px] sm:text-xs font-black border border-white/20 flex items-center gap-1 sm:gap-1.5 shadow-md transition active:scale-95 cursor-pointer"
                      >
                        <Play className="w-3 h-3 fill-white text-white shrink-0" />
                        <span className="sm:hidden">Video</span>
                        <span className="hidden sm:inline">Watch Video ({getVideoPlatformInfo(listing.videoUrl).platformName})</span>
                      </a>
                    )}
                  </div>

                  {/* Gallery Thumbnails */}
                  {galleryImages.length > 1 && (
                    <div className="p-2.5 sm:p-3 flex gap-2 overflow-x-auto scrollbar-none border-t border-[#F2F5F9]">
                      {galleryImages.map((img, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActivePhotoIndex(idx)}
                          className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 transition flex-shrink-0 cursor-pointer bg-[#EDF2F7] ${
                            safeIdx === idx ? 'border-[#073B70] ring-2 ring-[#073B70]/20' : 'border-transparent opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={getOptimizedImageUrl(img, 200)}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Compact Video Walkthrough Bar */}
            {listing.videoUrl && (() => {
              const vInfo = getVideoPlatformInfo(listing.videoUrl);
              return (
                <div className="bg-[#FFFFFF] rounded-2xl border border-[#DDE3EA] p-2.5 sm:px-4 sm:py-2.5 flex items-center justify-between gap-3 shadow-2xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#073B70] flex items-center justify-center shrink-0">
                      <Video className="w-4 h-4 text-[#FF8500]" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs sm:text-sm font-black text-[#111827] truncate block">
                        {listing.type === 'job' ? 'Workplace Tour' : 'Room Tour'}
                      </span>
                    </div>
                  </div>

                  <a
                    href={listing.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`shrink-0 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs font-black shadow-2xs transition transform active:scale-95 flex items-center gap-1.5 cursor-pointer ${vInfo.buttonClass}`}
                  >
                    <Play className="w-3 h-3 fill-current shrink-0" />
                    <span>{vInfo.ctaText}</span>
                  </a>
                </div>
              );
            })()}

            {/* OWNER / ADMIN POST CONTROLS */}
            {isOwnerOrAdmin && (
              <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#CFE0F5] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#073B70]">
                      Manage Your Post
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                        listing.status === 'PAUSED'
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : listing.status === 'TAKEN'
                          ? 'bg-gray-200 text-gray-700'
                          : 'bg-emerald-50 text-[#1E9E5A] border border-emerald-200'
                      }`}
                    >
                      {listing.status === 'PAUSED'
                        ? 'Unlisted (Hidden)'
                        : listing.status === 'TAKEN'
                        ? 'Taken'
                        : 'Live on Feed'}
                    </span>
                  </div>
                  {ownerActionMsg && (
                    <p className="text-xs font-semibold text-[#1E9E5A]">{ownerActionMsg}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isManagingOwnerPost}
                    onClick={() =>
                      handleOwnerStatusChange(listing.status === 'PAUSED' ? 'ACTIVE' : 'PAUSED')
                    }
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                      listing.status === 'PAUSED'
                        ? 'bg-emerald-50 text-[#1E9E5A] border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
                    }`}
                  >
                    {listing.status === 'PAUSED' ? (
                      <Eye className="w-3.5 h-3.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" />
                    )}
                    <span>{listing.status === 'PAUSED' ? 'Re-list to Feed' : 'Unlist from Feed'}</span>
                  </button>

                  {listing.type !== 'thought' && (
                    <button
                      type="button"
                      disabled={isManagingOwnerPost}
                      onClick={() =>
                        handleOwnerStatusChange(listing.status === 'TAKEN' ? 'ACTIVE' : 'TAKEN')
                      }
                      className="px-3 py-1.5 rounded-xl bg-[#F2F5F9] hover:bg-gray-200 text-[#263445] border border-[#DDE3EA] text-xs font-bold transition cursor-pointer disabled:opacity-50"
                    >
                      {listing.status === 'TAKEN' ? 'Mark Available' : 'Mark Taken'}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isManagingOwnerPost}
                    onClick={handleOwnerDeletePost}
                    className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-bold transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            )}

            {/* UNAVAILABLE / UNLISTED / TAKEN ALERT BANNER */}
            {(listing.isUnavailable || listing.status === 'TAKEN' || listing.status === 'PAUSED') && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 flex items-center justify-between gap-3 animate-in fade-in">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-amber-200/80 flex items-center justify-center shrink-0">
                    <AlertCircle className="w-4 h-4 text-amber-800" />
                  </span>
                  <div>
                    <h4 className="text-xs sm:text-sm font-black">
                      {listing.status === 'PAUSED'
                        ? 'This listing has been unlisted by the owner'
                        : 'This listing is currently unavailable / taken'}
                    </h4>
                    <p className="text-[11px] text-amber-700">
                      {listing.status === 'PAUSED'
                        ? 'It is hidden from the public Live Feed until the poster re-lists it.'
                        : 'The owner or poster has marked this property as taken or closed.'}
                    </p>
                  </div>
                </div>
                <Link
                  href="/nepal/room-and-job"
                  className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0 transition"
                >
                  Explore Available
                </Link>
              </div>
            )}

            {/* Title & Core Details Card */}
            <div className="bg-[#FFFFFF] -mx-3 sm:mx-0 rounded-none sm:rounded-3xl border-y sm:border border-[#DDE3EA] p-4 sm:p-8 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <span className="text-xs font-bold text-[#FF8500] uppercase tracking-wider">
                  {listing.type === 'thought' ? '💬 Community Thought (Chautari)' : `Verified ${listing.type === 'room' ? 'Room' : 'Job'} Listing`}
                </span>
                
                <div className="flex items-center flex-wrap gap-1.5 sm:gap-2">
                  <button 
                    onClick={handleLike}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition ${
                      liked ? 'bg-red-50 border-red-200 text-red-500' : 'bg-[#F2F5F9] border-[#DDE3EA] text-[#263445]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${liked ? 'fill-red-500' : ''}`} />
                    <span>{likesCount}</span>
                  </button>

                  {/* Bookmark / Saves Count */}
                  <button 
                    onClick={() => {
                      if (!user) {
                        openAuthModal();
                        return;
                      }
                      const next = !isSaved;
                      setIsSaved(next);
                      setSavesCount((prev) => (next ? prev + 1 : Math.max(0, prev - 1)));
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                      isSaved ? 'bg-amber-50 border-amber-200 text-[#FF8500]' : 'bg-[#F2F5F9] border-[#DDE3EA] text-[#263445]'
                    }`}
                    title={isSaved ? 'Saved to bookmarks' : 'Save listing'}
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#FF8500] text-[#FF8500]' : ''}`} />
                    <span>{savesCount} saved</span>
                  </button>

                  {/* Comments / Q&A Modal Trigger */}
                  <button 
                    onClick={() => setIsQAModalOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#DDE3EA] bg-[#F2F5F9] hover:bg-[#E2E8F0] text-[#073B70] text-xs font-bold transition cursor-pointer"
                    title="View public questions & comments"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{qaList.length}</span>
                  </button>

                  <button 
                    onClick={handleShare}
                    className="p-2 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-[#263445] hover:text-[#073B70] transition"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>

                  <button 
                    onClick={() => {
                      if (!user) {
                        openAuthModal();
                        return;
                      }
                      setIsReportModalOpen(true);
                    }}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition cursor-pointer"
                    title="Report Listing"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Report</span>
                  </button>
                </div>
              </div>

              <h1 className="text-xl sm:text-2xl font-black text-[#263445] leading-snug">
                {listing.title}
              </h1>

              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4 text-[#FF8500] flex-shrink-0" />
                <span className="font-bold text-[#073B70]">{listing.area}, {listing.city}</span>
                {listing.landmark && <span>• Near {listing.landmark}</span>}
              </div>

              {/* Price Banner / Post Interaction Type */}
              <div className="p-3.5 sm:p-4 rounded-2xl bg-[#F2F5F9] border border-[#DDE3EA] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs text-gray-500 block">
                    {listing.type === 'thought'
                      ? 'Post Model'
                      : listing.type === 'room'
                      ? 'Monthly Rent'
                      : listing.pricePeriod === 'negotiable' && listing.price === 0
                      ? 'Compensation'
                      : listing.pricePeriod === 'negotiable'
                      ? 'Monthly Salary (Negotiable)'
                      : 'Monthly Salary'}
                  </span>
                  <div className="text-2xl font-black text-[#073B70] flex flex-wrap items-center gap-2">
                    {listing.type === 'thought' ? (
                      <span className="text-lg sm:text-xl font-black text-[#073B70]">Free Community Post</span>
                    ) : listing.type === 'job' && listing.pricePeriod === 'negotiable' ? (
                      listing.price > 0 ? (
                        <>
                          <span>
                            {formatPrice(listing.price, listing.city)}
                            <span className="text-xs text-gray-500 font-normal">/month</span>
                          </span>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-100 text-[#1E9E5A] border border-emerald-200">
                            Negotiable
                          </span>
                        </>
                      ) : (
                        <span className="text-lg sm:text-xl font-black text-[#073B70]">Salary Negotiable</span>
                      )
                    ) : listing.type === 'job' && listing.price === 0 ? (
                      <span className="text-lg sm:text-xl font-black text-[#073B70]">
                        {/intern/i.test(listing.jobType || '') ? 'Unpaid Intern' : 'Unpaid'}
                      </span>
                    ) : (
                      <>
                        {formatPrice(listing.price, listing.city)}
                        <span className="text-xs text-gray-500 font-normal">/{listing.pricePeriod || 'month'}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Service Charge Pill (Customer View) */}
                <div className="text-right">
                  <span className="text-[11px] text-gray-400 block font-bold uppercase">One-Time Service Fee</span>
                  {listing.commissionPercent === 0 ? (
                    <span className="inline-flex items-center gap-1 text-xs font-black text-[#1E9E5A] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                      <Check className="w-3.5 h-3.5 text-[#1E9E5A]" />
                      <span>0% Free</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-black text-[#073B70] bg-[#FF8500]/10 border border-[#FF8500]/30 px-2.5 py-1 rounded-lg">
                      <Coins className="w-4 h-4 text-[#FF8500]" />
                      <span>{listing.commissionPercent}% Fee ({formatPrice(listing.commissionAmount, listing.city)})</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Thought Content / Discussion Body */}
              {(listing.type === 'thought' || listing.thoughtContent) && (
                <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50/40 border border-blue-200 space-y-2">
                  <h3 className="text-xs font-bold text-[#073B70] uppercase tracking-wider flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-[#FF8500]" />
                    Community Thought &amp; Details
                  </h3>
                  <div className="text-sm sm:text-base text-[#263445] whitespace-pre-line leading-relaxed font-medium">
                    {listing.thoughtContent || listing.remarks || ''}
                  </div>
                </div>
              )}

              {/* Structured LinkedIn-style Job Overview, Experience, Qualification & Employer Card */}
              {listing.type === 'job' && (listing.requirements || listing.experience || listing.qualification || galleryImages.length === 0) && (() => {
                const jobSections = parseStructuredJobSections(listing.requirements);
                const expText = listing.experience || jobSections.experience;
                const qualText = listing.qualification || jobSections.qualification;
                const hasStructuredSections = Boolean(
                  expText ||
                  qualText ||
                  jobSections.aboutRole ||
                  jobSections.responsibilities ||
                  jobSections.skills ||
                  jobSections.benefits
                );
                const splitBulletLines = (raw: string) =>
                  raw
                    .split('\n')
                    .map((line) => line.replace(/^[•\-\*]\s*/, '').trim())
                    .filter(Boolean);
                const skillsList = jobSections.skills
                  ? jobSections.skills
                      .split(/[,\n]+/)
                      .map((s) => s.replace(/^[•\-\*]\s*/, '').trim())
                      .filter(Boolean)
                  : [];

                return (
                  <div id="job-requirements" className="pt-3 border-t border-[#F2F5F9] space-y-4 scroll-mt-24">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <h3 className="text-xs sm:text-sm font-black text-[#073B70] uppercase tracking-wider flex items-center gap-1.5">
                        <Briefcase className="w-4 h-4 text-[#FF8500]" />
                        <span>About the Job &amp; Qualifications</span>
                      </h3>
                      {listing.pricePeriod === 'negotiable' && (
                        <span className="text-[11px] font-black text-[#1E9E5A] bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                          Salary Negotiable
                        </span>
                      )}
                    </div>

                    {/* LinkedIn-style Quick Highlights Grid (Experience, Qualification, Mode, Openings) */}
                    {(expText || qualText || listing.workplaceType || listing.jobType) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {expText && (
                          <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-200/80 flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl bg-white border border-indigo-200 flex items-center justify-center shrink-0 text-indigo-700 shadow-2xs">
                              <Award className="w-4 h-4" />
                            </div>
                            <div>
                              <span className="text-[11px] font-bold uppercase tracking-wide text-indigo-700/80 block">
                                Experience Required
                              </span>
                              <span className="text-sm font-black text-[#263445]">{expText}</span>
                            </div>
                          </div>
                        )}
                        {qualText && (
                          <div className="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-200/80 flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl bg-white border border-purple-200 flex items-center justify-center shrink-0 text-purple-700 shadow-2xs">
                              <GraduationCap className="w-4 h-4" />
                            </div>
                            <div>
                              <span className="text-[11px] font-bold uppercase tracking-wide text-purple-700/80 block">
                                Minimum Qualification
                              </span>
                              <span className="text-sm font-black text-[#263445]">{qualText}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {hasStructuredSections ? (
                      <div className="space-y-4">
                        {jobSections.aboutRole && (
                          <div className="p-4 sm:p-5 rounded-2xl bg-[#F8FBFF] border border-[#CFE0F5] space-y-2">
                            <h4 className="text-xs font-black text-[#073B70] uppercase tracking-wider flex items-center gap-1.5">
                              <FileText className="w-4 h-4 text-[#FF8500]" />
                              <span>About the Role</span>
                            </h4>
                            <p className="text-xs sm:text-sm text-[#263445] whitespace-pre-line leading-relaxed font-medium">
                              {jobSections.aboutRole}
                            </p>
                          </div>
                        )}

                        {jobSections.responsibilities && (
                          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#DDE3EA] space-y-2.5">
                            <h4 className="text-xs font-black text-[#073B70] uppercase tracking-wider flex items-center gap-1.5">
                              <ListChecks className="w-4 h-4 text-[#FF8500]" />
                              <span>Key Responsibilities</span>
                            </h4>
                            <ul className="space-y-2">
                              {splitBulletLines(jobSections.responsibilities).map((item, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-[#263445] leading-relaxed">
                                  <Check className="w-4 h-4 text-[#1E9E5A] shrink-0 mt-0.5" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {skillsList.length > 0 && (
                          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#DDE3EA] space-y-2.5">
                            <h4 className="text-xs font-black text-[#073B70] uppercase tracking-wider flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 text-[#FF8500]" />
                              <span>Required Skills</span>
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {skillsList.map((skill, idx) => (
                                <span
                                  key={idx}
                                  className="px-3 py-1 rounded-full bg-[#F2F5F9] border border-[#DDE3EA] text-xs font-bold text-[#073B70]"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {jobSections.benefits && (
                          <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/50 border border-emerald-200 space-y-2">
                            <h4 className="text-xs font-black text-[#1E9E5A] uppercase tracking-wider flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 text-[#1E9E5A]" />
                              <span>Perks &amp; Benefits</span>
                            </h4>
                            <p className="text-xs sm:text-sm text-[#263445] whitespace-pre-line leading-relaxed font-medium">
                              {jobSections.benefits}
                            </p>
                          </div>
                        )}

                        {jobSections.additionalNotes && (
                          <div className="p-4 rounded-2xl bg-[#F8FBFF] border border-[#CFE0F5] text-xs sm:text-sm text-[#263445] font-medium space-y-1.5">
                            <h4 className="text-xs font-black text-[#073B70] uppercase tracking-wider">
                              Additional Job Details
                            </h4>
                            {renderFormattedRequirements(jobSections.additionalNotes)}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-4 rounded-2xl bg-[#F8FBFF] border border-[#CFE0F5] text-xs sm:text-sm text-[#263445] font-medium">
                        {listing.requirements ? (
                          renderFormattedRequirements(listing.requirements)
                        ) : (
                          <span className="text-gray-500 italic">
                            General {listing.category} opening. Contact the employer directly via WhatsApp or Call for specific requirements.
                          </span>
                        )}
                      </div>
                    )}

                    {/* Inline About the Employer / Company / Person Profile Card (reuses existing profile & verification) */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#F8FAFC] to-blue-50/40 border border-[#DDE3EA] space-y-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <h4 className="text-xs font-black text-[#073B70] uppercase tracking-wider flex items-center gap-1.5">
                          <Building2 className="w-4 h-4 text-[#FF8500]" />
                          <span>
                            {listing.posterType === 'agency' ? 'About the Company / Agency' : 'About the Employer / Poster'}
                          </span>
                        </h4>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black border ${
                            listing.posterType === 'agency'
                              ? 'bg-blue-50 text-[#073B70] border-blue-200'
                              : 'bg-gray-100 text-gray-700 border-gray-200'
                          }`}
                        >
                          <span>{listing.posterType === 'agency' ? 'Company / Agency [A]' : 'Individual Employer [P]'}</span>
                        </span>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 h-12 rounded-2xl bg-[#073B70] text-white flex items-center justify-center font-black text-lg overflow-hidden shrink-0 shadow-xs">
                            {listing.posterAvatar ? (
                              <img
                                src={listing.posterAvatar}
                                alt={listing.posterName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span>{listing.posterName.charAt(0)}</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-extrabold text-sm sm:text-base text-[#263445] truncate">
                                {listing.posterName}
                              </span>
                              {(listing.isBadgeVerified || listing.posterPlan === 'BUSINESS' || listing.isStudentVerified) && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-black bg-blue-50 text-[#073B70] border border-blue-200">
                                  <ShieldCheck className="w-3.5 h-3.5 text-[#1E9E5A]" />
                                  <span>Verified</span>
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500 mt-0.5">
                              ★ {averageRating} ({reviews.length} reviews) · {listing.dealsCompleted} deals closed
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 flex-wrap">
                          <FollowButton
                            targetUserId={listing.posterId}
                            targetName={listing.posterName}
                            initialIsFollowing={listing.isFollowingPoster}
                            initialFollowsYou={listing.isFollowedByPoster}
                            initialFollowersCount={listing.posterFollowersCount}
                            compact={false}
                          />
                          <button
                            type="button"
                            onClick={() => setIsSeeAllUserListingsOpen(true)}
                            className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#F2F7FF] border border-[#CFE0F5] text-xs font-bold text-[#073B70] transition shrink-0 cursor-pointer"
                          >
                            View all openings ({allUserListings.length}) &rarr;
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Facilities / Amenities (Rooms only, and only when at least 1 facility exists) */}
              {listing.type === 'room' && listing.facilities && listing.facilities.length > 0 && (
                <div className="pt-2">
                  <h3 className="text-xs font-bold text-[#263445] uppercase tracking-wider mb-2">
                    Included Facilities &amp; Amenities
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {listing.facilities.map((f) => (
                      <div 
                        key={f}
                        className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-xs font-semibold text-[#263445]"
                      >
                        <Check className="w-3.5 h-3.5 text-[#1E9E5A] flex-shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Owner's Remarks & Special Notes */}
              {listing.remarks && (
                <div className="pt-3 border-t border-[#F2F5F9] space-y-2">
                  <h3 className="text-xs font-bold text-[#263445] uppercase tracking-wider flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-[#FF8500]" />
                      Owner&apos;s Remarks &amp; Special Notes
                    </span>
                    {listing.hasAutoGeneratedPoster && (
                      <span className="text-[10px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-md">
                        Keyed Notes Poster
                      </span>
                    )}
                  </h3>
                  <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200 text-xs sm:text-sm text-[#263445] whitespace-pre-line leading-relaxed font-medium">
                    &ldquo;{listing.remarks}&rdquo;
                  </div>
                </div>
              )}

              {/* Extra Requirements block if a non-job listing has requirements */}
              {listing.type !== 'job' && listing.requirements && (
                <div id="job-requirements" className="pt-3 border-t border-[#F2F5F9] space-y-2 scroll-mt-24">
                  <h3 className="text-xs font-bold text-[#263445] uppercase tracking-wider flex items-center gap-1.5">
                    <Briefcase className="w-4 h-4 text-[#FF8500]" />
                    <span>Requirements &amp; Qualifications</span>
                  </h3>
                  <div className="p-4 rounded-2xl bg-[#F8FBFF] border border-[#CFE0F5] text-xs sm:text-sm text-[#263445] font-medium">
                    {renderFormattedRequirements(listing.requirements)}
                  </div>
                </div>
              )}

              {/* Who can rent / Job details */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 border-t border-[#F2F5F9] text-xs">
                {listing.whoCanRent && (
                  <div>
                    <span className="text-gray-400 block mb-0.5">Suitable For:</span>
                    <span className="font-bold text-[#073B70]">{listing.whoCanRent}</span>
                  </div>
                )}
                {listing.type === 'job' && listing.experience && (
                  <div>
                    <span className="text-gray-400 block mb-0.5">Experience:</span>
                    <span className="font-bold text-[#073B70]">{listing.experience}</span>
                  </div>
                )}
                {listing.type === 'job' && listing.qualification && (
                  <div>
                    <span className="text-gray-400 block mb-0.5">Qualification:</span>
                    <span className="font-bold text-[#073B70]">{listing.qualification}</span>
                  </div>
                )}
                {listing.type === 'job' && listing.workplaceType && (
                  <div>
                    <span className="text-gray-400 block mb-0.5">Workplace Mode:</span>
                    <span className="font-bold text-[#073B70]">{listing.workplaceType}</span>
                  </div>
                )}
                {listing.type === 'job' && (galleryImages.length === 0 || Boolean(listing.requirements) || (listing.vacancies && listing.vacancies > 1)) && (
                  <div>
                    <span className="text-gray-400 block mb-0.5">No. of Vacancies:</span>
                    <span className="font-bold text-[#073B70]">
                      {listing.vacancies || 1} {(listing.vacancies || 1) > 1 ? 'Openings' : 'Opening'}
                    </span>
                  </div>
                )}
                {(listing.is24Hours || listing.jobType) && (
                  <div>
                    <span className="text-gray-400 block mb-0.5">Duty / Employment Type:</span>
                    <span className="font-bold text-[#073B70]">
                      {listing.is24Hours ? '24 Hours Duty' : listing.jobType}
                    </span>
                  </div>
                )}
                {!listing.is24Hours && listing.workingHours && (
                  <div>
                    <span className="text-gray-400 block mb-0.5">Shift / Working Hours:</span>
                    <span className="font-bold text-[#073B70]">{listing.workingHours}</span>
                  </div>
                )}
                {listing.hasFoodAndShelter && (
                  <div>
                    <span className="text-gray-400 block mb-0.5">Meals &amp; Stay:</span>
                    <span className="font-bold text-[#1E9E5A]">
                      {listing.country === 'Nepal' ? 'Khana Basna Included' : 'Food & Lodge Included'}
                    </span>
                  </div>
                )}
                {listing.deadline && (
                  <div>
                    <span className="text-gray-400 block mb-0.5">Application Deadline:</span>
                    <span className="font-bold text-red-600">
                      {new Date(listing.deadline).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                )}
              </div>

            </div>

            {/* RATINGS & REVIEWS SECTION */}
            <div className="bg-[#FFFFFF] -mx-3 sm:mx-0 rounded-none sm:rounded-3xl border-y sm:border border-[#DDE3EA] p-4 sm:p-8 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F2F5F9] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                    <h3 className="text-base sm:text-lg font-black text-[#263445]">
                      Ratings &amp; Reviews
                    </h3>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Verified feedback from seekers who visited or contacted this poster.
                  </p>
                </div>

                <div className="flex items-center gap-2 bg-[#FFF8F0] border border-[#FF8500]/30 px-3 py-1.5 rounded-2xl self-start sm:self-auto">
                  <span className="text-lg font-black text-[#073B70]">{averageRating}</span>
                  <div className="flex items-center">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= Math.round(averageRating)
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-gray-500 font-semibold">
                    ({reviews.length})
                  </span>
                </div>
              </div>

              {/* Add a Review Form */}
              <form onSubmit={handleReviewSubmit} className="p-4 sm:p-5 rounded-2xl bg-[#F2F5F9] border border-[#DDE3EA] space-y-3">
                <span className="text-xs font-bold text-[#073B70] block">
                  Leave a Rating &amp; Review:
                </span>

                {/* Interactive Star Picker */}
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-gray-600 font-semibold mr-1">Your Rating:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setUserRating(star)}
                      className="p-1 cursor-pointer transition hover:scale-110"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= (hoverRating || userRating)
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-[#073B70] ml-2">
                    {userRating} / 5 Stars
                  </span>
                </div>

                {/* Review Textarea */}
                <div className="space-y-2">
                  <textarea
                    rows={2}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share your experience: deal transparency, quick response, actual condition..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DDE3EA] focus:border-[#073B70] text-xs sm:text-sm text-[#263445] outline-none font-medium leading-relaxed"
                  />
                  
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-gray-400">
                      Reviews help maintain community trust on RoomAndJob.
                    </span>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#073B70] hover:bg-[#052A50] text-white text-xs font-bold transition shadow-xs cursor-pointer"
                    >
                      Submit Review
                    </button>
                  </div>
                </div>

                {reviewSubmitted && (
                  <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#1E9E5A] flex items-center gap-1.5 animate-in fade-in">
                    <Check className="w-4 h-4" />
                    <span>Thank you! Your rating and review have been recorded.</span>
                  </div>
                )}
              </form>

              {/* Reviews List */}
              <div className="space-y-3 pt-1">
                {reviews.map((r) => (
                  <div 
                    key={r.id} 
                    className="p-4 rounded-2xl bg-white border border-[#DDE3EA] text-xs space-y-2 shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-[#073B70]/10 text-[#073B70] font-black flex items-center justify-center text-xs">
                          {r.author.charAt(0)}
                        </div>
                        <span className="font-bold text-[#263445]">{r.author}</span>
                        <div className="flex items-center">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3 h-3 ${
                                s <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-200'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <span className="text-[10px] text-gray-400">{r.createdAt}</span>
                    </div>
                    <p className="text-gray-700 leading-relaxed pl-9">{r.comment}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT 1 COL: Poster Card, Contact Unlock & Deal Escrow CTA */}
          <div className="space-y-6">

            {/* Poster Profile Card */}
            <div className="bg-[#FFFFFF] -mx-3 sm:mx-0 rounded-none sm:rounded-3xl border-y sm:border border-[#DDE3EA] p-4 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                  Posted By
                </span>
                <FollowButton
                  targetUserId={listing.posterId}
                  targetName={listing.posterName}
                  initialIsFollowing={listing.isFollowingPoster}
                  initialFollowsYou={listing.isFollowedByPoster}
                  initialFollowersCount={listing.posterFollowersCount}
                  compact
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsPosterPhotoLightboxOpen(true)}
                  title="Click to view full profile picture"
                  className="group relative w-12 h-12 rounded-2xl bg-[#073B70] text-white flex items-center justify-center font-black text-lg overflow-hidden hover:ring-2 hover:ring-[#FF8500] transition cursor-pointer shadow-xs shrink-0"
                >
                  {listing.posterAvatar ? (
                    <img 
                      src={listing.posterAvatar} 
                      alt={listing.posterName} 
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-200" 
                    />
                  ) : (
                    <span>{listing.posterName.charAt(0)}</span>
                  )}
                  <span className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                    <Eye className="w-4 h-4 text-white" />
                  </span>
                </button>
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-extrabold text-sm text-[#263445]">
                      {listing.posterName}
                    </span>
                    <span 
                      title={listing.posterType === 'agency' ? 'A = Agency / Broker: Commercial agent finding rooms/jobs for clients' : 'P = Person / Individual: Direct owner, flatmate, or employer'}
                      className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-black cursor-help ${
                        listing.posterType === 'agency'
                          ? 'bg-blue-100 text-[#073B70] border border-blue-200'
                          : 'bg-gray-100 text-gray-700 border border-gray-200'
                      }`}
                    >
                      {listing.posterType === 'agency' ? 'A' : 'P'}
                    </span>
                    {(listing.isBadgeVerified || listing.posterPlan === 'BUSINESS' || listing.isStudentVerified) && (
                      <span 
                        title={listing.posterType === 'agency' ? 'Official Verified Agency (VIP Premium Plan)' : 'Official Verified Identity (Government ID Checked)'}
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-black bg-blue-50 text-[#073B70] border border-blue-200 shadow-2xs"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-[#1E9E5A]" />
                        <span>Verified</span>
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-gray-500 block">
                    {listing.posterType === 'agency' ? 'Verified Agency / Broker [A]' : 'Individual Person / Poster [P]'}
                  </span>
                </div>
              </div>

              {/* Verification Info */}
              {(listing.isBadgeVerified || listing.posterPlan === 'BUSINESS') ? (
                <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#073B70]">
                    <ShieldCheck className="w-4 h-4 text-[#1E9E5A]" />
                    <span>Official Verified Poster (Premium VIP Status)</span>
                  </div>
                  <span className="text-[10px] text-gray-600 block">
                    {listing.posterType === 'agency' 
                      ? 'Official Business Registration & PAN verified commercial brokerage.' 
                      : 'Government Citizenship ID & legal identity verified by RoomAndJob.'}
                  </span>
                </div>
              ) : (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#073B70]">
                    <PhoneCall className="w-3.5 h-3.5 text-[#1E9E5A]" />
                    <span>Phone Number Verified (SMS OTP)</span>
                  </div>
                  <span className="text-[10px] text-gray-500 block">
                    Official Verified Badge requires Government Citizenship [P] or Company Registration [A] via VIP Premium Package.
                  </span>
                </div>
              )}

              <div className="flex justify-between items-center text-xs text-gray-600 pt-2 border-t border-[#F2F5F9]">
                <span>Rating: <strong className="text-[#073B70]">★ {averageRating}</strong> ({reviews.length})</span>
                <span>Deals: <strong className="text-[#073B70]">{listing.dealsCompleted} closed</strong></span>
              </div>

              {/* Quick Jump or Modal to Poster's Other Listings */}
              <button
                type="button"
                onClick={() => setIsSeeAllUserListingsOpen(true)}
                className="w-full py-2 bg-blue-50/70 hover:bg-blue-50 border border-blue-200 text-[#073B70] text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 text-center cursor-pointer"
              >
                <span>View all listings by this poster ({allUserListings.length}) &rarr;</span>
              </button>

              {/* Unlocked Contact Box with WhatsApp & Call */}
              {showContact ? (
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-2.5 animate-in fade-in">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-[#1E9E5A]">
                    <PhoneCall className="w-4 h-4" />
                    <span>Verified Poster Contact:</span>
                  </div>
                  <div className="text-base font-black font-mono text-[#073B70]">
                    {posterRawPhone || 'Number available via chat'}
                  </div>
                  {posterRawPhone ? (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      {whatsappUrl && (
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="py-2.5 bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold text-center text-xs rounded-xl transition flex items-center justify-center gap-1.5 shadow-2xs"
                        >
                          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                          </svg>
                          <span>WhatsApp</span>
                        </a>
                      )}
                      {callUrl && (
                        <a
                          href={callUrl}
                          className="py-2.5 bg-[#073B70] hover:bg-[#052A50] text-white font-bold text-center text-xs rounded-xl transition flex items-center justify-center gap-1.5 shadow-2xs"
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                          <span>Call Now</span>
                        </a>
                      )}
                    </div>
                  ) : null}
                </div>
              ) : (
                <button
                  onClick={() => {
                    if (!user) {
                      openAuthModal();
                      return;
                    }
                    setShowContact(true);
                  }}
                  className="w-full py-3 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                  </svg>
                  <span>Chat on WhatsApp / Contact Poster</span>
                </button>
              )}
            </div>

            {/* DIRECT DEAL & SERVICE CHARGE CTA */}
            {listing.commissionPercent === 0 ? (
              <div className="bg-gradient-to-br from-emerald-700 to-teal-800 rounded-3xl p-6 text-white shadow-md space-y-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-200 block">
                    Direct Deal • 0% Service Charge
                  </span>
                  <h3 className="text-lg font-black text-white mt-1">
                    0% Service Charge (Free Deal)
                  </h3>
                  <p className="text-xs text-emerald-100 mt-1 leading-relaxed">
                    This vacancy has 0% service charge. You can contact the verified poster directly via WhatsApp or Phone call without paying any mediator charge.
                  </p>
                </div>

                <div className="p-3 bg-white/10 rounded-2xl border border-white/20 text-xs flex items-center justify-between font-bold">
                  <span>Service Charge:</span>
                  <span className="text-emerald-200 text-sm">NPR 0 (Free)</span>
                </div>
              </div>
            ) : (
              <div className="bg-gradient-to-br from-[#073B70] to-[#0a4d92] rounded-3xl p-6 text-white shadow-md space-y-4">
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-[#FF8500]">
                    <Handshake className="w-3.5 h-3.5" />
                    <span>Direct Poster Service Charge</span>
                  </div>
                  <h3 className="text-lg font-black text-white mt-1">
                    Ready to take this {listing.type === 'room' ? 'room' : 'job'}?
                  </h3>
                  <p className="text-xs text-gray-200 mt-1 leading-relaxed">
                    Pay the {formatPrice(listing.commissionAmount, listing.city)} service charge directly to the poster ({listing.posterType === 'agency' ? 'Agency' : 'Person'}) upon physical inspection and confirming the lease/job contract. RoomAndJob is an intermediary platform and holds no funds.
                  </p>
                </div>

                <div className="p-3 bg-white/10 rounded-2xl border border-white/20 text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold">
                    <span>Service Charge ({listing.commissionPercent}%):</span>
                    <span className="text-[#FF8500]">{formatPrice(listing.commissionAmount, listing.city)}</span>
                  </div>
                  <div className="flex items-center justify-between text-gray-300 text-[11px]">
                    <span>Settlement Mode:</span>
                    <span>Direct to Poster (Cash / Bank QR)</span>
                  </div>
                  <div className="flex items-center justify-between text-gray-300 text-[11px]">
                    <span>Platform Holding:</span>
                    <span>Rs. 0 (Direct Settlement)</span>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-300 pt-1">
                  <Check className="w-3.5 h-3.5 text-[#1E9E5A]" />
                  <span>Pay service charge directly upon viewing</span>
                </div>
              </div>
            )}

          </div>

        </div>

        {/* =========================================================================
            SLIDER 1: LISTINGS FROM SAME USER (Horizontal Slider Cards)
           ========================================================================= */}
        {sameUserListings.length > 0 && (
          <div id="more-by-poster" className="mt-12 pt-8 border-t border-gray-200">
            <ListingSlider
              overline="LISTINGS FROM SAME USER"
              title={`More from ${listing.posterName}`}
              posterBadge={listing.posterType}
              countBadge={`${sameUserListings.length} Active`}
              actionText={`See All (${allUserListings.length})`}
              onActionClick={() => setIsSeeAllUserListingsOpen(true)}
              listings={sameUserListings}
            />
          </div>
        )}

        {/* =========================================================================
            SLIDER 2: SIMILAR LISTINGS BY LOCATION (Horizontal Slider Cards)
           ========================================================================= */}
        {similarLocationListings.length > 0 && (
          <div id="similar-location" className="mt-12 pt-8 border-t border-gray-200">
            <ListingSlider
              overline="EXPLORE RELATED OPTIONS"
              title={`Similar ${listing.type === 'room' ? 'Rooms & Flats' : 'Job Openings'} in ${listing.city}`}
              countBadge={`${similarLocationListings.length} Found`}
              actionText={`View All in ${listing.city}`}
              actionHref={`/?city=${encodeURIComponent(listing.city)}&tab=${listing.type}`}
              listings={similarLocationListings}
            />
          </div>
        )}

      </main>

      {/* MOBILE STICKY BOTTOM ACTION BAR */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DDE3EA] p-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] shadow-2xl flex items-center justify-between gap-3">
        <div>
          <span className="text-[10px] text-gray-500 block">
            {listing.type === 'room' ? 'Rent' : 'Salary'}
          </span>
          <div className="text-sm font-black text-[#073B70]">
            {formatPrice(listing.price, listing.city)}
            <span className="text-[10px] text-gray-500 font-normal">/{listing.pricePeriod || 'month'}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Action Button: WhatsApp in added number by user */}
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (!user) {
                  e.preventDefault();
                  openAuthModal();
                }
              }}
              className="px-2.5 sm:px-3 py-2 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
              title="Chat on WhatsApp"
            >
              <svg className="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 24 24">
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
              </svg>
              <span>WhatsApp</span>
            </a>
          ) : null}

          {/* Action Button: Call in added number by user */}
          {callUrl ? (
            <a
              href={callUrl}
              onClick={(e) => {
                if (!user) {
                  e.preventDefault();
                  openAuthModal();
                }
              }}
              className="px-2.5 sm:px-3 py-2 rounded-xl bg-[#073B70] hover:bg-[#052A50] text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
              title="Call Added Phone Number"
            >
              <PhoneCall className="w-3.5 h-3.5 shrink-0" />
              <span>Call</span>
            </a>
          ) : (
            <button
              onClick={() => {
                if (!user) {
                  openAuthModal();
                  return;
                }
                setShowContact(true);
              }}
              className="px-3 py-2 rounded-xl bg-[#073B70] text-white text-xs font-bold shadow-xs flex items-center gap-1"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Contact</span>
            </button>
          )}
        </div>
      </div>

      {/* REPORT LISTING MODAL */}
      {isReportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-md bg-white rounded-3xl border border-[#DDE3EA] shadow-2xl p-5 sm:p-8 animate-in fade-in zoom-in-95 max-h-[92vh] overflow-y-auto my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#F2F5F9]">
              <div className="flex items-center gap-2 text-red-600 font-bold text-base">
                <Flag className="w-4 h-4" />
                <span>Report Listing</span>
              </div>
              <button 
                onClick={() => setIsReportModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {reportSuccess ? (
              <div className="py-8 text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-[#1E9E5A] flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-sm text-[#073B70]">Report Submitted</h4>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Thank you for keeping RoomAndJob safe. Our verification team will review this listing within 2 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="space-y-4 pt-3">
                <p className="text-xs text-gray-500">
                  Why are you reporting <strong>{listing.title}</strong>?
                </p>

                <div className="space-y-1.5">
                  {[
                    'Room / Job is already taken or unavailable',
                    'Fake or misleading photos / specifications',
                    'Agency falsely posing as Individual [P]',
                    'Demanded undeclared offline commission or surprise fee',
                    'Suspicious broker or potential scam',
                    'Inappropriate or offensive content',
                  ].map((reason) => (
                    <label 
                      key={reason}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                        reportReason === reason 
                          ? 'bg-red-50 border-red-300 text-red-700 font-bold' 
                          : 'bg-[#F2F5F9] border-[#DDE3EA] text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <input
                        type="radio"
                        name="reportReason"
                        checked={reportReason === reason}
                        onChange={() => setReportReason(reason)}
                        className="accent-red-600"
                      />
                      <span>{reason}</span>
                    </label>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#263445] mb-1">
                    Additional Details <span className="text-gray-400 font-normal">(Optional)</span>
                  </label>
                  <textarea
                    rows={2}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="Provide any details to help our team verify..."
                    className="w-full px-3 py-2 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-xs text-[#263445] outline-none"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsReportModalOpen(false)}
                    className="flex-1 py-2.5 rounded-xl border border-[#DDE3EA] text-xs font-bold text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition shadow-xs cursor-pointer"
                  >
                    Submit Report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Mobile-First Full-Screen Ratio-Preserving Gallery Viewer */}
      <FullScreenPhotoViewer
        images={galleryImages}
        initialIndex={activePhotoIndex}
        title={listing.title}
        isOpen={isGalleryFullscreenOpen}
        onClose={() => setIsGalleryFullscreenOpen(false)}
      />

      {/* =========================================================================
          FULL POSTER PROFILE PICTURE & TRUST LIGHTBOX MODAL
         ========================================================================= */}
      {isPosterPhotoLightboxOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in overflow-y-auto"
          onClick={() => setIsPosterPhotoLightboxOpen(false)}
        >
          <div 
            className="bg-white rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl border border-[#DDE3EA] space-y-4 sm:space-y-5 animate-in zoom-in-95 text-center relative max-h-[92vh] overflow-y-auto my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsPosterPhotoLightboxOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            {/* High-Res Profile Photo */}
            <div className="relative w-32 h-32 mx-auto rounded-3xl bg-[#073B70] text-white flex items-center justify-center font-black text-4xl overflow-hidden shadow-lg border-4 border-[#F2F5F9]">
              {listing.posterAvatar ? (
                <img 
                  src={listing.posterAvatar} 
                  alt={listing.posterName} 
                  className="w-full h-full object-cover" 
                />
              ) : (
                <span>{listing.posterName.charAt(0)}</span>
              )}
            </div>

            {/* Poster Details */}
            <div className="space-y-1">
              <div className="flex items-center justify-center gap-1.5">
                <h3 className="font-black text-base text-[#263445]">{listing.posterName}</h3>
                <span 
                  title={listing.posterType === 'agency' ? 'A = Agency / Broker' : 'P = Person / Individual'}
                  className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-black ${
                    listing.posterType === 'agency'
                      ? 'bg-blue-100 text-[#073B70] border border-blue-200'
                      : 'bg-gray-100 text-gray-700 border border-gray-200'
                  }`}
                >
                  {listing.posterType === 'agency' ? 'A' : 'P'}
                </span>
              </div>
              <p className="text-xs text-gray-500">
                {listing.posterType === 'agency' ? 'Verified Agency / Broker Account [A]' : 'Individual Person / Direct Owner [P]'}
              </p>
            </div>

            {/* Badges & Trust Metrics */}
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-2 gap-2 text-left">
              <div>
                <span className="text-[10px] text-gray-400 block font-medium">Phone Status</span>
                <span className="text-xs font-bold text-[#1E9E5A] flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> SMS Verified
                </span>
              </div>
              <div>
                <span className="text-[10px] text-gray-400 block font-medium">Security</span>
                <span className="text-xs font-bold text-[#073B70] flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" /> 1-Mobile Tied
                </span>
              </div>
              <div>
                <span className="text-[10px] text-gray-400 block font-medium">Poster Rating</span>
                <span className="text-xs font-bold text-[#073B70]">
                  ★ {averageRating} ({reviews.length})
                </span>
              </div>
              <div>
                <span className="text-[10px] text-gray-400 block font-medium">Deals Closed</span>
                <span className="text-xs font-bold text-[#073B70]">
                  {listing.dealsCompleted} Confirmed
                </span>
              </div>
            </div>

            <button
              onClick={() => setIsPosterPhotoLightboxOpen(false)}
              className="w-full py-2.5 bg-[#073B70] hover:bg-[#062f59] text-white text-xs font-bold rounded-xl transition shadow-xs"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* =========================================================================
          SEE ALL LISTINGS BY THIS USER MODAL
         ========================================================================= */}
      {isSeeAllUserListingsOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in overflow-y-auto"
          onClick={() => setIsSeeAllUserListingsOpen(false)}
        >
          <div 
            className="bg-[#F2F5F9] rounded-3xl max-w-4xl w-full p-4 sm:p-7 shadow-2xl border border-[#DDE3EA] space-y-5 animate-in zoom-in-95 relative max-h-[92vh] overflow-y-auto my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-[#DDE3EA] pb-4 gap-3 bg-white p-4 sm:p-5 rounded-2xl shadow-2xs">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#073B70] text-white flex items-center justify-center font-black text-lg shrink-0 overflow-hidden shadow-xs">
                  {listing.posterAvatar ? (
                    <img src={listing.posterAvatar} alt={listing.posterName} className="w-full h-full object-cover" />
                  ) : (
                    listing.posterName.charAt(0)
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-lg sm:text-xl font-black text-[#073B70]">
                      {listing.posterName}
                    </h3>
                    <span 
                      title={listing.posterType === 'agency' ? 'A = Agency / Broker' : 'P = Person / Individual'}
                      className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-black ${
                        listing.posterType === 'agency'
                          ? 'bg-blue-100 text-[#073B70] border border-blue-200'
                          : 'bg-gray-100 text-gray-700 border border-gray-200'
                      }`}
                    >
                      {listing.posterType === 'agency' ? 'A' : 'P'}
                    </span>
                    <span className="text-xs font-bold bg-[#FF8500]/10 text-[#FF8500] px-2.5 py-0.5 rounded-full border border-[#FF8500]/20">
                      {allUserListings.length} Active Listings
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-500 mt-1 flex-wrap">
                    <span className="flex items-center gap-1 font-bold text-[#073B70]">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {averageRating}
                    </span>
                    <span>•</span>
                    <span>{listing.dealsCompleted} deals closed</span>
                    <span>•</span>
                    <span className="text-[#1E9E5A] font-bold flex items-center gap-0.5">
                      <Check className="w-3.5 h-3.5" /> Phone Verified
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsSeeAllUserListingsOpen(false)}
                className="p-1.5 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sub-header note */}
            <div className="flex items-center justify-between text-xs text-gray-500 px-1">
              <span>Showing all active flats, rooms &amp; openings by <strong>{listing.posterName}</strong></span>
              <span className="text-[#FF8500] font-bold">Direct Service Fee Model</span>
            </div>

            {/* Grid of All Listings by This Poster */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {allUserListings.map((userItem) => (
                <div key={userItem.id} className="relative">
                  {userItem.id === listing.id && (
                    <div className="absolute top-2 left-2 z-20 bg-[#073B70] text-white text-[10px] font-black px-2 py-0.5 rounded-md shadow-md">
                      Currently Viewing
                    </div>
                  )}
                  <ListingCard listing={userItem} />
                </div>
              ))}
            </div>

            {/* Modal Bottom Close */}
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setIsSeeAllUserListingsOpen(false)}
                className="px-6 py-2.5 rounded-xl bg-[#073B70] hover:bg-[#062f59] text-white text-xs font-bold transition shadow-xs cursor-pointer"
              >
                Close Showcase
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Comments / Q&A Modal Popup */}
      <ListingQAModal
        listing={listing}
        isOpen={isQAModalOpen}
        onClose={() => setIsQAModalOpen(false)}
        comments={qaList}
        onAddComment={handleAddComment}
        onReplyComment={handleReplyComment}
      />

    </div>
  );
}
