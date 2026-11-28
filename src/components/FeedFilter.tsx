'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Search, 
  MapPin, 
  ArrowUpDown, 
  SlidersHorizontal, 
  ShieldCheck, 
  Check, 
  ChevronDown,
  Coins,
  ArrowLeft,
  X,
  Store,
  Home,
  Briefcase,
  Sparkles,
  ExternalLink,
  Clock,
  TrendingUp,
  Flame
} from 'lucide-react';
import { CITIES_BY_COUNTRY, STARTER_AREAS } from '@/data/starterAreas';
import { getJobCategoriesForCountry } from '@/data/jobCategories';
import { getRoomCategoriesForCountry } from '@/data/roomCategories';
import { Listing } from '@/types';
import { getListingDetailUrl } from '@/utils/seoUrl';

export { CITIES_BY_COUNTRY };

export type SortOption = 'newest' | 'price_asc' | 'price_desc' | 'popular';

interface FeedFilterProps {
  currentCountry: string;
  selectedCity: string;
  onCityChange: (city: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
  commissionFilter: string;
  onCommissionFilterChange: (comm: string) => void;
  sortBy?: SortOption;
  onSortChange?: (sort: SortOption) => void;
  verifiedOnly: boolean;
  onVerifiedOnlyToggle: () => void;
  activeTab: 'all' | 'room' | 'job' | 'thought';
  isSearchActive?: boolean;
  onSearchActiveChange?: (active: boolean) => void;
  onSearchSubmit?: (query: string) => void;
  isSearchMode?: boolean;
  onBackToDefaultFeed?: () => void;
  onResetAllFilters?: () => void;
  listings?: Listing[];
}

const THOUGHT_CATEGORIES = [
  'All Thoughts',
  'Seeker Looking',
  'Area Question',
  'Rental Advice',
  'Scam Alert',
  'Community Discussion',
];

const TRENDING_SEARCHES_BY_COUNTRY: Record<string, string[]> = {
  Nepal: [
    'Single Room',
    '1BHK Flat',
    '2BHK Flat',
    'Commercial Shutter',
    'Barista & Cook',
    'Office Assistant',
    '0% Service Charge',
    'Delivery Rider'
  ],
  India: [
    '1BHK Flat',
    '2BHK Apartment',
    'PG for Students',
    'Commercial Shop',
    'Cook / Maid',
    'Back Office Executive',
    '0% Brokerage'
  ],
  'South Korea': [
    'One Room (원룸)',
    'Two Room (투룸)',
    'Goshiwon (고시원)',
    'Restaurant Staff (주방보조)',
    'Factory Worker (생산직)',
    'Convenience Store'
  ],
  Japan: [
    '1K / 1DK Apartment',
    'Sharehouse',
    'Convenience Store (コンビニ)',
    'Restaurant / Kitchen Staff',
    'Hotel Housekeeping',
    'Office Clerk'
  ]
};

export const FeedFilter: React.FC<FeedFilterProps> = ({
  currentCountry,
  selectedCity,
  onCityChange,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  commissionFilter,
  onCommissionFilterChange,
  sortBy,
  onSortChange,
  verifiedOnly,
  onVerifiedOnlyToggle,
  activeTab,
  isSearchActive: controlledSearchActive,
  onSearchActiveChange,
  onSearchSubmit,
  isSearchMode = false,
  onBackToDefaultFeed,
  onResetAllFilters,
  listings = [],
}) => {
  const [internalSearchActive, setInternalSearchActive] = useState(false);
  const isSearchActive = controlledSearchActive !== undefined ? controlledSearchActive : internalSearchActive;
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  
  // Calculate active filter count for badge
  const activeFilterCount = (selectedCity && selectedCity !== 'All Cities' ? 1 : 0) + 
    (commissionFilter && commissionFilter !== 'all' ? 1 : 0) + 
    (verifiedOnly ? 1 : 0);
  
  // Facebook-Style Scroll Auto-Hide for Search Bar when replacing navbar
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;
          const delta = currentScrollY - lastScrollYRef.current;

          if (currentScrollY <= 60) {
            setIsHeaderVisible(true);
          } else {
            if (delta > 8) {
              // Scrolling down -> hide search bar
              setIsHeaderVisible(false);
            } else if (delta < -8) {
              // Scrolling up -> show search bar
              setIsHeaderVisible(true);
            }
          }

          lastScrollYRef.current = currentScrollY;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Load recent searches from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('roomandjob_recent_searches');
        if (saved) {
          setRecentSearches(JSON.parse(saved));
        }
      } catch (e) {}
    }
  }, []);

  const addRecentSearch = (term: string) => {
    if (!term || !term.trim()) return;
    const clean = term.trim();
    setRecentSearches((prev) => {
      const filtered = prev.filter((s) => s.toLowerCase() !== clean.toLowerCase());
      const updated = [clean, ...filtered].slice(0, 8);
      if (typeof window !== 'undefined') {
        localStorage.setItem('roomandjob_recent_searches', JSON.stringify(updated));
      }
      return updated;
    });
  };

  const removeRecentSearch = (term: string) => {
    setRecentSearches((prev) => {
      const updated = prev.filter((s) => s !== term);
      if (typeof window !== 'undefined') {
        localStorage.setItem('roomandjob_recent_searches', JSON.stringify(updated));
      }
      return updated;
    });
  };

  const clearAllRecentSearches = () => {
    setRecentSearches([]);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('roomandjob_recent_searches');
    }
  };

  const activeInputRef = useRef<HTMLInputElement>(null);

  const openSearch = () => {
    setInternalSearchActive(true);
    onSearchActiveChange?.(true);
    setTimeout(() => {
      activeInputRef.current?.focus();
    }, 50);
  };

  const closeSearch = () => {
    setInternalSearchActive(false);
    onSearchActiveChange?.(false);
  };

  // Prevent background body scrolling when search overlay or mobile filter is open
  useEffect(() => {
    if (typeof document !== 'undefined') {
      if (isSearchActive || isMobileFilterOpen) {
        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
          document.body.style.overflow = originalOverflow;
        };
      }
    }
  }, [isSearchActive, isMobileFilterOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSearchActive) {
        closeSearch();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchActive]);

  const cities = CITIES_BY_COUNTRY[currentCountry] || CITIES_BY_COUNTRY['Nepal'];

  const categories = activeTab === 'job' 
    ? ['All Jobs', ...getJobCategoriesForCountry(currentCountry)]
    : activeTab === 'room' 
      ? ['All Rooms', ...getRoomCategoriesForCountry(currentCountry)] 
      : activeTab === 'thought'
        ? THOUGHT_CATEGORIES
        : ['All Categories', ...getRoomCategoriesForCountry(currentCountry).slice(0, 4), ...getJobCategoriesForCountry(currentCountry).slice(0, 3), 'Seeker Looking', 'Area Question'];

  const getServiceChargeLabel = (val: string) => {
    switch (val) {
      case '0':
        return '0% (Free)';
      case 'low':
        return 'Up to 10%';
      case 'mid':
        return '10% – 20%';
      case 'high':
        return '20%+';
      default:
        return 'All Fees';
    }
  };

  const formatCurrencyPrice = (price: number, city: string, country?: string) => {
    if (['Delhi NCR', 'Bengaluru', 'Mumbai', 'Pune', 'Hyderabad', 'Kolkata', 'Chandigarh'].includes(city) || country === 'India') return `₹${price.toLocaleString()}`;
    if (['Seoul', 'Ansan', 'Suwon', 'Busan', 'Daegu'].includes(city) || country === 'South Korea') return `₩${price.toLocaleString()}`;
    if (['Tokyo', 'Osaka', 'Nagoya', 'Fukuoka', 'Yokohama'].includes(city) || country === 'Japan') return `¥${price.toLocaleString()}`;
    return `NPR ${price.toLocaleString()}`;
  };

  // Instant matching listings for the live search drawer
  const liveMatchingListings = useMemo(() => {
    if (!listings || listings.length === 0) return [];
    if (!searchQuery.trim()) return listings.slice(0, 6);
    const q = searchQuery.toLowerCase().trim();
    return listings
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.area.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          (item.landmark && item.landmark.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [listings, searchQuery]);

  // Matching neighborhood/area suggestions from STARTER_AREAS
  const matchingAreas = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return STARTER_AREAS.filter(
      (a) =>
        a.country.toLowerCase() === currentCountry.toLowerCase() &&
        (selectedCity === 'All Cities' || a.city.toLowerCase() === selectedCity.toLowerCase()) &&
        (a.nameEn.toLowerCase().includes(q) ||
          (a.nameNe && a.nameNe.includes(q)) ||
          (a.aliases && a.aliases.toLowerCase().includes(q)))
    ).slice(0, 6);
  }, [searchQuery, currentCountry, selectedCity]);

  // Recommended categories according to typed keywords
  const recommendedCategories = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return categories.filter((cat) => 
      !cat.startsWith('All') && cat.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [searchQuery, categories]);

  // Popular starter areas for zero-query state
  const popularStarterAreas = useMemo(() => {
    return STARTER_AREAS.filter(
      (a) =>
        a.country.toLowerCase() === currentCountry.toLowerCase() &&
        (selectedCity === 'All Cities' || a.city.toLowerCase() === selectedCity.toLowerCase())
    ).slice(0, 6);
  }, [currentCountry, selectedCity]);

  // Google-style Trending Searches for the right sidebar
  const trendingSearches = useMemo(() => {
    return TRENDING_SEARCHES_BY_COUNTRY[currentCountry] || TRENDING_SEARCHES_BY_COUNTRY['Nepal'];
  }, [currentCountry]);

  return (
    <>
      {/* =========================================================================
          1. SLEEK TOP-PINNED SEARCH BAR (Active while typing OR during search mode)
         ========================================================================= */}
      {(isSearchActive || isSearchMode) && (
        <div className={`fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#DDE3EA] shadow-xs transition-transform duration-300 ease-in-out ${
          isHeaderVisible ? 'translate-y-0' : '-translate-y-full shadow-none pointer-events-none'
        }`}>
          <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 py-2 sm:py-2.5 flex items-center gap-2 sm:gap-3">
            
            {/* Back button to cleanly exit search mode or close drawer & reset filters */}
            <button
              type="button"
              onClick={() => {
                if (isSearchMode && onBackToDefaultFeed) {
                  onBackToDefaultFeed();
                } else {
                  closeSearch();
                  if (onResetAllFilters) onResetAllFilters();
                }
              }}
              className="p-2 -ml-1 rounded-xl text-[#073B70] hover:bg-[#F2F5F9] transition shrink-0 cursor-pointer flex items-center justify-center active:scale-95"
              title="Back to default feed"
              aria-label="Back to default feed"
            >
              <ArrowLeft className="w-5 h-5 text-[#073B70]" />
            </button>

            {/* Top-Docked Search Input Form */}
            <form
              onClick={() => {
                if (!isSearchActive) openSearch();
              }}
              onSubmit={(e) => {
                e.preventDefault();
                if (searchQuery.trim()) {
                  addRecentSearch(searchQuery);
                }
                closeSearch();
                onSearchSubmit?.(searchQuery);
              }}
              className="flex-1 relative flex items-center bg-[#F2F5F9] rounded-2xl border border-gray-300 focus-within:border-[#073B70] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#073B70]/10 transition shadow-2xs cursor-text"
            >
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 pointer-events-none" />
              <input
                ref={activeInputRef}
                type="search"
                inputMode="search"
                enterKeyHint="search"
                value={searchQuery}
                onFocus={() => {
                  if (!isSearchActive) openSearch();
                }}
                onClick={() => {
                  if (!isSearchActive) openSearch();
                }}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (!isSearchActive) openSearch();
                }}
                placeholder={`Search rooms, flats, jobs or areas in ${selectedCity === 'All Cities' ? currentCountry : selectedCity}...`}
                className="w-full pl-10 pr-3 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-[#263445] outline-none bg-transparent placeholder-gray-400 cursor-text"
              />
            </form>

            {/* MOBILE ONLY: Dedicated Filter Button in top-pinned bar */}
            <button
              type="button"
              onClick={() => setIsMobileFilterOpen(true)}
              className={`sm:hidden inline-flex items-center gap-1 px-2.5 h-9 rounded-xl text-xs font-bold transition shrink-0 cursor-pointer shadow-2xs active:scale-95 ${
                activeFilterCount > 0
                  ? 'bg-[#073B70] text-white'
                  : 'bg-[#F2F5F9] border border-gray-200 text-[#073B70] hover:bg-gray-100'
              }`}
              title="Filter Listings"
              aria-label="Filter Listings"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-[#FF8500] text-white text-[10px] font-black flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* DESKTOP ONLY: City selector attached in pinned bar */}
            <div className="relative hidden sm:inline-flex items-center justify-between gap-1 bg-[#F2F5F9] hover:bg-gray-100 border border-gray-200 hover:border-[#073B70] px-2 sm:px-2.5 h-9 rounded-xl transition cursor-pointer shrink-0">
              <MapPin className="w-3.5 h-3.5 text-[#FF8500] shrink-0 pointer-events-none" />
              <span className="text-xs font-bold text-[#073B70] max-w-[70px] sm:max-w-[105px] truncate pointer-events-none">
                {selectedCity}
              </span>
              <ChevronDown className="w-3 h-3 text-[#073B70] shrink-0 pointer-events-none" />
              <select
                value={selectedCity}
                onChange={(e) => onCityChange(e.target.value)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              >
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            {/* DESKTOP ONLY: Service Charge selector attached in pinned bar */}
            <div className="relative hidden md:inline-flex items-center justify-between gap-1 bg-[#F2F5F9] hover:bg-gray-100 border border-gray-200 hover:border-[#073B70] px-2 sm:px-2.5 h-9 rounded-xl transition cursor-pointer shrink-0">
              <Coins className="w-3.5 h-3.5 text-[#FF8500] shrink-0 pointer-events-none" />
              <span className="text-xs font-bold text-[#073B70] max-w-[85px] truncate pointer-events-none">
                {getServiceChargeLabel(commissionFilter)}
              </span>
              <ChevronDown className="w-3 h-3 text-[#073B70] shrink-0 pointer-events-none" />
              <select
                value={commissionFilter}
                onChange={(e) => onCommissionFilterChange(e.target.value)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-xs"
              >
                <option value="all">All Service Charges</option>
                <option value="0">0% (Free)</option>
                <option value="low">Up to 10%</option>
                <option value="mid">10% – 20%</option>
                <option value="high">20%+</option>
              </select>
            </div>

            {/* Cancel text button (when drawer is active) */}
            {isSearchActive && (
              <button
                type="button"
                onClick={() => {
                  closeSearch();
                  if (onResetAllFilters) onResetAllFilters();
                }}
                className="text-xs font-bold text-gray-600 hover:text-[#073B70] px-1 sm:px-2 py-1.5 transition cursor-pointer shrink-0"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          2. LIVE SEARCHED ITEMS OVERLAY DRAWER (Below Pinned Top Bar)
         ========================================================================= */}
      {isSearchActive && (
        <div 
          className="fixed inset-0 top-[52px] sm:top-[60px] z-40 bg-black/55 backdrop-blur-xs flex flex-col items-center justify-start overflow-y-auto px-2.5 sm:px-6 lg:px-8 py-2 sm:py-3 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeSearch();
          }}
        >
          <div 
            className="max-w-7xl w-full bg-white rounded-3xl shadow-2xl border border-[#DDE3EA] overflow-hidden my-1 sm:my-2 max-h-[82vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="p-3 sm:p-4 border-b border-[#F2F5F9] flex items-center justify-between gap-2 bg-[#F8FAFC]">
              <div className="flex items-center gap-2">
                {searchQuery.trim() ? (
                  <Search className="w-4 h-4 text-[#073B70]" />
                ) : (
                  <Flame className="w-4 h-4 text-[#FF8500]" />
                )}
                <span className="text-xs sm:text-sm font-black text-[#073B70]">
                  {searchQuery.trim() 
                    ? `Live Results for "${searchQuery}"` 
                    : `Popular in ${selectedCity === 'All Cities' ? currentCountry : selectedCity}`}
                </span>
              </div>
              <span className="text-[11px] font-bold text-gray-500 bg-white border border-gray-200 px-2 py-0.5 rounded-full">
                {liveMatchingListings.length} found
              </span>
            </div>

            {/* Scrollable Content Body with 2-Column Responsive Layout */}
            <div className="p-3 sm:p-5 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-7 items-start">
                
                {/* =========================================================================
                    LEFT PRIMARY COLUMN (md:col-span-7 lg:col-span-8):
                    Search Findings & Realtime Previews
                   ========================================================================= */}
                <div className="md:col-span-7 lg:col-span-8 space-y-4">
                  
                  {/* USER'S RECENT SEARCHES (Best UX Practice: Placed at Top-Left) */}
                  {recentSearches.length > 0 && (
                    <div className="space-y-1.5 p-3 rounded-2xl bg-[#F8FAFC] border border-gray-200/80">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#073B70]" />
                          <span>Recent Searches</span>
                        </span>
                        <button
                          type="button"
                          onClick={clearAllRecentSearches}
                          className="text-[11px] font-semibold text-gray-400 hover:text-red-600 transition cursor-pointer"
                        >
                          Clear All
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {recentSearches.map((term) => (
                          <div
                            key={term}
                            className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-xl bg-white hover:bg-gray-100 border border-gray-200 text-xs font-semibold text-[#073B70] transition group cursor-pointer shadow-2xs"
                            onClick={() => {
                              onSearchChange(term);
                              addRecentSearch(term);
                              closeSearch();
                              onSearchSubmit?.(term);
                            }}
                          >
                            <Clock className="w-3 h-3 text-gray-400 group-hover:text-[#073B70]" />
                            <span>{term}</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeRecentSearch(term);
                              }}
                              className="p-0.5 rounded-full hover:bg-gray-200 text-gray-400 hover:text-gray-700 transition"
                              title="Remove search"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* RECOMMENDED CATEGORIES ACCORDING TO TYPED KEYWORDS */}
                  {searchQuery.trim() && recommendedCategories.length > 0 && (
                    <div className="space-y-1.5 p-3 rounded-2xl bg-amber-50/70 border border-amber-200/80">
                      <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider block">
                        Recommended Categories for &ldquo;{searchQuery}&rdquo;
                      </span>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {recommendedCategories.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => {
                              onCategoryChange(cat);
                              onSearchChange(cat);
                              addRecentSearch(cat);
                              closeSearch();
                              onSearchSubmit?.(cat);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold transition active:scale-95 cursor-pointer shadow-2xs"
                          >
                            <span>🏷️</span>
                            <span>{cat}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* AREA MATCH SUGGESTIONS CHIPS (When typing) */}
                  {matchingAreas.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                        Matching Neighborhoods &amp; Toles
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {matchingAreas.map((area) => (
                          <button
                            key={`${area.city}-${area.nameEn}`}
                            type="button"
                            onClick={() => {
                              onSearchChange(area.nameEn);
                              addRecentSearch(area.nameEn);
                              if (selectedCity === 'All Cities' && area.city) {
                                onCityChange(area.city);
                              }
                              closeSearch();
                              onSearchSubmit?.(area.nameEn);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#073B70] border border-blue-200 text-xs font-bold transition active:scale-95 cursor-pointer"
                          >
                            <MapPin className="w-3 h-3 text-[#FF8500]" />
                            <span>{area.nameEn}</span>
                            <span className="text-[10px] text-gray-500">({area.city})</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ZERO QUERY: POPULAR CATEGORY SHORTCUTS */}
                  {!searchQuery.trim() && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                        Quick Category Searches
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {['Single Room', '1BHK Flat', '2BHK Flat', '0% Service Charge', 'Hospitality', 'Verified Only'].map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => {
                              if (tag === '0% Service Charge') {
                                onCommissionFilterChange('0');
                                closeSearch();
                                onSearchSubmit?.(tag);
                              } else if (tag === 'Verified Only') {
                                onVerifiedOnlyToggle();
                                closeSearch();
                                onSearchSubmit?.(tag);
                              } else {
                                onSearchChange(tag);
                                addRecentSearch(tag);
                                closeSearch();
                                onSearchSubmit?.(tag);
                              }
                            }}
                            className="px-2.5 py-1 rounded-xl bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 text-xs font-semibold transition cursor-pointer shadow-2xs"
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* LIVE MATCHING LISTINGS LIST */}
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                        {searchQuery.trim() ? 'Matching Listings Preview' : 'Latest Available Listings'}
                      </span>
                      <span className="text-[10px] font-semibold text-gray-400">
                        Showing {liveMatchingListings.length} items
                      </span>
                    </div>

                    {liveMatchingListings.length === 0 ? (
                      <div className="p-8 text-center space-y-2 bg-[#F8FAFC] rounded-2xl border border-dashed border-gray-300">
                        <Search className="w-8 h-8 text-gray-300 mx-auto" />
                        <h4 className="text-sm font-bold text-[#073B70]">No listings found</h4>
                        <p className="text-xs text-gray-500 max-w-sm mx-auto">
                          No matching properties or jobs found for &ldquo;{searchQuery}&rdquo; in {selectedCity}. Try checking spelling or searching a broader tole.
                        </p>
                        <button
                          type="button"
                          onClick={() => onSearchChange('')}
                          className="mt-2 px-3 py-1.5 rounded-xl bg-[#073B70] text-white text-xs font-bold transition shadow-2xs"
                        >
                          Clear Search Query
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                        {liveMatchingListings.map((item) => (
                          <Link
                            key={item.id}
                            href={getListingDetailUrl(item)}
                            onClick={() => {
                              if (typeof window !== 'undefined') {
                                sessionStorage.setItem('roomandjob_feed_scroll_pos', window.scrollY.toString());
                                sessionStorage.setItem('roomandjob_last_listing_id', item.id);
                              }
                              addRecentSearch(item.title);
                              closeSearch();
                            }}
                            className="p-2.5 sm:p-3 rounded-2xl bg-white hover:bg-[#F2F5F9] border border-gray-100 hover:border-gray-200 transition flex items-center justify-between gap-3 group cursor-pointer shadow-2xs hover:shadow-xs"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="relative w-12 h-12 rounded-xl bg-gray-100 overflow-hidden shrink-0 border border-gray-200">
                                {item.images?.[0] ? (
                                  <Image
                                    src={item.images[0]}
                                    alt={item.title}
                                    fill
                                    sizes="48px"
                                    unoptimized={Boolean(item.images[0]?.startsWith('data:'))}
                                    className="object-cover group-hover:scale-105 transition duration-200 pointer-events-none"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                                    {item.type === 'room' ? <Home className="w-5 h-5" /> : <Briefcase className="w-5 h-5" />}
                                  </div>
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <h4 className="text-xs sm:text-sm font-bold text-[#263445] group-hover:text-[#073B70] transition-colors truncate">
                                  {item.title}
                                </h4>
                                <div className="flex items-center gap-1 text-[11px] text-gray-500 mt-0.5 flex-wrap">
                                  <span className="flex items-center gap-0.5 font-medium text-gray-600 truncate max-w-[120px]">
                                    <MapPin className="w-3 h-3 text-[#FF8500] shrink-0" />
                                    <span>{item.area}</span>
                                  </span>
                                  <span className="text-gray-300">•</span>
                                  <span className="font-semibold text-gray-700 bg-gray-100 px-1.5 py-0.2 rounded text-[10px]">
                                    {item.category}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <span className="text-xs sm:text-sm font-black text-[#073B70] block">
                                {formatCurrencyPrice(item.price, item.city, item.country)}
                              </span>
                              <span className="text-[10px] text-gray-400 block font-medium">
                                /{item.pricePeriod || 'month'}
                              </span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* =========================================================================
                    RIGHT SIDEBAR COLUMN (md:col-span-5 lg:col-span-4):
                    Trending Searches (Google-style), Recent Searches & Popular Neighborhoods
                   ========================================================================= */}
                <div className="md:col-span-5 lg:col-span-4 space-y-4 pt-3 md:pt-0 border-t md:border-t-0 md:border-l md:border-gray-100 md:pl-5 lg:md:pl-6">
                  
                  {/* 1. GOOGLE-STYLE TRENDING SEARCHES */}
                  <div className="space-y-2 bg-[#F8FAFC] p-3.5 rounded-2xl border border-gray-200/80">
                    <div className="flex items-center gap-1.5 text-[#073B70]">
                      <TrendingUp className="w-4 h-4 text-[#FF8500]" />
                      <span className="text-xs font-black uppercase tracking-wider">
                        Trending in {currentCountry}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {trendingSearches.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => {
                            onSearchChange(term);
                            addRecentSearch(term);
                            closeSearch();
                            onSearchSubmit?.(term);
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white hover:bg-blue-50 text-[#263445] hover:text-[#073B70] border border-gray-200 hover:border-blue-200 text-xs font-bold transition shadow-2xs active:scale-95 cursor-pointer"
                        >
                          <TrendingUp className="w-3 h-3 text-[#FF8500]" />
                          <span>{term}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2. POPULAR NEIGHBORHOODS & TOLES */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#FF8500]" />
                      <span>Top Areas in {selectedCity === 'All Cities' ? currentCountry : selectedCity}</span>
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {popularStarterAreas.map((area) => (
                        <button
                          key={`${area.city}-${area.nameEn}`}
                          type="button"
                          onClick={() => {
                            onSearchChange(area.nameEn);
                            addRecentSearch(area.nameEn);
                            closeSearch();
                            onSearchSubmit?.(area.nameEn);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#F2F5F9] hover:bg-gray-200 text-[#263445] border border-gray-200 text-xs font-bold transition cursor-pointer"
                        >
                          <MapPin className="w-3 h-3 text-[#FF8500]" />
                          <span>{area.nameEn}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            </div>

            {/* Drawer Footer CTA */}
            <div className="p-3 border-t border-[#F2F5F9] bg-gray-50 flex items-center justify-between text-xs">
              <span className="text-gray-500">
                Press <strong>Esc</strong> or tap outside to close
              </span>
              <button
                type="button"
                onClick={() => {
                  if (searchQuery.trim()) {
                    addRecentSearch(searchQuery);
                  }
                  closeSearch();
                  onSearchSubmit?.(searchQuery);
                }}
                className="px-4 py-1.5 rounded-xl bg-[#073B70] text-white font-bold hover:bg-[#052A50] transition shadow-2xs cursor-pointer"
              >
                Apply to Feed
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          3. INLINE FEED SEARCH & FILTER BAR (Default feed only, completely hidden in search mode)
         ========================================================================= */}
      {!isSearchMode && (
        <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-2xl p-2.5 sm:p-3 shadow-xs mb-4 space-y-2.5">
          
          {/* ATTACHED UNIFIED SEARCH & FILTER BAR:
              Mobile (< sm): Single sleek row with clean search input + 1 dedicated Filter button
              Desktop (>= sm): Spacious inline bar with search + city + service charge + verified */}
          <div className="flex items-center rounded-xl sm:rounded-2xl border border-gray-200 bg-white p-1 sm:p-1.5 gap-1.5 focus-within:border-[#073B70] transition shadow-2xs">
            
            {/* 1. Free-Text Search Input (Tapping opens active drawer) */}
            <div className="relative flex-1 flex items-center min-w-0">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onFocus={openSearch}
                onClick={openSearch}
                placeholder="Search tole, area, title (e.g. Baneshwor, कोठा)..."
                className="w-full pl-9 pr-2 py-1.5 sm:py-2 bg-transparent text-xs sm:text-sm font-medium text-[#263445] outline-none placeholder-gray-400 cursor-text"
              />
            </div>

            {/* MOBILE ONLY: Single Clean Filter Trigger Button */}
            <button
              type="button"
              onClick={() => setIsMobileFilterOpen(true)}
              className={`sm:hidden inline-flex items-center gap-1.5 px-3 h-8 rounded-xl text-xs font-bold transition shrink-0 cursor-pointer shadow-2xs active:scale-95 ${
                activeFilterCount > 0
                  ? 'bg-[#073B70] text-white'
                  : 'bg-[#F2F5F9] border border-gray-200 text-[#073B70] hover:bg-gray-100'
              }`}
              title="Filter Listings"
              aria-label="Filter Listings"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-[#FF8500] text-white text-[10px] font-black flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* DESKTOP ONLY (sm:flex): Action Controls Group Seamlessly Aligned */}
            <div className="hidden sm:flex items-center gap-1.5 sm:border-l border-gray-100 sm:pl-2 shrink-0">
              
              {/* 2. City Selector Pill (Edge-to-Edge Aligned) */}
              <div className="relative inline-flex items-center justify-between gap-1 bg-[#F2F5F9] hover:bg-gray-100 border border-gray-200 hover:border-[#073B70] px-2 sm:px-2.5 h-8 rounded-xl transition cursor-pointer min-w-0">
                <div className="flex items-center gap-1 min-w-0 pointer-events-none">
                  <MapPin className="w-3.5 h-3.5 text-[#FF8500] shrink-0" />
                  <span className="text-[11px] sm:text-xs font-bold text-[#073B70] truncate max-w-[120px]">
                    {selectedCity}
                  </span>
                </div>
                <ChevronDown className="w-3 h-3 text-[#073B70] shrink-0 pointer-events-none" />
                <select
                  value={selectedCity}
                  onChange={(e) => onCityChange(e.target.value)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 text-xs"
                >
                  {cities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              {/* 3. Service Charge Filter Dropdown Attached (Edge-to-Edge Aligned) */}
              <div className="relative inline-flex items-center justify-between gap-1 bg-[#F2F5F9] hover:bg-gray-100 border border-gray-200 hover:border-[#073B70] px-2 sm:px-2.5 h-8 rounded-xl transition cursor-pointer min-w-0">
                <div className="flex items-center gap-1 min-w-0 pointer-events-none">
                  <Coins className="w-3.5 h-3.5 text-[#FF8500] shrink-0" />
                  <span className="text-[11px] sm:text-xs font-bold text-[#073B70] truncate max-w-[120px]">
                    {getServiceChargeLabel(commissionFilter)}
                  </span>
                </div>
                <ChevronDown className="w-3 h-3 text-[#073B70] shrink-0 pointer-events-none" />
                <select
                  value={commissionFilter}
                  onChange={(e) => onCommissionFilterChange(e.target.value)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 text-xs"
                >
                  <option value="all">All Service Charges</option>
                  <option value="0">0% (Free)</option>
                  <option value="low">Up to 10%</option>
                  <option value="mid">10% – 20%</option>
                  <option value="high">20%+</option>
                </select>
              </div>

              {/* 4. Verified Only Pill Attached */}
              <button
                type="button"
                onClick={onVerifiedOnlyToggle}
                className={`inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 h-8 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer shrink-0 ${
                  verifiedOnly
                    ? 'bg-[#1E9E5A] text-white shadow-2xs'
                    : 'bg-[#F2F5F9] border border-gray-200 text-gray-700 hover:border-[#073B70]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-current shrink-0" />
                <span className="inline">Verified</span>
                {verifiedOnly && <Check className="w-3 h-3 shrink-0" />}
              </button>
            </div>

          </div>

        {/* HORIZONTAL CATEGORY PILLS (Swipeable) */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pt-1 -mx-3 px-3 sm:mx-0 sm:px-0 scrollbar-none touch-pan-x">
          <span className="text-xs font-bold text-gray-400 flex items-center gap-1 pr-1 flex-shrink-0">
            <SlidersHorizontal className="w-3 h-3" />
          </span>
          {categories.map((cat) => {
            const isSelected =
              selectedCategory === cat ||
              (cat.startsWith('All') && !selectedCategory);
            return (
              <button
                key={cat}
                onClick={() =>
                  onCategoryChange(cat.startsWith('All') ? '' : cat)
                }
                className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition flex-shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#073B70] text-white shadow-xs'
                    : 'bg-[#F2F5F9] text-[#263445] hover:bg-[#DDE3EA]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

      </div>
      )}

      {/* =========================================================================
          4. MOBILE FILTER BOTTOM SHEET / MODAL DRAWER
          Opens when mobile users tap the clean "Filter" button
         ========================================================================= */}
      {isMobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end justify-center animate-in fade-in sm:hidden"
          onClick={() => setIsMobileFilterOpen(false)}
        >
          <div
            className="w-full max-h-[85vh] bg-white rounded-t-3xl shadow-2xl border-t border-[#DDE3EA] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-[#F8FAFC]">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#073B70]" />
                <h3 className="text-sm font-black text-[#073B70]">Filter Listings</h3>
                {activeFilterCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#FF8500] text-white text-[10px] font-black">
                    {activeFilterCount} active
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="p-1.5 rounded-full hover:bg-gray-200 text-gray-500 hover:text-gray-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Filter Body */}
            <div className="p-4 overflow-y-auto space-y-5 text-left">
              
              {/* 1. Location / City */}
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#FF8500]" />
                  <span>City / District ({currentCountry})</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {cities.map((city) => {
                    const isSelected = selectedCity === city;
                    return (
                      <button
                        key={city}
                        type="button"
                        onClick={() => onCityChange(city)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center justify-between border ${
                          isSelected
                            ? 'bg-[#073B70] text-white border-[#073B70] shadow-xs'
                            : 'bg-[#F2F5F9] text-[#263445] border-gray-200 hover:bg-gray-100'
                        }`}
                      >
                        <span className="truncate">{city}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Service Charge / Commission */}
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5 text-[#FF8500]" />
                  <span>Service Charge Rate</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'all', label: 'All Rates' },
                    { id: '0', label: '0% Free (Direct)' },
                    { id: 'low', label: 'Up to 10%' },
                    { id: 'mid', label: '10% – 20%' },
                    { id: 'high', label: '20%+' },
                  ].map((comm) => {
                    const isSelected = commissionFilter === comm.id;
                    return (
                      <button
                        key={comm.id}
                        type="button"
                        onClick={() => onCommissionFilterChange(comm.id)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center justify-between border ${
                          isSelected
                            ? 'bg-[#073B70] text-white border-[#073B70] shadow-xs'
                            : 'bg-[#F2F5F9] text-[#263445] border-gray-200 hover:bg-gray-100'
                        }`}
                      >
                        <span>{comm.label}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Verified Posters Only Toggle */}
              <div className="pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={onVerifiedOnlyToggle}
                  className={`w-full p-3 rounded-2xl border transition flex items-center justify-between ${
                    verifiedOnly
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-[#F2F5F9] border-gray-200 text-[#263445]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`p-1.5 rounded-lg ${verifiedOnly ? 'bg-[#1E9E5A] text-white' : 'bg-gray-200 text-gray-600'}`}>
                      <ShieldCheck className="w-4 h-4" />
                    </span>
                    <div>
                      <div className="text-xs font-black">Verified Posters Only</div>
                      <div className="text-[10px] text-gray-500">Government ID or phone authenticated</div>
                    </div>
                  </div>
                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                    verifiedOnly ? 'bg-[#1E9E5A] border-[#1E9E5A] text-white' : 'border-gray-300 bg-white'
                  }`}>
                    {verifiedOnly && <Check className="w-3.5 h-3.5" />}
                  </div>
                </button>
              </div>

            </div>

            {/* Footer Sticky Controls */}
            <div className="p-3 border-t border-gray-100 bg-gray-50 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onCityChange('All Cities');
                  onCategoryChange('');
                  onCommissionFilterChange('all');
                  if (verifiedOnly) onVerifiedOnlyToggle();
                  if (onResetAllFilters) onResetAllFilters();
                }}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-700 text-xs font-bold hover:bg-gray-100 transition"
              >
                Reset All
              </button>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#073B70] to-[#0A4D92] text-white text-xs font-black shadow-sm transition active:scale-95"
              >
                Apply Filters
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
};
