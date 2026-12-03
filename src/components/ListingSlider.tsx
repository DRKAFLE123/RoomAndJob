'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { Listing } from '@/types';
import { getListingDetailUrl } from '@/utils/seoUrl';
import { getOptimizedImageUrl, getPhotoFrameMode } from '@/lib/imageUtils';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  MapPin,
  Home,
  Store,
  Briefcase,
  Check,
  Clock,
  Users,
  AlertCircle,
} from 'lucide-react';

interface ListingSliderProps {
  id?: string;
  overline?: string;
  title: string;
  posterBadge?: 'person' | 'agency';
  countBadge?: string;
  actionText?: string;
  actionHref?: string;
  onActionClick?: () => void;
  listings: Listing[];
}

function formatSliderPrice(price: number, city: string, country?: string): string {
  if (
    ['Delhi NCR', 'Bengaluru', 'Mumbai', 'Pune', 'Hyderabad', 'Kolkata', 'Chandigarh'].includes(city) ||
    country === 'India'
  ) {
    return `₹${price.toLocaleString()}`;
  }
  if (['Seoul', 'Ansan', 'Suwon', 'Busan', 'Daegu'].includes(city) || country === 'South Korea') {
    return `₩${price.toLocaleString()}`;
  }
  if (['Tokyo', 'Osaka', 'Nagoya', 'Fukuoka', 'Yokohama'].includes(city) || country === 'Japan') {
    return `¥${price.toLocaleString()}`;
  }
  return `NPR ${price.toLocaleString()}`;
}

interface EqualSliderCardProps {
  item: Listing;
}

const EqualSliderCard: React.FC<EqualSliderCardProps> = ({ item }) => {
  const [imgRatio, setImgRatio] = useState<number | null>(null);
  const isJob = item.type === 'job';
  const uploadedImages = (item.images || []).filter(
    (src) =>
      Boolean(src) &&
      !src.startsWith('data:image/svg+xml') &&
      !(isJob && src.includes('images.unsplash.com'))
  );
  const firstSrc = uploadedImages[0] ? getOptimizedImageUrl(uploadedImages[0], 600) : '';
  const frameMode = isJob ? 'contain' : getPhotoFrameMode(imgRatio);
  const detailUrl = getListingDetailUrl(item);

  return (
    <article
      className={`w-[248px] sm:w-[272px] shrink-0 snap-start rounded-2xl border shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between overflow-hidden group ${
        isJob
          ? 'bg-[#F8FBFF] border-[#D4E2F4] hover:border-[#073B70]/40'
          : 'bg-white border-[#DDE3EA] hover:border-[#073B70]/40'
      }`}
    >
      {/* 1. FIXED EQUAL-HEIGHT STAGE (168px mobile / 182px desktop) */}
      <Link
        href={detailUrl}
        className="block relative w-full h-[168px] sm:h-[182px] bg-[#EDF2F7] overflow-hidden shrink-0 border-b border-[#EEF2F6]"
      >
        {(item.isUnavailable || item.status === 'TAKEN') && (
          <div className="absolute inset-0 bg-black/45 flex items-center justify-center z-20 pointer-events-none">
            <span className="px-2.5 py-1 rounded-full bg-red-600 text-white text-[10px] font-black uppercase flex items-center gap-1 shadow">
              <AlertCircle className="w-3 h-3" />
              <span>Taken</span>
            </span>
          </div>
        )}

        {firstSrc ? (
          /* ROOM / FLAT OR JOB VACANCY PHOTO SLIDER TOP: EQUAL HEIGHT WITH UNCROPPED FRAMING */
          <>
            {frameMode === 'contain' && (
              <img
                src={firstSrc}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover blur-lg scale-110 opacity-35 pointer-events-none select-none"
              />
            )}
            <img
              src={firstSrc}
              alt={item.title}
              draggable={false}
              loading="lazy"
              decoding="async"
              onLoad={(e) => {
                const el = e.currentTarget;
                if (el.naturalWidth && el.naturalHeight) {
                  const r = el.naturalWidth / el.naturalHeight;
                  setImgRatio((prev) => (prev === r ? prev : r));
                }
              }}
              className={
                frameMode === 'contain'
                  ? 'relative z-[1] w-full h-full object-contain p-1 select-none'
                  : 'relative z-[1] w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300 select-none'
              }
            />

            {/* Top-Left Category Pill */}
            <div className="absolute top-2 left-2 z-[2]">
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs ${
                  isJob
                    ? 'bg-[#EEF4FF]/95 text-[#073B70] border border-[#CFE0FC]'
                    : 'bg-[#073B70]/90 text-white'
                }`}
              >
                {isJob ? (
                  <Briefcase className="w-3 h-3 text-[#FF8500]" />
                ) : item.category === 'Shutter' ? (
                  <Store className="w-3 h-3" />
                ) : (
                  <Home className="w-3 h-3" />
                )}
                <span>{item.category}</span>
              </span>
            </div>

            {/* Top-Right Fee Pill */}
            <div className="absolute top-2 right-2 z-[2]">
              {item.commissionPercent === 0 ? (
                <span className="inline-flex items-center gap-0.5 bg-emerald-600/95 text-white text-[10px] font-black px-2 py-0.5 rounded-md shadow-xs">
                  <Check className="w-2.5 h-2.5" />
                  <span>0% Free</span>
                </span>
              ) : (
                <span className="bg-[#FF8500] text-[#073B70] text-[10px] font-black px-2 py-0.5 rounded-md shadow-xs">
                  {item.commissionPercent}% Fee
                </span>
              )}
            </div>
          </>
        ) : isJob ? (
          /* JOB SLIDER TOP (TEXT-BASED): LIGHT BRAND SURFACE (EQUAL HEIGHT) */
          <div className="w-full h-full p-3.5 text-[#1E293B] bg-[#F8FBFF] flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EEF4FF] text-[#073B70] border border-[#CFE0FC] text-[10px] font-extrabold uppercase truncate">
                <Briefcase className="w-3 h-3 text-[#FF8500] shrink-0" />
                <span className="truncate">{item.category}</span>
              </span>
              {item.commissionPercent === 0 ? (
                <span className="bg-emerald-50 border border-emerald-200 text-[#1E9E5A] text-[9px] font-black px-1.5 py-0.5 rounded-md shrink-0">
                  0% Free
                </span>
              ) : (
                <span className="bg-[#FFF4E5] border border-[#FF8500]/30 text-[#073B70] text-[9px] font-black px-1.5 py-0.5 rounded-md shrink-0">
                  {item.commissionPercent}% Fee
                </span>
              )}
            </div>

            <div className="bg-white border border-[#DCE6F5] rounded-xl p-2.5 my-1.5 flex-1 flex flex-col justify-between shadow-2xs">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#073B70] block">
                Job Vacancy
              </span>
              <span className="inline-flex items-center justify-between gap-1 text-xs font-bold text-[#073B70] mt-1">
                <span>See Requirements</span>
                <span className="text-[#FF8500] font-black">→</span>
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#073B70] overflow-hidden whitespace-nowrap">
              {item.is24Hours ? (
                <span className="inline-flex items-center gap-1 bg-white border border-[#DCE6F5] px-1.5 py-0.5 rounded">
                  <Clock className="w-2.5 h-2.5 text-[#FF8500]" />
                  24h Duty
                </span>
              ) : (
                item.jobType && (
                  <span className="bg-white border border-[#DCE6F5] px-1.5 py-0.5 rounded truncate">
                    {item.jobType}
                  </span>
                )
              )}
              <span className="inline-flex items-center gap-0.5 bg-white border border-[#DCE6F5] px-1.5 py-0.5 rounded shrink-0">
                <Users className="w-2.5 h-2.5 text-[#FF8500]" />
                <span>{item.vacancies || 1} {(item.vacancies || 1) > 1 ? 'Vacancies' : 'Vacancy'}</span>
              </span>
            </div>
          </div>
        ) : (
          /* ROOM WITHOUT PHOTOS: CLEAN BRIGHT NATIVE CARD (EQUAL HEIGHT) */
          <div className="w-full h-full p-3.5 text-[#1E293B] bg-gradient-to-br from-[#F8FAFC] via-[#FFFFFF] to-[#EEF2F7] flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FF8500] text-white text-[10px] font-black uppercase truncate">
                <Home className="w-3 h-3 shrink-0" />
                <span className="truncate">{item.category}</span>
              </span>
              {item.commissionPercent === 0 ? (
                <span className="bg-emerald-50 border border-emerald-200 text-[#1E9E5A] text-[9px] font-black px-1.5 py-0.5 rounded-md shrink-0">
                  0% Free
                </span>
              ) : (
                <span className="bg-[#FFF4E5] border border-[#FF8500]/30 text-[#073B70] text-[9px] font-black px-1.5 py-0.5 rounded-md shrink-0">
                  {item.commissionPercent}% Fee
                </span>
              )}
            </div>

            <p className="text-[11px] text-[#334155] leading-snug line-clamp-4 font-medium bg-white border border-[#E2E8F0] rounded-xl p-2.5 shadow-2xs">
              {item.remarks || item.description || `${item.category} available in ${item.area}, ${item.city}.`}
            </p>
          </div>
        )}
      </Link>

      {/* 2. EQUAL-SIZED CARD INFO BODY */}
      <div className="p-3 flex-1 flex flex-col justify-between gap-2">
        <div className="space-y-1.5">
          {/* Price Row */}
          <div className="flex items-baseline justify-between gap-1">
            {isJob && item.price === 0 ? (
              <span className="text-sm font-black text-[#073B70]">
                {/intern/i.test(item.jobType || '') ? 'Unpaid Intern' : 'Unpaid'}
              </span>
            ) : (
              <div className="inline-flex items-baseline gap-0.5">
                <span className="text-sm font-black text-[#073B70]">
                  {formatSliderPrice(item.price, item.city, item.country)}
                </span>
                <span className="text-[10px] text-gray-500 font-semibold">
                  /{item.pricePeriod || 'mo'}
                </span>
              </div>
            )}
            <span className="text-[9px] font-bold uppercase tracking-wide text-gray-400 shrink-0">
              {isJob ? 'Salary' : 'Rent'}
            </span>
          </div>

          {/* Uniform 2-Line Title Slot */}
          <Link href={detailUrl}>
            <h4 className="font-bold text-xs sm:text-[13px] text-[#263445] group-hover:text-[#073B70] transition-colors line-clamp-2 min-h-[2.25rem] leading-snug">
              {item.title}
            </h4>
          </Link>

          {/* Single-Line Area */}
          <div className="flex items-center gap-1 text-[11px] text-gray-500">
            <MapPin className="w-3 h-3 text-[#FF8500] shrink-0" />
            <span className="truncate font-medium">
              {item.area}, {item.city}
            </span>
          </div>
        </div>

        {/* Bottom Highlight & Action Row */}
        <div className="pt-2 border-t border-[#F2F5F9] flex items-center justify-between gap-2 text-[11px]">
          <span className="truncate text-gray-500 font-semibold max-w-[130px]">
            {isJob
              ? item.is24Hours
                ? '24 Hrs Duty'
                : item.workingHours || item.jobType || 'Open Role'
              : item.facilities?.[0] || item.whoCanRent || item.category}
          </span>
          <Link
            href={detailUrl}
            className="inline-flex items-center gap-0.5 font-black text-[#073B70] group-hover:text-[#FF8500] transition shrink-0"
          >
            <span>View</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </article>
  );
};

export const ListingSlider: React.FC<ListingSliderProps> = ({
  id,
  overline,
  title,
  posterBadge,
  countBadge,
  actionText,
  actionHref,
  onActionClick,
  listings,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);

  if (!listings || listings.length === 0) {
    return null;
  }

  const handleScrollLeft = () => {
    if (trackRef.current) {
      trackRef.current.scrollBy({ left: -290, behavior: 'smooth' });
    }
  };

  const handleScrollRight = () => {
    if (trackRef.current) {
      trackRef.current.scrollBy({ left: 290, behavior: 'smooth' });
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!trackRef.current) return;
    isDraggingRef.current = true;
    startXRef.current = e.pageX - trackRef.current.offsetLeft;
    scrollLeftRef.current = trackRef.current.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !trackRef.current) return;
    e.preventDefault();
    const x = e.pageX - trackRef.current.offsetLeft;
    const walk = (x - startXRef.current) * 1.4;
    trackRef.current.scrollLeft = scrollLeftRef.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    isDraggingRef.current = false;
  };

  return (
    <section id={id} className="space-y-3.5 scroll-mt-20">
      {/* Slider Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          {overline && (
            <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-[#FF8500] block">
              {overline}
            </span>
          )}
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            <h2 className="text-lg sm:text-2xl font-black text-[#073B70] leading-snug">
              {title}
            </h2>

            {posterBadge && (
              <span
                title={posterBadge === 'agency' ? 'A = Agency / Commercial Broker' : 'P = Person / Individual Owner'}
                className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-black cursor-help ${
                  posterBadge === 'agency'
                    ? 'bg-blue-100 text-[#073B70] border border-blue-200'
                    : 'bg-gray-100 text-gray-700 border border-gray-200'
                }`}
              >
                {posterBadge === 'agency' ? 'A' : 'P'}
              </span>
            )}

            {countBadge && (
              <span className="text-xs font-bold bg-[#FFFFFF] border border-[#DDE3EA] px-2.5 py-0.5 rounded-full text-[#073B70]">
                {countBadge}
              </span>
            )}
          </div>
        </div>

        {/* Right Action & Desktop Chevron Controls */}
        <div className="flex items-center gap-3 self-end sm:self-auto">
          {actionText &&
            (actionHref ? (
              <Link
                href={actionHref}
                className="text-xs font-bold text-[#073B70] hover:text-[#FF8500] transition flex items-center gap-1 group"
              >
                <span>{actionText}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={onActionClick}
                className="text-xs font-bold text-[#073B70] hover:text-[#FF8500] transition flex items-center gap-1 group cursor-pointer"
              >
                <span>{actionText}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            ))}

          {/* Desktop Arrow Controls */}
          <div className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-gray-200">
            <button
              type="button"
              onClick={handleScrollLeft}
              className="p-1.5 rounded-xl border border-[#DDE3EA] hover:border-[#073B70] text-gray-600 hover:text-[#073B70] hover:bg-[#F2F5F9] transition shadow-2xs cursor-pointer"
              title="Scroll left"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleScrollRight}
              className="p-1.5 rounded-xl border border-[#DDE3EA] hover:border-[#073B70] text-gray-600 hover:text-[#073B70] hover:bg-[#F2F5F9] transition shadow-2xs cursor-pointer"
              title="Scroll right"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Fast Native-Momentum Horizontal Track (no scroll-smooth CSS overriding finger swipe) */}
      <div
        ref={trackRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        className="flex items-stretch gap-3 sm:gap-4 overflow-x-auto scrollbar-none snap-x snap-proximity overscroll-x-contain py-1.5 -mx-3 px-3 sm:mx-0 sm:px-0 select-none will-change-scroll"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {listings.map((item) => (
          <EqualSliderCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
};
