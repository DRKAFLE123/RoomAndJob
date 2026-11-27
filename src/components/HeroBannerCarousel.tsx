'use client';

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { 
  Home,
  Briefcase,
  MessageSquare,
  PlusCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Tag,
  PhoneCall,
  MessageCircle,
  ExternalLink,
  Truck,
  Sofa,
  Wifi,
  Bike,
  GraduationCap,
  MapPin,
  Sparkles,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { mockSponsoredBanners } from '@/data/sponsoredBanners';
import { getStoredPartners } from '@/data/partnersStore';
import { SponsoredBanner } from '@/types';

interface HeroBannerCarouselProps {
  currentCountry: string;
  onPostClick: () => void;
  onSelectTab?: (tab: 'all' | 'room' | 'job' | 'thought') => void;
}

interface StoryCardItem {
  id: string;
  type: 'platform' | 'sponsor';
  category: string;
  badge: string;
  badgeColor: string;
  title: string;
  subtitle: string;
  gradient: string;
  glowColor: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  bullets: string[];
  primaryCta: string;
  onPrimaryClick: () => void;
  secondaryCta?: string;
  onSecondaryClick?: () => void;
}

export function HeroBannerCarousel({ currentCountry, onPostClick, onSelectTab }: HeroBannerCarouselProps) {
  const [activeStoryIndex, setActiveStoryIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [allAds, setAllAds] = useState<SponsoredBanner[]>(mockSponsoredBanners);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Sync with stored partners
  useEffect(() => {
    setAllAds(getStoredPartners());
    const handleUpdate = () => {
      setAllAds(getStoredPartners());
    };
    window.addEventListener('roomandjob_partners_updated', handleUpdate);
    return () => window.removeEventListener('roomandjob_partners_updated', handleUpdate);
  }, []);

  // Filter sponsor ads matching current country or global
  const countrySponsors = useMemo(() => {
    return allAds.filter(
      (ad) => ad.isActive && (ad.country === currentCountry || ad.country === 'Global')
    ).slice(0, 2); // Show up to 2 verified partner ads alongside 4 core story cards
  }, [allAds, currentCountry]);

  // Construct the unified 6-card Story Deck
  const storyCards = useMemo(() => {
    const cards: StoryCardItem[] = [
      // 1. ROOMS & FLATS
      {
        id: 'story-rooms',
        type: 'platform' as const,
        category: 'room' as const,
        badge: 'Direct Marketplace',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
        title: 'Find Room & Flat with Zero Hidden Cost',
        subtitle: `Direct connection with genuine property owners [P] & licensed agencies [A] in ${currentCountry}. 100% physical inspection first.`,
        gradient: 'from-[#073B70] via-[#094C90] to-[#0A5FA8]',
        glowColor: 'bg-blue-400/15',
        icon: Home,
        iconBg: 'bg-blue-500/20 text-[#FF8500]',
        bullets: ['Direct Deals', 'No Hidden Fees', 'Physical Inspection First'],
        primaryCta: 'Browse Rooms',
        onPrimaryClick: () => onSelectTab?.('room'),
        secondaryCta: 'Post Room',
        onSecondaryClick: onPostClick,
      },
      // 2. GET HIRED TODAY (JOB OPENINGS)
      {
        id: 'story-jobs',
        type: 'platform' as const,
        category: 'job' as const,
        badge: 'Direct Employers • Quick Hire',
        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
        title: 'Get Hired Today',
        subtitle: `Urgent openings for Baristas, Cooks, Office Staff, Tuition Teachers, and Delivery Riders in ${currentCountry}. Contact employers directly.`,
        gradient: 'from-[#172554] via-[#1E3A8A] to-[#1D4ED8]',
        glowColor: 'bg-indigo-400/15',
        icon: Briefcase,
        iconBg: 'bg-amber-500/20 text-amber-400',
        bullets: ['Direct Contact', 'Instant WhatsApp Apply', 'Zero Application Deposit'],
        primaryCta: 'Explore Jobs',
        onPrimaryClick: () => onSelectTab?.('job'),
        secondaryCta: 'Post Vacancy',
        onSecondaryClick: onPostClick,
      },
      // 3. COMMUNITY CHAUTARI
      {
        id: 'story-chautari',
        type: 'platform' as const,
        category: 'thought' as const,
        badge: 'Community Discussion',
        badgeColor: 'bg-teal-500/20 text-teal-300 border-teal-400/30',
        title: 'Community Chautari',
        subtitle: `Ask local area questions, get honest rental advice, seeker pitches, and report suspicious brokers before paying any advance.`,
        gradient: 'from-[#064E3B] via-[#047857] to-[#059669]',
        glowColor: 'bg-emerald-400/15',
        icon: MessageSquare,
        iconBg: 'bg-emerald-500/20 text-emerald-300',
        bullets: ['Local Area Realities', 'Rental Advice', 'Scam Warnings'],
        primaryCta: 'Join Chautari',
        onPrimaryClick: () => onSelectTab?.('thought'),
        secondaryCta: 'Share a Thought',
        onSecondaryClick: onPostClick,
      },
      // 4. POST ROOM, JOB OR THOUGHTS (POST & EARN)
      {
        id: 'story-post',
        type: 'platform' as const,
        category: 'post' as const,
        badge: 'Free 60-Second Setup',
        badgeColor: 'bg-white/20 text-white border-white/30',
        title: 'Post Room, Job or Thoughts',
        subtitle: `Got a vacant room, flat, urgent job opening, or looking for something? Post free in 60 seconds and reach thousands of verified seekers.`,
        gradient: 'from-[#C2410C] via-[#EA580C] to-[#F97316]',
        glowColor: 'bg-orange-300/20',
        icon: PlusCircle,
        iconBg: 'bg-white/25 text-white',
        bullets: ['Reach Verified Seekers', 'Direct WhatsApp Leads', '100% Free Listing'],
        primaryCta: 'Post & Earn',
        onPrimaryClick: onPostClick,
        secondaryCta: undefined,
        onSecondaryClick: undefined,
      },
    ];

    // Append dynamic country sponsor partner ads (Card 5 & 6)
    countrySponsors.forEach((ad) => {
      cards.push({
        id: `story-partner-${ad.id}`,
        type: 'sponsor' as const,
        category: ad.category as any,
        badge: `Sponsored Partner • ${ad.badge}`,
        badgeColor: 'bg-amber-400/25 text-amber-200 border-amber-300/40',
        title: ad.title,
        subtitle: ad.subtitle,
        gradient: `from-[${ad.gradientFrom}] to-[${ad.gradientTo}]`,
        glowColor: 'bg-blue-300/15',
        icon: ad.category === 'moving' ? Truck : ad.category === 'furniture' ? Sofa : Tag,
        iconBg: 'bg-white/20 text-white',
        bullets: [ad.partnerName, ad.discountText || 'Verified Partner', ad.city || currentCountry],
        primaryCta: ad.ctaText,
        onPrimaryClick: () => handleAdLeadClick(ad, 'whatsapp'),
        secondaryCta: 'Call Partner',
        onSecondaryClick: () => handleAdLeadClick(ad, 'phone'),
      });
    });

    return cards;
  }, [currentCountry, countrySponsors, onPostClick, onSelectTab]);

  const totalStories = storyCards.length;

  // Reset to 0 when country changes
  useEffect(() => {
    setActiveStoryIndex(0);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  }, [currentCountry]);

  // Auto-play timer: transitions every 6 seconds when not paused
  useEffect(() => {
    if (isPaused || totalStories <= 1) return;

    const timer = setInterval(() => {
      setActiveStoryIndex((prev) => {
        const next = (prev + 1) % totalStories;
        scrollToIndex(next);
        return next;
      });
    }, 6000);

    return () => clearInterval(timer);
  }, [isPaused, totalStories]);

  const scrollToIndex = useCallback((index: number) => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const cardElement = container.children[index] as HTMLElement;
    if (cardElement) {
      const leftPos = cardElement.offsetLeft - container.offsetLeft;
      container.scrollTo({ left: leftPos, behavior: 'smooth' });
    }
  }, []);

  const handleManualSelect = (index: number) => {
    setActiveStoryIndex(index);
    scrollToIndex(index);
  };

  const handleNext = () => {
    const next = (activeStoryIndex + 1) % totalStories;
    setActiveStoryIndex(next);
    scrollToIndex(next);
  };

  const handlePrev = () => {
    const prev = (activeStoryIndex - 1 + totalStories) % totalStories;
    setActiveStoryIndex(prev);
    scrollToIndex(prev);
  };

  // Sync activeStoryIndex based on native scroll position
  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const scrollLeft = container.scrollLeft;
    const cardWidth = container.children[0]?.clientWidth || 300;
    const newIndex = Math.round(scrollLeft / cardWidth);
    if (newIndex >= 0 && newIndex < totalStories && newIndex !== activeStoryIndex) {
      setActiveStoryIndex(newIndex);
    }
  };

  const handleAdLeadClick = (ad: SponsoredBanner, method: 'whatsapp' | 'phone') => {
    ad.clicksCount = (ad.clicksCount || 0) + 1;
    setToastMessage(`Connecting to ${ad.partnerName} via ${method === 'whatsapp' ? 'WhatsApp' : 'Phone'}...`);
    setTimeout(() => setToastMessage(null), 3500);

    if (method === 'whatsapp') {
      const cleanPhone = ad.whatsappNumber.replace(/[^0-9]/g, '');
      const encodedMsg = encodeURIComponent(ad.prefilledMessage);
      window.open(`https://wa.me/${cleanPhone}?text=${encodedMsg}`, '_blank');
    } else {
      window.open(`tel:${ad.phoneNumber}`, '_self');
    }
  };

  return (
    <section 
      aria-label="Marketplace Spotlight & Story Cards"
      className="relative mb-5 group/carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Toast alert for lead attribution */}
      {toastMessage && (
        <div className="absolute top-3 right-3 z-30 bg-[#073B70] text-white text-xs font-semibold px-3 py-2 rounded-xl shadow-lg border border-[#FF8500]/50 flex items-center gap-2 animate-bounce">
          <MessageCircle className="w-3.5 h-3.5 text-[#1E9E5A]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* =========================================================================
          INSTAGRAM/STORY-STYLE SEGMENTED PROGRESS DARS (Auto-advancing indicator)
         ========================================================================= */}
      <div className="flex items-center gap-1.5 px-1 sm:px-2 mb-2 sm:mb-2.5">
        {storyCards.map((card, idx) => {
          const isActive = activeStoryIndex === idx;
          const isPassed = activeStoryIndex > idx;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleManualSelect(idx)}
              className="flex-1 h-1.5 sm:h-2 rounded-full overflow-hidden bg-gray-200 hover:bg-gray-300 transition-all cursor-pointer relative"
              title={`View ${card.title}`}
              aria-label={`Story card ${idx + 1}: ${card.title}`}
            >
              <div 
                className={`h-full rounded-full transition-all duration-300 ${
                  isActive 
                    ? 'w-full bg-[#FF8500]' 
                    : isPassed 
                    ? 'w-full bg-[#073B70]/80' 
                    : 'w-0'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* =========================================================================
          DESKTOP SLIDER CONTROLS (Floating Prev / Next Buttons)
         ========================================================================= */}
      {totalStories > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            className="hidden md:flex absolute -left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 shadow-md border border-gray-200 items-center justify-center text-[#073B70] hover:bg-white hover:scale-105 transition-all z-20 cursor-pointer active:scale-95"
            title="Previous story"
            aria-label="Previous story card"
          >
            <ChevronLeft className="w-5 h-5 text-[#073B70]" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 shadow-md border border-gray-200 items-center justify-center text-[#073B70] hover:bg-white hover:scale-105 transition-all z-20 cursor-pointer active:scale-95"
            title="Next story"
            aria-label="Next story card"
          >
            <ChevronRight className="w-5 h-5 text-[#073B70]" />
          </button>
        </>
      )}

      {/* =========================================================================
          SWIPEABLE STORY-CARDS CONTAINER
          Mobile: w-[84vw] with snap-x so the next card peeks inviting swipe
          Desktop: Smooth full-width spotlight cards with interactive actions
         ========================================================================= */}
      <div 
        ref={scrollContainerRef}
        onScroll={handleScroll}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        className="flex gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-none pb-1 pt-0.5 px-0.5 touch-pan-x scroll-smooth"
      >
        {storyCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className={`w-[85vw] xs:w-[82vw] sm:w-[94%] md:w-full flex-shrink-0 snap-center rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-7 text-white relative overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between min-h-[220px] sm:min-h-[230px] md:min-h-[240px] bg-gradient-to-r ${card.gradient}`}
            >
              {/* Subtle ambient lighting blob */}
              <div className={`absolute top-0 right-1/4 w-60 h-60 rounded-full blur-3xl pointer-events-none ${card.glowColor}`} />
              <div className="absolute -bottom-10 right-0 w-72 h-72 rounded-full blur-3xl pointer-events-none bg-black/15" />

              {/* CARD TOP ROW: Badge + Category Icon */}
              <div className="relative z-10 flex items-center justify-between gap-2 mb-2 sm:mb-2.5">
                <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold border backdrop-blur-xs ${card.badgeColor}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                  <span>{card.badge}</span>
                </div>

                <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 shadow-2xs border border-white/20 ${card.iconBg}`}>
                  <Icon className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                </div>
              </div>

              {/* CARD MIDDLE: Punchy Headline & Description */}
              <div className="relative z-10 space-y-1.5 sm:space-y-2">
                <h2 className="text-lg sm:text-2xl md:text-3xl font-black tracking-tight leading-tight text-white drop-shadow-xs">
                  {card.title}
                </h2>
                <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-medium line-clamp-2 max-w-2xl">
                  {card.subtitle}
                </p>

                {/* Highlight Checkmark Bullets */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[11px] sm:text-xs text-white/85 font-medium">
                  {card.bullets.map((bullet) => (
                    <span key={bullet} className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                      <span>{bullet}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* CARD BOTTOM: Interactive Action Buttons */}
              <div className="relative z-10 pt-3 sm:pt-4 flex flex-wrap items-center gap-2 sm:gap-3">
                {/* Primary CTA */}
                <button
                  type="button"
                  onClick={card.onPrimaryClick}
                  className="inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-white text-[#073B70] hover:bg-blue-50 font-black text-xs sm:text-sm shadow-md transition transform active:scale-95 cursor-pointer"
                >
                  {card.type === 'sponsor' ? (
                    <MessageCircle className="w-4 h-4 text-[#1E9E5A] fill-[#1E9E5A]" />
                  ) : card.category === 'post' ? (
                    <PlusCircle className="w-4 h-4 text-[#FF8500]" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-[#FF8500]" />
                  )}
                  <span>{card.primaryCta}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#073B70]" />
                </button>

                {/* Secondary CTA (If present) */}
                {card.secondaryCta && card.onSecondaryClick && (
                  <button
                    type="button"
                    onClick={card.onSecondaryClick}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white font-bold text-xs sm:text-sm transition transform active:scale-95 cursor-pointer backdrop-blur-xs"
                  >
                    {card.type === 'sponsor' ? (
                      <PhoneCall className="w-3.5 h-3.5 text-amber-300" />
                    ) : (
                      <PlusCircle className="w-3.5 h-3.5 text-white" />
                    )}
                    <span>{card.secondaryCta}</span>
                  </button>
                )}

                {/* Counter / Page Pill */}
                <span className="ml-auto text-[10px] sm:text-xs font-bold text-white/70 bg-black/25 px-2 py-0.5 rounded-full border border-white/15">
                  {idx + 1} / {totalStories}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
