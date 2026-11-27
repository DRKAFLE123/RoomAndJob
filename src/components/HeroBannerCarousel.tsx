'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  ShieldCheck, 
  Coins, 
  ArrowRight, 
  Lock, 
  MessageCircle, 
  PhoneCall, 
  ChevronLeft, 
  ChevronRight, 
  Truck, 
  Sofa, 
  Wifi, 
  Bike, 
  GraduationCap, 
  Tag, 
  MapPin, 
  ExternalLink,
  Home,
  Briefcase,
  MessageSquare,
  CheckCircle2,
  PlusCircle
} from 'lucide-react';
import { mockSponsoredBanners } from '@/data/sponsoredBanners';
import { getStoredPartners } from '@/data/partnersStore';
import { SponsoredBanner } from '@/types';

interface HeroBannerCarouselProps {
  currentCountry: string;
  onPostClick: () => void;
  onSelectTab?: (tab: 'all' | 'room' | 'job' | 'thought') => void;
}

export function HeroBannerCarousel({ currentCountry, onPostClick, onSelectTab }: HeroBannerCarouselProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [allAds, setAllAds] = useState<SponsoredBanner[]>(mockSponsoredBanners);

  // Sync with stored partners
  useEffect(() => {
    setAllAds(getStoredPartners());
    const handleUpdate = () => {
      setAllAds(getStoredPartners());
    };
    window.addEventListener('roomandjob_partners_updated', handleUpdate);
    return () => window.removeEventListener('roomandjob_partners_updated', handleUpdate);
  }, []);

  // Filter ads matching current country or global
  const activeAds = useMemo(() => {
    return allAds.filter(
      (ad) => ad.isActive && (ad.country === currentCountry || ad.country === 'Global')
    );
  }, [allAds, currentCountry]);

  // Total slides: Slide 0 is Brand Banner + 1 slide per active sponsor ad
  const totalSlides = 1 + activeAds.length;

  // Reset to slide 0 when country changes
  useEffect(() => {
    setCurrentSlide(0);
  }, [currentCountry]);

  // Auto-play timer (rotate every 6 seconds if not hovered/paused)
  useEffect(() => {
    if (isPaused || totalSlides <= 1) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % totalSlides);
    }, 6000);

    return () => clearInterval(timer);
  }, [isPaused, totalSlides]);

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  };

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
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

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'moving':
        return <Truck className="w-3.5 h-3.5" />;
      case 'furniture':
        return <Sofa className="w-3.5 h-3.5" />;
      case 'internet':
        return <Wifi className="w-3.5 h-3.5" />;
      case 'scooter':
        return <Bike className="w-3.5 h-3.5" />;
      case 'training':
        return <GraduationCap className="w-3.5 h-3.5" />;
      default:
        return <Tag className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div 
      className="relative mb-5"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      {/* Toast alert for lead attribution */}
      {toastMessage && (
        <div className="absolute top-3 right-3 z-30 bg-[#073B70] text-white text-xs font-semibold px-3 py-2 rounded-xl shadow-lg border border-[#FF8500]/50 flex items-center gap-2 animate-bounce">
          <MessageCircle className="w-3.5 h-3.5 text-[#1E9E5A]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Container */}
      <div className="overflow-hidden rounded-2xl sm:rounded-3xl shadow-sm border border-gray-100">
        <div 
          className="flex transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {/* SLIDE 0: Official RoomAndJob Brand Hero */}
          <div className="min-w-full flex-shrink-0 bg-gradient-to-r from-[#073B70] via-[#094888] to-[#0d59a8] p-5 sm:p-7 md:p-8 text-white relative overflow-hidden">
            {/* Ambient Background Glows */}
            <div className="absolute top-0 right-1/4 w-72 h-72 bg-[#FF8500]/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-10 right-0 w-80 h-80 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              
              {/* LEFT COLUMN: Punchy Value Proposition & CTAs */}
              <div className="lg:col-span-7 space-y-3 sm:space-y-3.5">
                
                {/* Overline Badge */}
                <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold text-white shadow-xs">
                  <span className="w-2 h-2 rounded-full bg-[#1E9E5A] animate-pulse" />
                  <span className="text-[#FF8500] font-black">Direct Marketplace</span>
                  <span className="text-gray-300">•</span>
                  <span>Persons [P] &amp; Agencies [A] in {currentCountry}</span>
                </div>

                {/* Main Headline */}
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-[1.15] text-white">
                  Find Room and Job with{' '}
                  <span className="text-[#FF8500] block sm:inline">
                    Zero Hidden cost.
                  </span>
                </h1>

                {/* Subtitle */}
                <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed max-w-xl font-medium">
                  Connect directly with genuine property owners [P], licensed agencies [A], and direct employers. Inspect in person, agree on stated service charges, and enjoy 100% free community discussions.
                </p>

                {/* Dual Action CTAs */}
                <div className="pt-1 flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <button 
                    onClick={onPostClick}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#FF5500] hover:from-[#e66a00] hover:to-[#e64a00] text-white font-black text-xs sm:text-sm shadow-md transition transform active:scale-95 cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4 text-white" />
                    <span>Post Room, Job or Thought</span>
                    <ArrowRight className="w-4 h-4 text-white" />
                  </button>

                  {onSelectTab && (
                    <button
                      type="button"
                      onClick={() => onSelectTab('thought')}
                      className="hidden sm:flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-xs transition cursor-pointer backdrop-blur-xs"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-[#1E9E5A]" />
                      <span>Community Chautari</span>
                    </button>
                  )}
                </div>

                {/* Trust Highlights Checklist */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[11px] text-blue-200/80 font-medium">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1E9E5A]" />
                    <span>Direct Deals</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1E9E5A]" />
                    <span>Free to Browse</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1E9E5A]" />
                    <span>Physical Inspection First</span>
                  </span>
                </div>

              </div>

              {/* RIGHT COLUMN: 3 Interactive Glassmorphism Pillar Cards */}
              <div className="lg:col-span-5 grid grid-cols-3 lg:grid-cols-1 gap-2 sm:gap-2.5 pt-2 lg:pt-0">
                
                {/* 1. ROOMS CARD */}
                <button
                  type="button"
                  onClick={() => onSelectTab && onSelectTab('room')}
                  className="w-full p-2 sm:p-3.5 rounded-xl sm:rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 hover:border-white/40 text-center sm:text-left transition-all duration-200 backdrop-blur-md flex flex-col sm:flex-row items-center justify-center sm:justify-between group shadow-2xs cursor-pointer"
                >
                  <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 min-w-0">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#073B70] text-[#FF8500] border border-white/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-xs">
                      <Home className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF8500]" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-extrabold text-xs sm:text-sm lg:text-base text-white block truncate">
                        Rooms &amp; Flats
                      </span>
                      <span className="text-[11px] text-blue-200/90 hidden sm:block leading-tight mt-0.5 truncate">
                        Single rooms, 1/2/3BHK flats, shutters &amp; hostels
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-blue-200 group-hover:text-white group-hover:translate-x-0.5 transition shrink-0 hidden lg:block ml-1" />
                </button>

                {/* 2. JOBS CARD */}
                <button
                  type="button"
                  onClick={() => onSelectTab && onSelectTab('job')}
                  className="w-full p-2 sm:p-3.5 rounded-xl sm:rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 hover:border-white/40 text-center sm:text-left transition-all duration-200 backdrop-blur-md flex flex-col sm:flex-row items-center justify-center sm:justify-between group shadow-2xs cursor-pointer"
                >
                  <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 min-w-0">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#073B70] text-[#FF8500] border border-white/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-xs">
                      <Briefcase className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF8500]" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-extrabold text-xs sm:text-sm lg:text-base text-white block truncate">
                        Job Openings
                      </span>
                      <span className="text-[11px] text-blue-200/90 hidden sm:block leading-tight mt-0.5 truncate">
                        Baristas, chefs, tuition teachers, riders &amp; office staff
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-blue-200 group-hover:text-white group-hover:translate-x-0.5 transition shrink-0 hidden lg:block ml-1" />
                </button>

                {/* 3. COMMUNITY THOUGHTS (CHAUTARI) CARD */}
                <button
                  type="button"
                  onClick={() => onSelectTab && onSelectTab('thought')}
                  className="w-full p-2 sm:p-3.5 rounded-xl sm:rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 hover:border-white/40 text-center sm:text-left transition-all duration-200 backdrop-blur-md flex flex-col sm:flex-row items-center justify-center sm:justify-between group shadow-2xs cursor-pointer"
                >
                  <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 min-w-0">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#1E9E5A]/20 text-[#1E9E5A] border border-[#1E9E5A]/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-xs">
                      <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 text-[#1E9E5A]" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-extrabold text-xs sm:text-sm lg:text-base text-white block truncate">
                        Chautari
                      </span>
                      <span className="text-[11px] text-blue-200/90 hidden sm:block leading-tight mt-0.5 truncate">
                        Local area Q&amp;A, seeker pitches &amp; scam warnings
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-blue-200 group-hover:text-white group-hover:translate-x-0.5 transition shrink-0 hidden lg:block ml-1" />
                </button>

              </div>

            </div>

          </div>

          {/* SLIDES 1..N: Geo-Targeted Sponsored Partner Ads */}
          {activeAds.map((ad, idx) => (
            <div 
              key={ad.id}
              className="min-w-full flex-shrink-0 p-5 sm:p-8 text-white relative overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${ad.gradientFrom} 0%, ${ad.gradientTo} 100%)`
              }}
            >
              <div className="relative z-10 max-w-2xl">
                {/* Header Pills */}
                <div className="flex flex-wrap items-center gap-2 mb-2.5 sm:mb-3">
                  <div className="inline-flex items-center gap-1 bg-gradient-to-r from-[#FF7A00] to-[#FF5500] text-white px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-black tracking-wide uppercase shadow-xs">
                    <Tag className="w-3 h-3 text-white" />
                    <span>Sponsored Partner</span>
                  </div>
                  <div className="inline-flex items-center gap-1 bg-white/15 border border-white/20 text-white px-2.5 py-0.5 rounded-full text-[11px] font-bold">
                    {getCategoryIcon(ad.category)}
                    <span>{ad.badge}</span>
                  </div>
                  {ad.city && (
                    <div className="hidden sm:inline-flex items-center gap-1 text-[11px] text-gray-300">
                      <MapPin className="w-3 h-3 text-[#FF8500]" />
                      <span>{ad.city}</span>
                    </div>
                  )}
                </div>

                {/* Advertiser Headline */}
                <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight leading-tight text-white">
                  {ad.title}
                </h2>
                
                {/* Subtitle description */}
                <p className="mt-2 text-xs sm:text-sm text-gray-200 leading-relaxed max-w-lg">
                  {ad.subtitle}
                </p>

                {/* Partner and Special Offer */}
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <span className="text-xs font-semibold text-gray-300">
                    By <strong className="text-white underline decoration-[#FF8500]">{ad.partnerName}</strong>
                  </span>
                  {ad.discountText && (
                    <span className="inline-flex items-center gap-1 bg-[#1E9E5A]/20 border border-[#1E9E5A]/50 text-[#1E9E5A] px-2 py-0.5 rounded-lg text-[11px] font-bold">
                      <Tag className="w-3 h-3" />
                      <span>{ad.discountText}</span>
                    </span>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="mt-4 sm:mt-5 flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <button 
                    onClick={() => handleAdLeadClick(ad, 'whatsapp')}
                    className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-[#1E9E5A] hover:bg-[#188349] text-white font-extrabold text-xs sm:text-sm shadow-md transition transform active:scale-95"
                  >
                    <MessageCircle className="w-4 h-4 text-white fill-white" />
                    <span>{ad.ctaText}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                  </button>

                  <button 
                    onClick={() => handleAdLeadClick(ad, 'phone')}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white font-bold text-xs sm:text-sm transition transform active:scale-95"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-[#FF8500]" />
                    <span>Call Partner</span>
                  </button>

                  <span className="text-[10px] text-gray-300 hidden md:inline-block">
                    Verified local service for RoomAndJob tenants
                  </span>
                </div>
              </div>

              {/* Decorative category background */}
              <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
                {ad.category === 'moving' && <Truck className="w-64 h-64 sm:w-80 sm:h-80 text-white" />}
                {ad.category === 'furniture' && <Sofa className="w-64 h-64 sm:w-80 sm:h-80 text-white" />}
                {ad.category === 'scooter' && <Bike className="w-64 h-64 sm:w-80 sm:h-80 text-white" />}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Slide Navigation Controls */}
      {totalSlides > 1 && (
        <>
          {/* Arrow Buttons (Desktop) */}
          <button 
            onClick={handlePrev}
            className="hidden md:flex absolute -left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white shadow-md border border-gray-200 items-center justify-center text-[#073B70] hover:bg-gray-50 transition z-20"
            title="Previous slide"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button 
            onClick={handleNext}
            className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white shadow-md border border-gray-200 items-center justify-center text-[#073B70] hover:bg-gray-50 transition z-20"
            title="Next slide"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Dots Indicator */}
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-black/30 backdrop-blur-sm px-2.5 py-1 rounded-full">
            {Array.from({ length: totalSlides }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`transition-all rounded-full ${
                  currentSlide === idx 
                    ? 'w-5 h-2 bg-[#FF8500]' 
                    : 'w-2 h-2 bg-white/60 hover:bg-white'
                }`}
                title={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
