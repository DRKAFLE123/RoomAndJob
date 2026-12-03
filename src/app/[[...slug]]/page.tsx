'use client';

import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { FeedFilter, SortOption } from '@/components/FeedFilter';
import { ListingCard } from '@/components/ListingCard';
import { ThoughtCard } from '@/components/ThoughtCard';
import { HeroBannerCarousel } from '@/components/HeroBannerCarousel';
import { PostTypeModal } from '@/components/PostTypeModal';
import { FeedLeftSidebar } from '@/components/FeedLeftSidebar';
import { FeedRightSidebar } from '@/components/FeedRightSidebar';
import { InFeedAdSlider } from '@/components/InFeedAdSlider';
import { UpgradePackageModal } from '@/components/UpgradePackageModal';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { Listing } from '@/types';
import { buildSeoPath, parseSeoPath } from '@/utils/seoUrl';
import {
  mapApiPostToListing,
  getCachedFeedListings,
  setCachedFeedListings,
  removeCachedFeedListing,
} from '@/lib/postMapper';
import {
  detectCountryFromTimezone,
  GeoCoords,
  getListingDistanceKm,
  resolveCountryAndCityFromCoords,
} from '@/lib/geoUtils';
import { 
  ShieldAlert, 
  Coins, 
  MapPin, 
  Lock, 
  ArrowRight,
  ArrowUpDown,
  ChevronDown,
  X,
  Search,
  Check,
  LocateFixed,
  Loader2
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
  const [jobShiftFilter, setJobShiftFilter] = useState<string>('all');
  const [jobTypeFilter, setJobTypeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [isSortOpen, setIsSortOpen] = useState<boolean>(false);
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [isSearchActive, setIsSearchActive] = useState<boolean>(false);
  const [isPostTypeModalOpen, setIsPostTypeModalOpen] = useState<boolean>(false);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState<boolean>(false);
  const [allListings, setAllListings] = useState<Listing[]>([]);
  const [isLoadingFeed, setIsLoadingFeed] = useState<boolean>(true);
  const [visibleCount, setVisibleCount] = useState<number>(10);
  const [showTrustBanner, setShowTrustBanner] = useState<boolean>(true);
  const [userCoords, setUserCoords] = useState<GeoCoords | null>(null);
  const [detectedCityLabel, setDetectedCityLabel] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [locationBannerDismissed, setLocationBannerDismissed] = useState<boolean>(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (localStorage.getItem('roomandjob_hide_trust_banner') === 'true') {
        setShowTrustBanner(false);
      }
      if (localStorage.getItem('roomandjob_hide_loc_banner') === 'true') {
        setLocationBannerDismissed(true);
      }
      if (new URLSearchParams(window.location.search).get('search') === '1') {
        setIsSearchActive(true);
      }

      // Restore cached device GPS coordinates for this session
      try {
        const cachedCoords = sessionStorage.getItem('roomandjob_user_coords');
        if (cachedCoords) {
          const parsed = JSON.parse(cachedCoords);
          if (typeof parsed?.lat === 'number' && typeof parsed?.lng === 'number') {
            setUserCoords({ lat: parsed.lat, lng: parsed.lng });
            if (typeof parsed.city === 'string') setDetectedCityLabel(parsed.city);
            setSortBy('nearest');
          }
        }
      } catch {}

      // Automatic countrywide filter on initial entry when no explicit SEO path or manual override exists
      const pathSegments = window.location.pathname.split('/').filter(Boolean);
      const savedManualCountry = localStorage.getItem('roomandjob_country');

      if (pathSegments.length === 0) {
        if (
          savedManualCountry === 'Nepal' ||
          savedManualCountry === 'India' ||
          savedManualCountry === 'South Korea' ||
          savedManualCountry === 'Japan'
        ) {
          setCurrentCountry(savedManualCountry);
        } else {
          const tzCountry = detectCountryFromTimezone();
          if (tzCountry) {
            setCurrentCountry(tzCountry);
            setSelectedCity('All Cities');
          }

          fetch('/api/location/detect')
            .then((r) => r.json())
            .then((geo) => {
              if (geo?.country && !localStorage.getItem('roomandjob_country')) {
                setCurrentCountry(geo.country);
                setSelectedCity('All Cities');
                const targetPath = buildSeoPath({ country: geo.country, tab: 'all' });
                if (window.location.pathname === '/' && targetPath !== '/') {
                  window.history.replaceState({ country: geo.country, tab: 'all' }, '', targetPath);
                }
              }
            })
            .catch(() => {});
        }
      }
    }
  }, []);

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

  // Request GPS location access -> auto-select country filter + sort nearest
  const handleRequestLocation = useCallback(() => {
    if (typeof window === 'undefined' || typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationError('Location access is not supported by your browser.');
      return;
    }

    setLocationError(null);
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: GeoCoords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        const resolved = resolveCountryAndCityFromCoords(coords.lat, coords.lng);
        setUserCoords(coords);
        setIsLocating(false);
        setLocationBannerDismissed(true);

        if (resolved) {
          setCurrentCountry(resolved.country);
          setSelectedCity('All Cities');
          setSelectedCategory('');
          setDetectedCityLabel(resolved.nearestCity);
          localStorage.setItem('roomandjob_country', resolved.country);
          syncUrl(resolved.country, activeTab, 'All Cities', '');

          try {
            sessionStorage.setItem(
              'roomandjob_user_coords',
              JSON.stringify({ lat: coords.lat, lng: coords.lng, city: resolved.nearestCity })
            );
          } catch {}
        }

        setSortBy('nearest');
      },
      (err) => {
        setIsLocating(false);
        setLocationError(
          err?.code === 1
            ? 'Location permission denied. You can still choose your country & city manually.'
            : 'Could not detect device location right now.'
        );
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  }, [activeTab, syncUrl]);

  const handleClearLocation = useCallback(() => {
    setUserCoords(null);
    setDetectedCityLabel(null);
    setLocationError(null);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('roomandjob_user_coords');
    }
    if (sortBy === 'nearest') {
      setSortBy('newest');
    }
  }, [sortBy]);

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

  // Hydrate instant cached feed on mount, then refresh silently from PostgreSQL
  useEffect(() => {
    const cached = getCachedFeedListings();
    if (cached && cached.length > 0) {
      setAllListings(cached);
      setIsLoadingFeed(false);
    }

    let cancelled = false;
    async function fetchLivePosts() {
      try {
        if (!cached || cached.length === 0) {
          setIsLoadingFeed(true);
        }
        const res = await fetch('/api/posts', { cache: 'no-store' });
        const data = await res.json();
        if (cancelled) return;
        if (data.posts && data.posts.length > 0) {
          const formattedPosts: Listing[] = data.posts.map((p: any) => mapApiPostToListing(p));
          setAllListings(formattedPosts);
          setCachedFeedListings(formattedPosts);
        } else if (!cached || cached.length === 0) {
          setAllListings([]);
        } else {
          setAllListings([]);
          setCachedFeedListings([]);
        }
      } catch (err) {
        console.error('Failed to load listings from database', err);
        if (!cancelled && (!cached || cached.length === 0)) {
          setAllListings([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoadingFeed(false);
        }
      }
    }
    fetchLivePosts();
    return () => {
      cancelled = true;
    };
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
    if (tab === 'room' || tab === 'thought') {
      setJobShiftFilter('all');
      setJobTypeFilter('all');
    }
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

  // Precompute distances when user location is active
  const listingDistances = useMemo(() => {
    const map = new Map<string, number>();
    if (!userCoords) return map;
    for (const item of allListings) {
      if (item.type === 'thought') continue;
      const dist = getListingDistanceKm(userCoords, item);
      if (typeof dist === 'number' && Number.isFinite(dist)) {
        map.set(item.id, dist);
      }
    }
    return map;
  }, [allListings, userCoords]);

  // Filter & Sort listings based on Country, City, Tab, Search query, Category, Verified, and Price / Nearest Sort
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

      // Job Shift matching (Day, Evening, Night, 24 Hours)
      let jobShiftMatches = true;
      if (jobShiftFilter !== 'all') {
        if (item.type !== 'job') {
          jobShiftMatches = false;
        } else {
          const shiftText = `${item.workingHours || ''} ${item.jobType || ''} ${item.title || ''} ${item.requirements || ''}`.toLowerCase();
          if (jobShiftFilter === '24h') {
            jobShiftMatches = Boolean(item.is24Hours) || /24\s*h/i.test(shiftText);
          } else if (jobShiftFilter === 'day') {
            jobShiftMatches = !item.is24Hours && /(day\s*shift|morning\s*shift|\bday\b)/i.test(shiftText);
          } else if (jobShiftFilter === 'evening') {
            jobShiftMatches = !item.is24Hours && /\bevening\b/i.test(shiftText);
          } else if (jobShiftFilter === 'night') {
            jobShiftMatches = !item.is24Hours && /\bnight\b/i.test(shiftText);
          }
        }
      }

      // Job Type matching (Paid Intern, Unpaid Intern, Full-Time)
      let jobTypeMatches = true;
      if (jobTypeFilter !== 'all') {
        if (item.type !== 'job') {
          jobTypeMatches = false;
        } else {
          const typeText = `${item.jobType || ''} ${item.title || ''}`.toLowerCase();
          if (jobTypeFilter === 'paid_intern') {
            jobTypeMatches =
              /paid[\s_-]*intern/i.test(typeText) ||
              (/intern/i.test(typeText) && item.price > 0 && !/\bunpaid\b/i.test(typeText));
          } else if (jobTypeFilter === 'unpaid_intern') {
            jobTypeMatches =
              /\bunpaid\b/i.test(typeText) || (/intern/i.test(typeText) && item.price === 0);
          } else if (jobTypeFilter === 'full_time') {
            jobTypeMatches = /full[\s-]*time/i.test(typeText);
          }
        }
      }

      return countryMatches && cityMatches && tabMatches && catMatches && searchMatches && verifiedMatches && commissionMatches && jobShiftMatches && jobTypeMatches;
    });

    // Apply Sorting
    return list.sort((a, b) => {
      if (sortBy === 'nearest' && userCoords) {
        const distA = listingDistances.get(a.id) ?? Number.POSITIVE_INFINITY;
        const distB = listingDistances.get(b.id) ?? Number.POSITIVE_INFINITY;
        if (distA !== distB) return distA - distB;
      }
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
  }, [allListings, currentCountry, selectedCity, activeTab, selectedCategory, committedSearchQuery, verifiedOnly, commissionFilter, jobShiftFilter, jobTypeFilter, sortBy, userCoords, listingDistances]);

  // Country-level tab counts for Left Sidebar
  const tabCounts = useMemo(() => {
    const countryItems = allListings.filter((item) => {
      const itemCountry = item.country || 'Nepal';
      return itemCountry.toLowerCase() === currentCountry.toLowerCase();
    });
    return {
      all: countryItems.length,
      room: countryItems.filter((i) => i.type === 'room').length,
      job: countryItems.filter((i) => i.type === 'job').length,
      thought: countryItems.filter((i) => i.type === 'thought').length,
    };
  }, [allListings, currentCountry]);

  // Reset pagination when feed filters change
  useEffect(() => {
    setVisibleCount(10);
  }, [currentCountry, selectedCity, activeTab, selectedCategory, committedSearchQuery, verifiedOnly, commissionFilter, jobShiftFilter, jobTypeFilter, sortBy]);

  // Progressive infinite scroll via IntersectionObserver
  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + 10, filteredListings.length));
        }
      },
      { rootMargin: '300px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [filteredListings.length]);

  const visibleListings = useMemo(
    () => filteredListings.slice(0, visibleCount),
    [filteredListings, visibleCount]
  );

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
    setJobShiftFilter('all');
    setJobTypeFilter('all');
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
    setJobShiftFilter('all');
    setJobTypeFilter('all');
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
        onOpenSearch={() => setIsSearchActive(true)}
      />

      {/* Main Content Area */}
      <main className={`flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-6 pb-24 md:pb-12 ${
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

        {/* Scam Warning & Trust Alert Banner (Dismissible via top-right X icon) */}
        {!isSearchMode && showTrustBanner && (
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3 bg-amber-50 border border-amber-200 px-3.5 py-2.5 pr-9 sm:pr-10 rounded-xl text-amber-900 text-xs sm:text-sm mb-5 shadow-xs">
            <div className="flex items-start sm:items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#D96A00] flex-shrink-0 mt-0.5 sm:mt-0" />
              <span className="leading-snug">
                <strong>Trust &amp; Safety:</strong> Deal directly with verified persons [P] and agencies [A]. Always inspect the room or verify job terms in person before paying any agreed service charge.
              </span>
            </div>
            <Link href="/terms" className="text-[#073B70] font-bold underline whitespace-nowrap text-xs hover:text-[#052A50] self-end sm:self-auto shrink-0">
              Safety Tips
            </Link>
            <button
              type="button"
              onClick={() => {
                setShowTrustBanner(false);
                if (typeof window !== 'undefined') {
                  localStorage.setItem('roomandjob_hide_trust_banner', 'true');
                }
              }}
              aria-label="Dismiss Trust & Safety notice"
              title="Dismiss notice"
              className="absolute top-2 right-2 p-1 rounded-full text-amber-700/70 hover:text-amber-950 hover:bg-amber-200/60 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 3-ZONE MODERN FEED LAYOUT: Left Filters/Plan | Center 1-Card News Feed + In-Feed Slider Ads | Right Sponsors/Notices */}
        <div className="lg:grid lg:grid-cols-12 lg:gap-6 items-start">
          
          {/* LEFT SIDEBAR (Desktop only, sticky — Filters, Categories & User Plan) */}
          <div className="hidden lg:block lg:col-span-3 sticky top-20">
            <FeedLeftSidebar
              currentCountry={currentCountry}
              activeTab={activeTab}
              selectedCity={selectedCity}
              onCityChange={handleCityChange}
              selectedCategory={selectedCategory}
              onCategoryChange={handleCategoryChange}
              commissionFilter={commissionFilter}
              onCommissionFilterChange={setCommissionFilter}
              verifiedOnly={verifiedOnly}
              onVerifiedOnlyToggle={() => setVerifiedOnly(!verifiedOnly)}
              jobShiftFilter={jobShiftFilter}
              onJobShiftFilterChange={setJobShiftFilter}
              jobTypeFilter={jobTypeFilter}
              onJobTypeFilterChange={setJobTypeFilter}
              onResetAllFilters={handleResetAllFilters}
              onOpenUpgradeModal={() => setIsUpgradeModalOpen(true)}
              hasUserLocation={Boolean(userCoords)}
              detectedCityLabel={detectedCityLabel}
              isLocating={isLocating}
              onRequestLocation={handleRequestLocation}
              onClearLocation={handleClearLocation}
            />
          </div>

          {/* CENTER STREAM: Single-Column Facebook/TikTok-Style 1-Card Feed */}
          <div className="lg:col-span-6 w-full max-w-[620px] mx-auto">

            {/* ATTACHED UNIFIED SEARCH BAR */}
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
                jobShiftFilter={jobShiftFilter}
                onJobShiftFilterChange={setJobShiftFilter}
                jobTypeFilter={jobTypeFilter}
                onJobTypeFilterChange={setJobTypeFilter}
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

            {/* Friendly Location Permission Card (asks user cleanly to unlock nearest & automatic country filter) */}
            {!userCoords && !locationBannerDismissed && !isSearchMode && (
              <div className="mb-3 sm:mb-4 p-3 sm:p-3.5 rounded-2xl bg-white border border-[#CFE0F5] shadow-xs flex items-center justify-between gap-2.5 animate-in fade-in">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#EEF4FF] border border-[#CFE0FC] text-[#073B70] flex items-center justify-center shrink-0">
                    <LocateFixed className="w-4 h-4 text-[#FF8500]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#073B70] leading-tight">
                      Find nearest rooms &amp; jobs around you
                    </p>
                    <p className="text-[11px] text-gray-500 leading-snug mt-0.5 truncate sm:whitespace-normal">
                      Allow location to auto-select your country &amp; sort closest listings first.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={isLocating}
                    onClick={handleRequestLocation}
                    className="px-3 py-1.5 rounded-xl bg-[#073B70] hover:bg-[#052A50] text-white text-[11px] font-bold flex items-center gap-1 shadow-2xs transition cursor-pointer disabled:opacity-60"
                  >
                    {isLocating && <Loader2 className="w-3 h-3 animate-spin" />}
                    <span>{isLocating ? 'Locating...' : 'Allow Location'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLocationBannerDismissed(true);
                      if (typeof window !== 'undefined') {
                        localStorage.setItem('roomandjob_hide_loc_banner', 'true');
                      }
                    }}
                    title="Dismiss location prompt"
                    aria-label="Not now"
                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {locationError && (
              <div className="mb-3 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-900 flex items-center justify-between gap-2">
                <span>{locationError}</span>
                <button
                  type="button"
                  onClick={() => setLocationError(null)}
                  className="text-amber-700 hover:text-amber-950 p-0.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Feed Header with Result Count & Active Region on Left, Nearest + Sorting Option on Right */}
            <div className="flex items-center justify-between mb-3 sm:mb-4 gap-2">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
                <h1 className="text-sm sm:text-lg font-black text-[#263445] whitespace-nowrap shrink-0">
                  {activeTab === 'job' 
                    ? 'Available Jobs' 
                    : activeTab === 'room' 
                    ? 'Rooms & Flats' 
                    : activeTab === 'thought' 
                    ? '💬 Thoughts' 
                    : 'Live Feed'}
                </h1>
                <span className="text-[11px] sm:text-xs font-bold bg-[#FFFFFF] border border-[#DDE3EA] px-2 sm:px-2.5 py-0.5 rounded-full text-[#073B70] truncate max-w-[140px] sm:max-w-none">
                  📍 {selectedCity === 'All Cities' ? currentCountry : `${selectedCity}`} ({filteredListings.length})
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {/* Quick Nearest Toggle Pill */}
                <button
                  type="button"
                  disabled={isLocating}
                  onClick={() => {
                    if (userCoords) {
                      setSortBy((prev) => (prev === 'nearest' ? 'newest' : 'nearest'));
                    } else {
                      handleRequestLocation();
                    }
                  }}
                  title={userCoords ? 'Toggle sorting by nearest distance' : 'Use GPS location to show nearest'}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-[11px] sm:text-xs font-bold transition shadow-2xs cursor-pointer ${
                    userCoords && sortBy === 'nearest'
                      ? 'bg-emerald-50 border-emerald-300 text-[#1E9E5A]'
                      : 'bg-white border-[#DDE3EA] hover:border-[#073B70] text-[#073B70]'
                  }`}
                >
                  {isLocating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF8500]" />
                  ) : (
                    <LocateFixed className={`w-3.5 h-3.5 ${userCoords && sortBy === 'nearest' ? 'text-[#1E9E5A]' : 'text-[#FF8500]'}`} />
                  )}
                  <span className="hidden xs:inline sm:inline">
                    {userCoords && sortBy === 'nearest' ? 'Nearest' : 'Near Me'}
                  </span>
                </button>

                {/* Responsive Sorting Dropdown on Right Side */}
                <div className="relative flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsSortOpen((prev) => !prev)}
                    aria-expanded={isSortOpen}
                    aria-label="Sort listings"
                    className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-bold transition shadow-2xs cursor-pointer ${
                      isSortOpen
                        ? 'bg-white border-[#073B70] text-[#073B70] ring-2 ring-[#073B70]/10'
                        : 'bg-white border-[#DDE3EA] hover:border-[#073B70] text-[#073B70]'
                    }`}
                  >
                    <ArrowUpDown className="w-3.5 h-3.5 text-[#073B70] shrink-0" />
                    <span className="text-[11px] sm:text-xs font-bold whitespace-nowrap">
                      {sortBy === 'nearest'
                        ? 'Nearest'
                        : sortBy === 'price_asc'
                        ? 'Low-High'
                        : sortBy === 'price_desc'
                        ? 'High-Low'
                        : sortBy === 'popular'
                        ? 'Popular'
                        : 'Newest'}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[#073B70] shrink-0 transition-transform duration-200 ${
                        isSortOpen ? 'rotate-180' : 'opacity-70'
                      }`}
                    />
                  </button>

                  {isSortOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-20"
                        onClick={() => setIsSortOpen(false)}
                      />
                      <div className="absolute right-0 mt-2 w-48 max-w-[calc(100vw-24px)] bg-white rounded-2xl shadow-2xl border border-[#DDE3EA] py-1.5 z-30 animate-in fade-in zoom-in-95">
                        <div className="px-3 py-1 text-[10px] font-black uppercase tracking-wider text-gray-400 border-b border-gray-100 mb-1">
                          Sort Feed By
                        </div>
                        {[
                          { value: 'nearest' as SortOption, label: 'Nearest First (GPS)' },
                          { value: 'newest' as SortOption, label: 'Newest First' },
                          { value: 'price_asc' as SortOption, label: 'Price: Low to High' },
                          { value: 'price_desc' as SortOption, label: 'Price: High to Low' },
                          { value: 'popular' as SortOption, label: 'Most Popular' },
                        ].map((opt) => {
                          const isSelected = sortBy === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => {
                                if (opt.value === 'nearest' && !userCoords) {
                                  handleRequestLocation();
                                } else {
                                  setSortBy(opt.value);
                                }
                                setIsSortOpen(false);
                              }}
                              className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition cursor-pointer ${
                                isSelected
                                  ? 'bg-[#073B70]/10 text-[#073B70] font-black'
                                  : 'text-[#263445] hover:bg-[#F2F5F9] font-semibold'
                              }`}
                            >
                              <span>{opt.label}</span>
                              {isSelected && <Check className="w-3.5 h-3.5 text-[#073B70] shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* 1-CARD VERTICAL STREAM (Facebook & TikTok Scroll Habit + In-Feed Slider Ads) */}
            {isLoadingFeed && allListings.length === 0 ? (
              <div className="space-y-3 sm:space-y-5" aria-busy="true" aria-label="Loading feed">
                {[0, 1, 2].map((skeletonIdx) => (
                  <div
                    key={skeletonIdx}
                    className="-mx-3 sm:mx-0 rounded-none sm:rounded-3xl border-y sm:border border-[#DDE3EA] bg-white overflow-hidden shadow-xs animate-pulse"
                  >
                    <div className="px-4 py-3 flex items-center justify-between border-b border-[#F2F5F9]">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-full bg-slate-200" />
                        <div className="space-y-1.5">
                          <div className="h-3 w-28 bg-slate-200 rounded" />
                          <div className="h-2.5 w-20 bg-slate-100 rounded" />
                        </div>
                      </div>
                      <div className="h-6 w-16 bg-slate-100 rounded-xl" />
                    </div>
                    <div className="h-[245px] sm:h-[320px] bg-slate-100" />
                    <div className="p-4 space-y-2.5">
                      <div className="h-5 w-32 bg-slate-200 rounded" />
                      <div className="h-4 w-3/4 bg-slate-200 rounded" />
                      <div className="h-3 w-1/2 bg-slate-100 rounded" />
                      <div className="pt-3 border-t border-[#F2F5F9] flex justify-between items-center">
                        <div className="flex gap-4">
                          <div className="h-4 w-10 bg-slate-100 rounded" />
                          <div className="h-4 w-10 bg-slate-100 rounded" />
                        </div>
                        <div className="h-8 w-24 bg-slate-200 rounded-full" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : visibleListings.length > 0 ? (
              <div className="space-y-2.5 sm:space-y-5">
                {visibleListings.map((listing, idx) => {
                  const showSliderAd = !isSearchMode && (idx === 3 || (idx > 3 && (idx - 3) % 5 === 0));
                  const adSlotIndex = idx === 3 ? 0 : Math.floor((idx - 3) / 5);
                  const distKm = listingDistances.get(listing.id) ?? null;

                  const handleRemoveFromFeed = (id: string) => {
                    removeCachedFeedListing(id);
                    setAllListings((prev) => prev.filter((item) => item.id !== id));
                  };

                  return (
                    <React.Fragment key={listing.id}>
                      {listing.type === 'thought' ? (
                        <ThoughtCard
                          thought={listing}
                          fullBleedMobile
                          onRemoveListing={handleRemoveFromFeed}
                        />
                      ) : (
                        <ListingCard
                          listing={listing}
                          fullBleedMobile
                          distanceKm={distKm}
                          onRemoveListing={handleRemoveFromFeed}
                        />
                      )}
                      {showSliderAd && (
                        <InFeedAdSlider
                          currentCountry={currentCountry}
                          slotOffset={adSlotIndex}
                          fullBleedMobile
                        />
                      )}
                    </React.Fragment>
                  );
                })}

                {/* Progressive Infinite Scroll Sentinel + Fallback Load More */}
                {visibleCount < filteredListings.length && (
                  <div ref={loadMoreRef} className="pt-2 pb-4 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => Math.min(prev + 10, filteredListings.length))}
                      className="px-5 py-2.5 rounded-full bg-white border border-[#DDE3EA] hover:border-[#073B70] text-xs font-bold text-[#073B70] shadow-2xs transition cursor-pointer"
                    >
                      Load More ({filteredListings.length - visibleCount} remaining)
                    </button>
                  </div>
                )}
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
                    onClick={handleResetAllFilters}
                    className="px-4 py-2 bg-[#073B70] text-white rounded-xl text-xs font-bold hover:bg-[#052A50] transition shadow-2xs active:scale-95 cursor-pointer"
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
              </div>
            )}
          </div>

          {/* RIGHT SIDEBAR (Desktop only, sticky — Blank unless active Sponsors or Important Notices exist) */}
          <div className="hidden lg:block lg:col-span-3 sticky top-20">
            <FeedRightSidebar currentCountry={currentCountry} />
          </div>

        </div>

      </main>

      {/* Structured Multi-Column Footer */}
      <Footer />

      {/* POST TYPE SELECTION MODAL */}
      <PostTypeModal
        isOpen={isPostTypeModalOpen}
        onClose={() => setIsPostTypeModalOpen(false)}
      />

      {/* UPGRADE PLAN MODAL (Triggered from Left Sidebar Plan Card) */}
      <UpgradePackageModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
      />
    </div>
  );
}
