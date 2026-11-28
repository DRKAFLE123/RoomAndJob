'use client';

import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { FeedFilter, SortOption } from '@/components/FeedFilter';
import { ListingCard } from '@/components/ListingCard';
import { ThoughtCard } from '@/components/ThoughtCard';
import { HeroBannerCarousel } from '@/components/HeroBannerCarousel';
import { PostTypeModal } from '@/components/PostTypeModal';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { Listing } from '@/types';
import { buildSeoPath, parseSeoPath } from '@/utils/seoUrl';
import { 
  ShieldAlert, 
  Coins, 
  MapPin, 
  Lock, 
  ArrowRight,
  ArrowUpDown,
  ChevronDown,
  X,
  Search
} from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const router = useRouter();
  const params = useParams();
  const slug = (params?.slug as string[] | undefined) || [];
  const { user, openAuthModal } = useAuth();

  // Parse SEO state from URL slug on entry
  const initialSeoState = useMemo(() => {
    if (typeof window !== 'undefined') {
      const segments = window.location.pathname.split('/').filter(Boolean);
      if (segments.length > 0) {
        return parseSeoPath(segments);
      }
    }
    return parseSeoPath(slug);
  }, []);

  const [currentCountry, setCurrentCountry] = useState<string>(initialSeoState.country || 'Nepal');
  const [selectedCity, setSelectedCity] = useState<string>(initialSeoState.city || 'All Cities');
  const [activeTab, setActiveTab] = useState<'all' | 'room' | 'job' | 'thought'>(initialSeoState.tab || 'all');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialSeoState.category || '');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [committedSearchQuery, setCommittedSearchQuery] = useState<string>('');
  const [commissionFilter, setCommissionFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [isSearchActive, setIsSearchActive] = useState<boolean>(false);
  const [isPostTypeModalOpen, setIsPostTypeModalOpen] = useState<boolean>(false);
  const [allListings, setAllListings] = useState<Listing[]>([]);
  const [isLoadingFeed, setIsLoadingFeed] = useState<boolean>(true);

  // Fast Shallow URL synchronization (0ms latency, zero page reload)
  const syncUrl = useCallback((
    country: string, 
    tab: 'all' | 'room' | 'job' | 'thought', 
    city: string, 
    category: string
  ) => {
    if (typeof window === 'undefined') return;
    const newPath = buildSeoPath({
      country,
      tab,
      city: city !== 'All Cities' ? city : undefined,
      category: category || undefined,
    });

    if (window.location.pathname !== newPath) {
      window.history.pushState(
        { country, tab, city, category },
        '',
        newPath
      );
    }
  }, []);

  // When country changes, reset city filter to All Cities and persist
  const handleCountryChange = (country: string) => {
    setCurrentCountry(country);
    setSelectedCity('All Cities');
    setSelectedCategory('');
    if (typeof window !== 'undefined') {
      localStorage.setItem('roomandjob_country', country);
    }
    syncUrl(country, activeTab, 'All Cities', '');
  };

  // When city changes, update state and sync shallow URL
  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    setSelectedCategory('');
    syncUrl(currentCountry, activeTab, city, '');
  };

  // When category changes, update state and sync shallow URL
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    syncUrl(currentCountry, activeTab, selectedCity, category);
  };

  // Dynamic Browser Tab Title for Google and User Experience
  useEffect(() => {
    if (typeof document !== 'undefined') {
      let titlePrefix = 'Verified Rooms, Flats & Jobs';
      if (activeTab === 'room') {
        titlePrefix = selectedCategory ? `${selectedCategory} for Rent` : 'Rooms & Flats for Rent';
      } else if (activeTab === 'job') {
        titlePrefix = selectedCategory ? `${selectedCategory} Openings` : 'Job Openings & Vacancies';
      } else if (activeTab === 'thought') {
        titlePrefix = selectedCategory ? `${selectedCategory} | Community Chautari` : 'Community Chautari & Discussions';
      }

      const locationPart = selectedCity && selectedCity !== 'All Cities' 
        ? `${selectedCity}, ${currentCountry}` 
        : currentCountry;

      document.title = `${titlePrefix} in ${locationPart} | RoomAndJob`;
    }
  }, [currentCountry, selectedCity, activeTab, selectedCategory]);

  // Fetch real posts exclusively from Database API
  useEffect(() => {
    async function fetchLivePosts() {
      try {
        setIsLoadingFeed(true);
        const res = await fetch('/api/posts');
        const data = await res.json();
        if (data.posts && data.posts.length > 0) {
          const formattedPosts: Listing[] = data.posts.map((p: any) => ({
            id: p.id.startsWith('post_') ? p.id.replace('post_', '') : p.id,
            type: p.type === 'JOB' ? 'job' : p.type === 'THOUGHT' ? 'thought' : 'room',
            title: p.title,
            category: p.category,
            price: p.price,
            pricePeriod: p.pricePeriod || 'month',
            commissionAmount: p.commissionAmount || Math.round(p.price * 0.15),
            commissionPercent: p.commissionPercent || 15,
            country: p.country || 'Nepal',
            city: p.district || 'Kathmandu',
            area: p.area,
            landmark: p.landmark,
            images: p.images && p.images.length > 0 ? p.images : ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&auto=format&fit=crop&q=80'],
            posterId: p.poster?.id || p.posterId,
            posterName: p.poster?.name || 'Verified User',
            posterRole: p.poster?.isStudentVerified ? 'Student Poster' : 'Local Resident',
            posterType: p.posterType || (p.poster?.role === 'AGENCY' ? 'agency' : 'person'),
            posterPhone: p.poster?.phone || '',
            isStudentVerified: p.poster?.isStudentVerified,
            isPhoneVerified: p.poster?.isPhoneVerified ?? true,
            posterRating: p.poster?.rating || 5.0,
            dealsCompleted: p.poster?.dealsCompleted || 0,
            createdAt: 'Recently',
            facilities: p.facilities || [],
            jobType: p.jobType,
            requirements: p.requirements,
            whoCanRent: p.whoCanRent,
            videoUrl: p.videoUrl,
            videoPlatform: p.videoPlatform,
            remarks: p.remarks,
            thoughtContent: p.thoughtContent || p.description,
            thoughtCategory: p.thoughtCategory || p.category,
            hasAutoGeneratedPoster: p.hasAutoGeneratedPoster,
            likesCount: p.likesCount || 1,
            commentsCount: p.commentsCount || 0,
            savesCount: p.savesCount || 1,
            isUnavailable: p.status === 'TAKEN' || p.status === 'EXPIRED',
            status: p.status || 'ACTIVE',
          }));

          setAllListings(formattedPosts);
        } else {
          setAllListings([]);
        }
      } catch (err) {
        console.error('Failed to load listings from database', err);
        setAllListings([]);
      } finally {
        setIsLoadingFeed(false);
      }
    }
    fetchLivePosts();
  }, []);

  // Restore scroll position when returning from detail page
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const lastListingId = sessionStorage.getItem('roomandjob_last_listing_id');
    const savedScroll = sessionStorage.getItem('roomandjob_feed_scroll_pos');

    if (!lastListingId && !savedScroll) return;

    let attempts = 0;
    const maxAttempts = 6;

    const restoreScroll = () => {
      attempts++;
      let restored = false;

      // Priority 1: scroll to the exact listing card that was clicked
      if (lastListingId) {
        const targetCard = document.getElementById(`listing-${lastListingId}`);
        if (targetCard) {
          targetCard.scrollIntoView({ block: 'center', behavior: 'instant' });
          restored = true;
        }
      }

      // Priority 2: fallback to exact saved scrollY pixels
      if (!restored && savedScroll) {
        const scrollY = parseInt(savedScroll, 10);
        if (!isNaN(scrollY) && scrollY > 0) {
          window.scrollTo({ top: scrollY, behavior: 'instant' });
          restored = true;
        }
      }

      if (restored || attempts >= maxAttempts) {
        sessionStorage.removeItem('roomandjob_last_listing_id');
        sessionStorage.removeItem('roomandjob_feed_scroll_pos');
      } else {
        setTimeout(restoreScroll, 80);
      }
    };

    // Run after DOM has painted listings
    const timer = setTimeout(restoreScroll, 60);
    return () => clearTimeout(timer);
  }, [allListings]);

  // Handle tab switching & smooth scrolling:
  // - "all" (Home): shows hero banner and scrolls to the very top with hero banner
  // - "room", "job", "thought": scrolls directly to the available listings top
  const handleSelectTab = (tab: 'all' | 'room' | 'job' | 'thought') => {
    setActiveTab(tab);
    setSelectedCategory('');
    syncUrl(currentCountry, tab, selectedCity, '');

    if (tab === 'all') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setTimeout(() => {
        const feedElem = document.getElementById('listings-feed');
        if (feedElem) {
          const navOffset = 70;
          const targetY = feedElem.getBoundingClientRect().top + window.pageYOffset - navOffset;
          window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 50);
    }
  };

  // Sync tab from URL query params (e.g. /?tab=room) on initial load
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      if (tabParam === 'room' || tabParam === 'job' || tabParam === 'thought') {
        handleSelectTab(tabParam as any);
      }
    }
  }, []);

  const handleHeroPostClick = () => {
    if (!user) {
      openAuthModal('/post');
    } else {
      setIsPostTypeModalOpen(true);
    }
  };

  // Filter & Sort listings based on Country, City, Tab, Search query, Category, Verified, and Price Sort
  const filteredListings = useMemo(() => {
    const list = allListings.filter((item) => {
      // Country matching
      const itemCountry = item.country || (
        ['Delhi NCR', 'Delhi', 'New Delhi', 'Mumbai', 'Bengaluru', 'Bangalore', 'Pune', 'Hyderabad', 'Kolkata', 'Chandigarh'].includes(item.city)
          ? 'India'
          : ['Seoul', 'Ansan', 'Suwon', 'Busan', 'Daegu'].includes(item.city)
          ? 'South Korea'
          : ['Tokyo', 'Osaka', 'Nagoya', 'Fukuoka', 'Yokohama'].includes(item.city)
          ? 'Japan'
          : 'Nepal'
      );
      const countryMatches = itemCountry.toLowerCase() === currentCountry.toLowerCase();

      // City matching
      const cityMatches = selectedCity === 'All Cities' || item.city.toLowerCase() === selectedCity.toLowerCase();
      
      // Tab matching
      const tabMatches = activeTab === 'all' || item.type === activeTab;

      // Category matching
      const catMatches = !selectedCategory || item.category === selectedCategory;

      // Search query matching (area, title, category, landmark) for committed main feed
      const q = (committedSearchQuery || '').toLowerCase().trim();
      const searchMatches = !q || 
        item.title.toLowerCase().includes(q) ||
        item.area.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.landmark && item.landmark.toLowerCase().includes(q));

      // Verified only
      const verifiedMatches = !verifiedOnly || item.isStudentVerified || item.isPhoneVerified;

      // Commission matching
      let commissionMatches = true;
      if (commissionFilter === '0') {
        commissionMatches = item.commissionPercent === 0;
      } else if (commissionFilter === 'low') {
        commissionMatches = item.commissionPercent > 0 && item.commissionPercent <= 10;
      } else if (commissionFilter === 'mid') {
        commissionMatches = item.commissionPercent > 10 && item.commissionPercent <= 20;
      } else if (commissionFilter === 'high') {
        commissionMatches = item.commissionPercent > 20;
      }

      return countryMatches && cityMatches && tabMatches && catMatches && searchMatches && verifiedMatches && commissionMatches;
    });

    // Apply Sorting
    return list.sort((a, b) => {
      if (sortBy === 'price_asc') {
        return a.price - b.price;
      }
      if (sortBy === 'price_desc') {
        return b.price - a.price;
      }
      if (sortBy === 'popular') {
        return b.likesCount - a.likesCount;
      }
      return 0; // default newest
    });
  }, [allListings, currentCountry, selectedCity, activeTab, selectedCategory, committedSearchQuery, verifiedOnly, commissionFilter, sortBy]);

  // Search Results Mode is active ONLY AFTER user hits Enter, clicks Apply to Feed, or taps Search button
  const isSearchMode = Boolean(committedSearchQuery.trim());
  const originScrollPosRef = React.useRef<number>(0);

  // Track start of search so Back button restores exact origin scroll position (like Google)
  const handleSearchChange = (q: string) => {
    if (!committedSearchQuery.trim() && q.trim()) {
      originScrollPosRef.current = typeof window !== 'undefined' ? window.scrollY : 0;
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('roomandjob_search_origin_scroll', window.scrollY.toString());
      }
    }
    setSearchQuery(q);
  };

  const handleSearchSubmit = (query?: string) => {
    const finalQuery = (query !== undefined ? query : searchQuery).trim();
    if (!finalQuery) return;

    if (originScrollPosRef.current === 0 && typeof window !== 'undefined') {
      const saved = sessionStorage.getItem('roomandjob_search_origin_scroll');
      if (!saved) {
        sessionStorage.setItem('roomandjob_search_origin_scroll', window.scrollY.toString());
      }
    }
    if (typeof window !== 'undefined') {
      window.history.pushState({ isSearchMode: true }, '');
    }
    setCommittedSearchQuery(finalQuery);
    setSearchQuery(finalQuery);
    setIsSearchActive(false);
    // Scroll directly to the top so the search bar docks and search results take 100% full screen
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Google-style Back Action: dismisses search, restores default feed & previous scroll position, resets filters completely
  const handleBackToDefaultFeed = () => {
    setCommittedSearchQuery('');
    setSearchQuery('');
    setSelectedCity('All Cities');
    setSelectedCategory('');
    setCommissionFilter('all');
    setVerifiedOnly(false);
    setIsSearchActive(false);
    syncUrl(currentCountry, activeTab, 'All Cities', '');

    const originY = originScrollPosRef.current || (typeof window !== 'undefined' ? parseInt(sessionStorage.getItem('roomandjob_search_origin_scroll') || '0', 10) : 0);
    setTimeout(() => {
      window.scrollTo({ top: originY, behavior: 'smooth' });
    }, 40);
  };

  // Dedicated Reset All Filters handler
  const handleResetAllFilters = () => {
    setCommittedSearchQuery('');
    setSearchQuery('');
    setSelectedCity('All Cities');
    setSelectedCategory('');
    setCommissionFilter('all');
    setVerifiedOnly(false);
    syncUrl(currentCountry, activeTab, 'All Cities', '');
  };

  // Support browser Back/Forward navigation stepping through SEO URLs, search mode, & filters
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (typeof window !== 'undefined') {
        if (committedSearchQuery.trim() && !e.state?.isSearchMode) {
          handleBackToDefaultFeed();
          return;
        }

        const segments = window.location.pathname.split('/').filter(Boolean);
        const parsed = parseSeoPath(segments);

        setCurrentCountry(parsed.country);
        setActiveTab(parsed.tab);
        setSelectedCity(parsed.city);
        setSelectedCategory(parsed.category);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [committedSearchQuery]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F5F9]">
      
      {/* Navigation (With Country Selector Only) */}
      <Navbar
        currentCountry={currentCountry}
        onSelectCountry={handleCountryChange}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        isSearchActive={isSearchActive}
        isSearchMode={isSearchMode}
      />

      {/* Main Content Area */}
      <main className={`flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 md:pb-12 ${
        isSearchMode ? 'pt-16 sm:pt-20' : ''
      }`}>

        {/* Hero Banner / Highlight Carousel (Brand + Geo-Targeted Sponsored Ads: exclusively shown in All Listings / Home when NOT searching) */}
        {activeTab === 'all' && !isSearchMode && (
          <HeroBannerCarousel 
            currentCountry={currentCountry} 
            onPostClick={handleHeroPostClick} 
            onSelectTab={handleSelectTab}
          />
        )}

        {/* Scam Warning & Trust Alert Banner (Hidden during search to dedicate full vertical space to results) */}
        {!isSearchMode && (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3 bg-amber-50 border border-amber-200 px-3.5 py-2.5 rounded-xl text-amber-900 text-xs sm:text-sm mb-5 shadow-xs">
            <div className="flex items-start sm:items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#D96A00] flex-shrink-0 mt-0.5 sm:mt-0" />
              <span className="leading-snug">
                <strong>Trust &amp; Safety:</strong> Deal directly with verified persons [P] and agencies [A]. Always inspect the room or verify job terms in person before paying any agreed service charge.
              </span>
            </div>
            <Link href="/terms" className="text-[#073B70] font-bold underline whitespace-nowrap text-xs hover:text-[#052A50] self-end sm:self-auto">
              Safety Tips
            </Link>
          </div>
        )}

        {/* ATTACHED UNIFIED SEARCH & FILTER BAR */}
        <div id="listings-feed" className="scroll-mt-4">
          <FeedFilter
            currentCountry={currentCountry}
            selectedCity={selectedCity}
            onCityChange={handleCityChange}
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
            commissionFilter={commissionFilter}
            onCommissionFilterChange={setCommissionFilter}
            verifiedOnly={verifiedOnly}
            onVerifiedOnlyToggle={() => setVerifiedOnly(!verifiedOnly)}
            activeTab={activeTab}
            isSearchActive={isSearchActive}
            onSearchActiveChange={setIsSearchActive}
            onSearchSubmit={handleSearchSubmit}
            isSearchMode={isSearchMode}
            onBackToDefaultFeed={handleBackToDefaultFeed}
            onResetAllFilters={handleResetAllFilters}
            listings={filteredListings}
          />
        </div>

        {/* Feed Header with Result Count & Active Region on Left, Sorting Option on Right */}
        <div className="flex items-center justify-between mb-4 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-base sm:text-lg font-black text-[#263445] whitespace-nowrap">
              {activeTab === 'job' 
                ? 'Available Jobs' 
                : activeTab === 'room' 
                ? 'Rooms & Flats' 
                : activeTab === 'thought' 
                ? '💬 Community Thoughts (Chautari)' 
                : 'Live Feed'}
            </h1>
            <span className="text-xs font-bold bg-[#FFFFFF] border border-[#DDE3EA] px-2.5 py-0.5 rounded-full text-[#073B70] whitespace-nowrap">
              📍 {selectedCity === 'All Cities' ? currentCountry : `${selectedCity}, ${currentCountry}`} ({filteredListings.length})
            </span>
          </div>

          {/* Sorting Option Pill on Right Side (Desktop + Mobile) */}
          <div className="relative inline-flex items-center gap-1.5 bg-white border border-[#DDE3EA] hover:border-[#073B70] px-2.5 sm:px-3 py-1.5 rounded-xl shadow-2xs transition cursor-pointer flex-shrink-0">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#073B70] shrink-0 pointer-events-none" />
            <span className="text-xs font-bold text-[#073B70] pointer-events-none">
              {sortBy === 'price_asc' ? 'Price: Low-High' : sortBy === 'price_desc' ? 'Price: High-Low' : sortBy === 'popular' ? 'Popular' : 'Newest'}
            </span>
            <ChevronDown className="w-3 h-3 text-[#073B70] shrink-0 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 text-xs"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </div>

        {/* Listings Grid */}
        {filteredListings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredListings.map((listing) => (
              listing.type === 'thought' ? (
                <ThoughtCard key={listing.id} thought={listing} />
              ) : (
                <ListingCard key={listing.id} listing={listing} />
              )
            ))}
            {/* POST TYPE SELECTION MODAL */}
      <PostTypeModal
        isOpen={isPostTypeModalOpen}
        onClose={() => setIsPostTypeModalOpen(false)}
      />
    </div>
        ) : (
          <div className="bg-[#FFFFFF] rounded-2xl sm:rounded-3xl border border-[#DDE3EA] p-10 sm:p-14 text-center my-6 space-y-3">
            <MapPin className="w-12 h-12 text-gray-300 mx-auto" />
            <h3 className="text-base font-bold text-[#263445]">No listings found matching your filters</h3>
            <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto">
              Be the first to post a room or job opening in {selectedCity === 'All Cities' ? currentCountry : selectedCity} and earn commission!
            </p>
            <div className="pt-2 flex justify-center gap-2">
              <button 
                onClick={() => {
                  setSelectedCity('All Cities');
                  setSearchQuery('');
                  setSelectedCategory('');
                  setVerifiedOnly(false);
                  setSortBy('newest');
                }}
                className="px-4 py-2 bg-[#073B70] text-white rounded-xl text-xs font-bold hover:bg-[#052A50] transition"
              >
                Reset All Filters
              </button>

              <Link
                href="/post"
                className="px-4 py-2 bg-gradient-to-r from-[#FF7A00] to-[#FF5500] hover:from-[#e66a00] hover:to-[#e64a00] text-white rounded-xl text-xs font-black transition shadow-xs"
              >
                + Post Room or Job
              </Link>
    </div>
            {/* POST TYPE SELECTION MODAL */}
      <PostTypeModal
        isOpen={isPostTypeModalOpen}
        onClose={() => setIsPostTypeModalOpen(false)}
      />
    </div>
        )}

      </main>

      {/* Structured Multi-Column Footer */}
      <Footer />

      {/* POST TYPE SELECTION MODAL */}
      <PostTypeModal
        isOpen={isPostTypeModalOpen}
        onClose={() => setIsPostTypeModalOpen(false)}
      />
    </div>
  );
}
