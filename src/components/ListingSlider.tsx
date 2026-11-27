'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { Listing } from '@/types';
import { ListingCard } from '@/components/ListingCard';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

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
      trackRef.current.scrollBy({ left: -360, behavior: 'smooth' });
    }
  };

  const handleScrollRight = () => {
    if (trackRef.current) {
      trackRef.current.scrollBy({ left: 360, behavior: 'smooth' });
    }
  };

  // Mouse Drag-to-Scroll handlers for desktop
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
    const walk = (x - startXRef.current) * 1.5;
    trackRef.current.scrollLeft = scrollLeftRef.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    isDraggingRef.current = false;
  };

  return (
    <section id={id} className="space-y-4 scroll-mt-20">
      
      {/* Slider Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          {overline && (
            <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-[#FF8500] block">
              {overline}
            </span>
          )}
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-black text-[#073B70] leading-snug">
              {title}
            </h2>

            {/* Poster Role Badge [P] or [A] */}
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

            {/* Count Badge */}
            {countBadge && (
              <span className="text-xs font-bold bg-[#FFFFFF] border border-[#DDE3EA] px-2.5 py-0.5 rounded-full text-[#073B70]">
                {countBadge}
              </span>
            )}
          </div>
        </div>

        {/* Right Action & Desktop Chevron Controls */}
        <div className="flex items-center gap-3 self-end sm:self-auto">
          {actionText && (
            actionHref ? (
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
            )
          )}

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

      {/* Horizontal Swipeable Track: allows vertical touch panning + horizontal scrolling without capturing */}
      <div
        ref={trackRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        className="flex gap-4 sm:gap-5 overflow-x-auto scroll-smooth scrollbar-none snap-x snap-proximity py-2 -mx-4 px-4 sm:mx-0 sm:px-0 touch-pan-x touch-pan-y select-auto"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {listings.map((item) => (
          <div
            key={item.id}
            className="w-[84vw] max-w-[340px] xs:w-[325px] sm:w-[350px] shrink-0 snap-start touch-pan-y"
          >
            <ListingCard listing={item} />
          </div>
        ))}
      </div>

    </section>
  );
};
