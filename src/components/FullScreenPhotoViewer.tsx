'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import { getOptimizedImageUrl } from '@/lib/imageUtils';

interface FullScreenPhotoViewerProps {
  images: string[];
  initialIndex?: number;
  title?: string;
  isOpen: boolean;
  onClose: () => void;
}

function formatAspectRatioLabel(width: number, height: number): string | null {
  if (!width || !height) return null;
  const ratio = width / height;
  if (Math.abs(ratio - 1) < 0.08) return '1:1';
  if (Math.abs(ratio - 16 / 9) < 0.1) return '16:9';
  if (Math.abs(ratio - 9 / 16) < 0.08) return '9:16';
  if (Math.abs(ratio - 4 / 3) < 0.1) return '4:3';
  if (Math.abs(ratio - 3 / 4) < 0.08) return '3:4';
  if (Math.abs(ratio - 3 / 2) < 0.1) return '3:2';
  if (Math.abs(ratio - 2 / 3) < 0.08) return '2:3';
  return ratio > 1 ? `${ratio.toFixed(1)}:1` : `1:${(1 / ratio).toFixed(1)}`;
}

/**
 * Mobile-first full-screen photo viewer that scales any uploaded photo
 * to fit edge-to-edge according to its exact natural aspect ratio
 * (portrait, landscape, or square) without cropping or stretching.
 */
export const FullScreenPhotoViewer: React.FC<FullScreenPhotoViewerProps> = ({
  images,
  initialIndex = 0,
  title,
  isOpen,
  onClose,
}) => {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [isZoomed, setIsZoomed] = useState(false);
  const [naturalDims, setNaturalDims] = useState<{ w: number; h: number } | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const lastTapRef = useRef<number>(0);

  useEffect(() => {
    if (isOpen) {
      const safe = Math.min(Math.max(0, initialIndex), Math.max(0, images.length - 1));
      setActiveIndex(safe);
      setIsZoomed(false);
      setNaturalDims(null);
    }
  }, [isOpen, initialIndex, images.length]);

  // Lock background scroll while full-screen viewer is active
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        setIsZoomed(false);
        setActiveIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'ArrowRight') {
        setIsZoomed(false);
        setActiveIndex((prev) => Math.min(images.length - 1, prev + 1));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, images.length, onClose]);

  if (!isOpen || !images || images.length === 0) return null;

  const safeIdx = Math.min(Math.max(0, activeIndex), images.length - 1);
  const currentSrc = getOptimizedImageUrl(images[safeIdx], 1600);
  const ratioLabel = naturalDims ? formatAspectRatioLabel(naturalDims.w, naturalDims.h) : null;

  const goPrev = () => {
    setIsZoomed(false);
    setNaturalDims(null);
    setActiveIndex((prev) => Math.max(0, prev - 1));
  };

  const goNext = () => {
    setIsZoomed(false);
    setNaturalDims(null);
    setActiveIndex((prev) => Math.min(images.length - 1, prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isZoomed) return;
    touchStartX.current = e.targetTouches[0].clientX;
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isZoomed) return;
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (isZoomed || touchStartX.current === null || touchEndX.current === null) return;
    const distance = touchStartX.current - touchEndX.current;
    touchStartX.current = null;
    touchEndX.current = null;
    if (images.length > 1) {
      if (distance > 40 && safeIdx < images.length - 1) {
        goNext();
      } else if (distance < -40 && safeIdx > 0) {
        goPrev();
      }
    }
  };

  const handleImageTap = (e: React.MouseEvent) => {
    e.stopPropagation();
    const now = Date.now();
    if (now - lastTapRef.current < 280) {
      setIsZoomed((prev) => !prev);
      lastTapRef.current = 0;
    } else {
      lastTapRef.current = now;
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black flex flex-col justify-between select-none animate-in fade-in duration-150 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Full screen photo viewer'}
    >
      {/* Top Overlay Header */}
      <div
        className="px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2 bg-gradient-to-b from-black/85 via-black/50 to-transparent text-white z-20"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 min-w-0">
          {images.length > 1 && (
            <span className="px-2.5 py-1 rounded-full bg-white/15 text-xs font-extrabold shrink-0">
              {safeIdx + 1} / {images.length}
            </span>
          )}
          {ratioLabel && (
            <span className="px-2 py-0.5 rounded-md bg-white/10 border border-white/15 text-[10px] font-bold text-white/85 shrink-0">
              {ratioLabel}
            </span>
          )}
          {title && (
            <span className="text-xs sm:text-sm font-bold text-white/90 truncate">
              {title}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsZoomed((prev) => !prev)}
            className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
            title={isZoomed ? 'Reset zoom' : 'Zoom in'}
            aria-label={isZoomed ? 'Reset zoom' : 'Zoom in'}
          >
            {isZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/20 hover:bg-white/35 text-white transition cursor-pointer"
            title="Close full screen"
            aria-label="Close full screen"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Center Stage — Edge-to-Edge Ratio-Preserving Fit */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`relative flex-1 min-h-0 w-full flex items-center justify-center ${
          isZoomed ? 'overflow-auto touch-pan-x touch-pan-y p-2' : 'overflow-hidden p-0 sm:p-4'
        }`}
      >
        <img
          src={currentSrc}
          alt={title ? `${title} (${safeIdx + 1})` : `Photo ${safeIdx + 1}`}
          draggable={false}
          onClick={handleImageTap}
          onLoad={(e) => {
            const el = e.currentTarget;
            if (el.naturalWidth && el.naturalHeight) {
              setNaturalDims({ w: el.naturalWidth, h: el.naturalHeight });
            }
          }}
          className={
            isZoomed
              ? 'max-w-none w-[175vw] sm:w-auto sm:max-h-none sm:scale-150 h-auto object-contain cursor-zoom-out transition-transform duration-200'
              : 'w-full h-full max-w-full max-h-full object-contain cursor-zoom-in transition-transform duration-200'
          }
        />

        {/* Prev / Next Navigation Arrows */}
        {images.length > 1 && !isZoomed && (
          <>
            {safeIdx > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Previous photo"
                className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/15 transition cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}
            {safeIdx < images.length - 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Next photo"
                className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/15 transition cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </>
        )}
      </div>

      {/* Bottom Thumbnail Strip (for multi-photo uploads) */}
      <div
        className="px-3 py-2.5 bg-gradient-to-t from-black/85 via-black/45 to-transparent flex flex-col items-center gap-2 z-20"
        onClick={(e) => e.stopPropagation()}
      >
        {images.length > 1 ? (
          <div className="flex items-center gap-2 overflow-x-auto max-w-full scrollbar-none py-0.5">
            {images.map((src, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setIsZoomed(false);
                  setNaturalDims(null);
                  setActiveIndex(idx);
                }}
                className={`w-12 h-12 rounded-xl overflow-hidden border-2 shrink-0 transition cursor-pointer ${
                  safeIdx === idx
                    ? 'border-[#FF8500] opacity-100 scale-105'
                    : 'border-white/25 opacity-60 hover:opacity-90'
                }`}
              >
                <img
                  src={getOptimizedImageUrl(src, 160)}
                  alt=""
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        ) : (
          <span className="text-[11px] text-white/60 font-medium">
            Double-tap photo to zoom • Tap background to close
          </span>
        )}
      </div>
    </div>
  );
};
