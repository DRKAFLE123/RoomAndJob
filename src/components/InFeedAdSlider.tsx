'use client';

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  PhoneCall,
  Truck,
  Sofa,
  Wifi,
  Bike,
  GraduationCap,
  Tag,
  Megaphone,
  ExternalLink,
} from 'lucide-react';
import { mockSponsoredBanners } from '@/data/sponsoredBanners';
import { getStoredPartners } from '@/data/partnersStore';
import { SponsoredBanner } from '@/types';

interface InFeedAdSliderProps {
  currentCountry: string;
  slotOffset?: number;
  fullBleedMobile?: boolean;
}

export const InFeedAdSlider: React.FC<InFeedAdSliderProps> = ({
  currentCountry,
  slotOffset = 0,
  fullBleedMobile = false,
}) => {
  const [allAds, setAllAds] = useState<SponsoredBanner[]>(mockSponsoredBanners);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAllAds(getStoredPartners());
    const handleUpdate = () => setAllAds(getStoredPartners());
    window.addEventListener('roomandjob_partners_updated', handleUpdate);
    return () => window.removeEventListener('roomandjob_partners_updated', handleUpdate);
  }, []);

  const ads = useMemo(() => {
    const filtered = allAds.filter(
      (ad) => ad.isActive && (ad.country === currentCountry || ad.country === 'Global')
    );
    if (filtered.length <= 1 || slotOffset === 0) return filtered;
    const shift = slotOffset % filtered.length;
    return [...filtered.slice(shift), ...filtered.slice(0, shift)];
  }, [allAds, currentCountry, slotOffset]);

  const scrollToSlide = useCallback((idx: number) => {
    if (!trackRef.current) return;
    const container = trackRef.current;
    const target = container.children[idx] as HTMLElement | undefined;
    if (target) {
      container.scrollTo({ left: target.offsetLeft - container.offsetLeft, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    setActiveIndex(0);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [currentCountry, slotOffset]);

  useEffect(() => {
    if (isPaused || ads.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % ads.length;
        scrollToSlide(next);
        return next;
      });
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused, ads.length, scrollToSlide]);

  if (ads.length === 0) return null;

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'moving':
        return <Truck className="w-4 h-4 text-white" />;
      case 'furniture':
        return <Sofa className="w-4 h-4 text-white" />;
      case 'internet':
        return <Wifi className="w-4 h-4 text-white" />;
      case 'scooter':
        return <Bike className="w-4 h-4 text-white" />;
      case 'training':
        return <GraduationCap className="w-4 h-4 text-white" />;
      default:
        return <Tag className="w-4 h-4 text-white" />;
    }
  };

  const handleAction = (ad: SponsoredBanner, method: 'whatsapp' | 'phone') => {
    const raw = method === 'whatsapp' ? ad.whatsappNumber : ad.phoneNumber;
    if (!raw) {
      setToastMsg(`Visit Partners page to connect with ${ad.partnerName}`);
      setTimeout(() => setToastMsg(null), 3000);
      return;
    }
    if (method === 'whatsapp') {
      const cleanPhone = raw.replace(/[^0-9]/g, '');
      window.open(
        `https://wa.me/${cleanPhone}?text=${encodeURIComponent(ad.prefilledMessage)}`,
        '_blank',
        'noopener,noreferrer'
      );
    } else {
      window.location.href = `tel:${raw}`;
    }
  };

  const handleScroll = () => {
    if (!trackRef.current) return;
    const container = trackRef.current;
    const width = container.clientWidth || 1;
    const idx = Math.round(container.scrollLeft / width);
    if (idx >= 0 && idx < ads.length && idx !== activeIndex) {
      setActiveIndex(idx);
    }
  };

  return (
    <div
      className={`bg-white shadow-xs overflow-hidden ${
        fullBleedMobile
          ? '-mx-3 sm:mx-0 rounded-none sm:rounded-3xl border-y sm:border border-[#DDE3EA]'
          : 'rounded-2xl sm:rounded-3xl border border-[#DDE3EA]'
      }`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      {/* Subtle Sponsored Header Bar */}
      <div className="px-4 py-2 bg-[#F8FAFC] border-b border-[#EEF2F6] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-gray-400">
          <Megaphone className="w-3 h-3 text-gray-400" />
          <span>Sponsored • Partner Offer</span>
        </div>
        <div className="flex items-center gap-2">
          {ads.length > 1 && (
            <span className="text-[10px] font-medium text-gray-400">
              {activeIndex + 1} / {ads.length}
            </span>
          )}
          <Link
            href="/partners"
            className="text-[11px] font-medium text-gray-500 hover:text-[#073B70] flex items-center gap-0.5 transition"
          >
            <span>Advertise</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </Link>
        </div>
      </div>

      {/* Horizontal Swipeable Slider */}
      <div className="relative">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto snap-x snap-mandatory scrollbar-none scroll-smooth"
        >
          {ads.map((ad) => (
            <div
              key={ad.id}
              className="w-full shrink-0 snap-center p-4 sm:p-5 text-white relative overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${ad.gradientFrom || '#073B70'} 0%, ${
                  ad.gradientTo || '#0B56A4'
                } 100%)`,
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[11px] font-bold">
                      {getCategoryIcon(ad.category)}
                      <span>{ad.badge}</span>
                    </span>
                    {ad.discountText && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FF8500] text-[#073B70] text-[10px] font-black shadow-2xs">
                        {ad.discountText}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base sm:text-lg font-black leading-snug tracking-tight pt-1">
                    {ad.title}
                  </h3>
                  <p className="text-xs text-blue-100/90 leading-relaxed line-clamp-2">
                    {ad.subtitle}
                  </p>
                  <div className="text-[11px] text-blue-200 font-semibold pt-0.5">
                    {ad.partnerName} • {ad.city || currentCountry}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => handleAction(ad, 'whatsapp')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#1fb959] text-white text-xs font-black shadow-sm transition active:scale-95 cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{ad.ctaText || 'Chat on WhatsApp'}</span>
                </button>
                {ad.phoneNumber && (
                  <button
                    type="button"
                    onClick={() => handleAction(ad, 'phone')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold transition cursor-pointer"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Carousel Arrows */}
        {ads.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => {
                const prev = (activeIndex - 1 + ads.length) % ads.length;
                setActiveIndex(prev);
                scrollToSlide(prev);
              }}
              aria-label="Previous ad"
              className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/35 hover:bg-black/60 text-white items-center justify-center transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                const next = (activeIndex + 1) % ads.length;
                setActiveIndex(next);
                scrollToSlide(next);
              }}
              aria-label="Next ad"
              className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/35 hover:bg-black/60 text-white items-center justify-center transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {/* Dot Indicators */}
      {ads.length > 1 && (
        <div className="px-4 py-2 bg-[#F8FAFC] border-t border-[#EEF2F6] flex items-center justify-center gap-1.5">
          {ads.map((ad, idx) => (
            <button
              key={ad.id}
              type="button"
              onClick={() => {
                setActiveIndex(idx);
                scrollToSlide(idx);
              }}
              aria-label={`Go to ad ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                activeIndex === idx ? 'w-5 bg-[#FF8500]' : 'w-1.5 bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      )}

      {toastMsg && (
        <div className="px-4 py-2 bg-amber-50 text-amber-900 text-[11px] font-bold text-center border-t border-amber-200">
          {toastMsg}
        </div>
      )}
    </div>
  );
};
