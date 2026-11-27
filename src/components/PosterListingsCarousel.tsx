'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Listing } from '@/types';
import { MOCK_LISTINGS } from '@/data/mockListings';
import { getListingDetailUrl } from '@/utils/seoUrl';
import { 
  ChevronLeft, 
  ChevronRight, 
  MapPin, 
  Coins, 
  Check, 
  Star, 
  Home, 
  Briefcase, 
  Store,
  ArrowRight
} from 'lucide-react';

interface PosterListingsCarouselProps {
  posterName: string;
  posterType?: 'person' | 'agency';
  posterPhone?: string;
  posterAvatar?: string;
  posterRating?: number;
  dealsCompleted?: number;
  currentListingId?: string;
  allListings?: Listing[];
}

export const PosterListingsCarousel: React.FC<PosterListingsCarouselProps> = ({
  posterName,
  posterType = 'person',
  posterAvatar,
  posterRating = 5.0,
  dealsCompleted = 0,
  currentListingId,
  allListings = MOCK_LISTINGS,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Filter listings by this poster, excluding current viewed listing if on detail page
  const posterListings = React.useMemo(() => {
    return allListings.filter(
      (l) =>
        l.posterName.toLowerCase().trim() === posterName.toLowerCase().trim() &&
        (!currentListingId || l.id !== currentListingId)
    );
  }, [allListings, posterName, currentListingId]);

  if (posterListings.length === 0) {
    return null; // Don't render empty section if poster only has 1 listing
  }

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -300, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 300, behavior: 'smooth' });
    }
  };

  const formatPrice = (price: number, city: string) => {
    if (['Delhi NCR', 'Bengaluru', 'Mumbai', 'Pune', 'Hyderabad', 'Kolkata', 'Chandigarh'].includes(city)) return `₹${price.toLocaleString()}`;
    if (city === 'Seoul') return `₩${price.toLocaleString()}`;
    if (city === 'Tokyo') return `¥${price.toLocaleString()}`;
    return `NPR ${price.toLocaleString()}`;
  };

  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const [toggledItemFee, setToggledItemFee] = useState<string | null>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    isDraggingRef.current = true;
    startXRef.current = e.pageX - scrollRef.current.offsetLeft;
    scrollLeftRef.current = scrollRef.current.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startXRef.current) * 1.5;
    scrollRef.current.scrollLeft = scrollLeftRef.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    isDraggingRef.current = false;
  };

  return (
    <div className="bg-white rounded-3xl border border-[#DDE3EA] p-4 sm:p-6 shadow-xs space-y-4">
      
      {/* Header with Poster Details & Desktop Arrow Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F2F5F9] pb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#073B70] text-white flex items-center justify-center font-black text-sm shrink-0 overflow-hidden shadow-2xs">
            {posterAvatar ? (
              <img src={posterAvatar} alt={posterName} className="w-full h-full object-cover" />
            ) : (
              posterName.charAt(0)
            )}
          </div>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                More by this poster
              </span>
              <span 
                title={posterType === 'agency' ? 'A = Agency / Commercial Broker' : 'P = Person / Individual Owner'}
                className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[9px] font-black cursor-help ${
                  posterType === 'agency'
                    ? 'bg-blue-100 text-[#073B70] border border-blue-200'
                    : 'bg-gray-100 text-gray-700 border border-gray-200'
                }`}
              >
                {posterType === 'agency' ? 'A' : 'P'}
              </span>
              <span className="text-[10px] font-bold bg-[#FF8500]/10 text-[#FF8500] px-2 py-0.5 rounded-full border border-[#FF8500]/20">
                {posterListings.length} Active {posterListings.length === 1 ? 'Post' : 'Posts'}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-[#073B70]">
              {posterName}
            </h3>
          </div>
        </div>

        {/* Desktop Carousel Navigation Arrows */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <div className="flex items-center gap-1.5 text-xs text-gray-500 mr-2 hidden sm:flex">
            <span className="flex items-center gap-0.5 font-bold text-[#073B70]">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {posterRating}
            </span>
            <span>•</span>
            <span>{dealsCompleted} deals</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={scrollLeft}
              className="p-1.5 rounded-xl border border-[#DDE3EA] hover:border-[#073B70] text-gray-600 hover:text-[#073B70] hover:bg-[#F2F5F9] transition shadow-2xs cursor-pointer"
              title="Previous listing"
              aria-label="Previous listing"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={scrollRight}
              className="p-1.5 rounded-xl border border-[#DDE3EA] hover:border-[#073B70] text-gray-600 hover:text-[#073B70] hover:bg-[#F2F5F9] transition shadow-2xs cursor-pointer"
              title="Next listing"
              aria-label="Next listing"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Swipeable Horizontal Track */}
      <div
        ref={scrollRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        className="flex gap-3 sm:gap-4 overflow-x-auto scroll-smooth scrollbar-none snap-x snap-proximity py-1 -mx-4 px-4 sm:mx-0 sm:px-0 touch-pan-x touch-pan-y select-auto"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {posterListings.map((item) => (
          <article
            key={item.id}
            className="w-64 sm:w-72 shrink-0 snap-start bg-white rounded-2xl border border-[#DDE3EA] overflow-hidden hover:border-[#073B70]/30 hover:shadow-md transition-all flex flex-col justify-between group"
          >
            {/* Card Thumbnail */}
            <Link href={getListingDetailUrl(item)} className="block relative w-full h-36 bg-[#F2F5F9] overflow-hidden">
              <Image
                src={item.images[0]}
                alt={item.title}
                fill
                sizes="(max-width: 768px) 260px, 290px"
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />

              {/* Category Pill Top-Left */}
              <div className="absolute top-2.5 left-2.5">
                <span className="inline-flex items-center gap-1 bg-[#073B70]/90 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shadow-sm">
                  {item.category === 'Shutter' ? <Store className="w-3 h-3" /> : item.type === 'room' ? <Home className="w-3 h-3" /> : <Briefcase className="w-3 h-3" />}
                  <span>{item.category}</span>
                </span>
              </div>

              {/* Service Charge Badge Top-Right (Switches to converted amount on hover or tap) */}
              <div 
                className="absolute top-2.5 right-2.5 z-10"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setToggledItemFee((prev: string | null) => (prev === item.id ? null : item.id));
                }}
              >
                {item.commissionPercent === 0 ? (
                  <span className="bg-emerald-500/90 text-white text-[10px] font-black px-2 py-0.5 rounded-lg shadow-sm">
                    0% Free
                  </span>
                ) : (
                  <span 
                    title="Click or hover to toggle between percentage and calculated fee"
                    className="bg-[#FF8500]/95 hover:bg-[#e07500] text-white text-[10px] font-black px-2 py-0.5 rounded-lg shadow-sm transition cursor-pointer select-none"
                  >
                    {toggledItemFee === item.id 
                      ? formatPrice(item.commissionAmount || Math.round((item.price * item.commissionPercent) / 100), item.city)
                      : `${item.commissionPercent}% Fee`}
                  </span>
                )}
              </div>

              {/* Price Tag Bottom-Left */}
              <div className="absolute bottom-2 left-2 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-xl shadow-sm border border-white/80">
                <span className="text-xs sm:text-sm font-black text-[#073B70]">
                  {formatPrice(item.price, item.city)}
                </span>
                <span className="text-[10px] text-gray-500 font-medium">/{item.pricePeriod || 'mo'}</span>
              </div>
            </Link>

            {/* Card Info */}
            <div className="p-3 flex-1 flex flex-col justify-between space-y-2">
              <div>
                <Link href={getListingDetailUrl(item)}>
                  <h4 className="font-bold text-xs sm:text-sm text-[#263445] group-hover:text-[#073B70] transition-colors line-clamp-2 leading-snug">
                    {item.title}
                  </h4>
                </Link>

                <div className="flex items-center gap-1 text-[11px] text-gray-500 mt-1">
                  <MapPin className="w-3 h-3 text-[#FF8500] shrink-0" />
                  <span className="truncate">{item.area}, {item.city}</span>
                </div>
              </div>

              {/* Card Bottom CTA */}
              <div className="pt-2 border-t border-[#F2F5F9] flex items-center justify-between text-xs">
                <span className="text-[10px] text-gray-400">
                  {item.createdAt}
                </span>
                <Link
                  href={getListingDetailUrl(item)}
                  className="inline-flex items-center gap-1 font-bold text-xs text-[#073B70] group-hover:text-[#FF8500] transition"
                >
                  <span>View Details</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

          </article>
        ))}
      </div>

    </div>
  );
};
