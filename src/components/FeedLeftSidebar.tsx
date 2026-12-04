'use client';

import React, { useState } from 'react';
import {
  Crown,
  MapPin,
  ShieldCheck,
  Coins,
  RotateCcw,
  SlidersHorizontal,
  LogIn,
  Check,
  Clock,
  Briefcase,
  LocateFixed,
  Loader2,
  X,
} from 'lucide-react';
import { FilterDropdown, FilterDropdownGroup } from '@/components/FilterDropdown';
import { useAuth } from '@/context/AuthContext';
import { CITIES_BY_COUNTRY } from '@/data/starterAreas';
import { getRoomCategoriesForCountry } from '@/data/roomCategories';
import { getJobCategoriesForCountry } from '@/data/jobCategories';
import { lookupCityCount } from '@/lib/filterCounts';

interface FeedLeftSidebarProps {
  currentCountry: string;
  activeTab: 'all' | 'room' | 'job' | 'thought';
  selectedCity: string;
  onCityChange: (city: string) => void;
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
  commissionFilter: string;
  onCommissionFilterChange: (comm: string) => void;
  verifiedOnly: boolean;
  onVerifiedOnlyToggle: () => void;
  jobShiftFilter?: string;
  onJobShiftFilterChange?: (shift: string) => void;
  jobTypeFilter?: string;
  onJobTypeFilterChange?: (type: string) => void;
  onResetAllFilters: () => void;
  onOpenUpgradeModal: () => void;
  hasUserLocation?: boolean;
  detectedCityLabel?: string | null;
  isLocating?: boolean;
  onRequestLocation?: () => void;
  onClearLocation?: () => void;
  cityCounts?: Record<string, number>;
  categoryCounts?: Record<string, number>;
}

const THOUGHT_CATEGORIES = [
  'All Thoughts',
  'Seeker Looking',
  'Area Question',
  'Rental Advice',
  'Scam Alert',
  'Selling Furniture',
  'Selling Furnished Room',
  'Community Discussion',
];

export const FeedLeftSidebar: React.FC<FeedLeftSidebarProps> = ({
  currentCountry,
  activeTab,
  selectedCity,
  onCityChange,
  selectedCategory,
  onCategoryChange,
  commissionFilter,
  onCommissionFilterChange,
  verifiedOnly,
  onVerifiedOnlyToggle,
  jobShiftFilter = 'all',
  onJobShiftFilterChange,
  jobTypeFilter = 'all',
  onJobTypeFilterChange,
  onResetAllFilters,
  onOpenUpgradeModal,
  hasUserLocation = false,
  detectedCityLabel = null,
  isLocating = false,
  onRequestLocation,
  onClearLocation,
  cityCounts,
  categoryCounts,
}) => {
  const { user, openAuthModal } = useAuth();
  const [openDropdown, setOpenDropdown] = useState<'city' | 'commission' | 'category' | 'shift' | 'jobType' | null>(null);

  const toggleDropdown = (id: 'city' | 'commission' | 'category' | 'shift' | 'jobType') => {
    setOpenDropdown((prev) => (prev === id ? null : id));
  };

  const cities = CITIES_BY_COUNTRY[currentCountry] || CITIES_BY_COUNTRY['Nepal'];
  const roomCategories = getRoomCategoriesForCountry(currentCountry);
  const jobCategories = getJobCategoriesForCountry(currentCountry);
  const thoughtCategoryItems = THOUGHT_CATEGORIES.filter((c) => c !== 'All Thoughts');

  const getCatCount = (cat: string) => (categoryCounts ? categoryCounts[cat] ?? 0 : undefined);
  const allCatCount = categoryCounts ? categoryCounts.__ALL__ ?? 0 : undefined;

  const categoryGroups: FilterDropdownGroup[] =
    activeTab === 'job'
      ? [
          {
            options: [
              { value: '', label: 'All Jobs', count: allCatCount },
              ...jobCategories.map((c) => ({ value: c, label: c, count: getCatCount(c) })),
            ],
          },
        ]
      : activeTab === 'room'
      ? [
          {
            options: [
              { value: '', label: 'All Rooms', count: allCatCount },
              ...roomCategories.map((c) => ({ value: c, label: c, count: getCatCount(c) })),
            ],
          },
        ]
      : activeTab === 'thought'
      ? [
          {
            options: THOUGHT_CATEGORIES.map((c) => ({
              value: c.startsWith('All') ? '' : c,
              label: c,
              count: c.startsWith('All') ? allCatCount : getCatCount(c),
            })),
          },
        ]
      : [
          { options: [{ value: '', label: 'All Categories', count: allCatCount }] },
          {
            label: 'Jobs & Hiring',
            options: jobCategories.map((c) => ({ value: c, label: c, count: getCatCount(c) })),
          },
          {
            label: 'Rooms & Flats',
            options: roomCategories.map((c) => ({ value: c, label: c, count: getCatCount(c) })),
          },
          {
            label: 'Chautari Thoughts',
            options: thoughtCategoryItems.map((c) => ({ value: c, label: c, count: getCatCount(c) })),
          },
        ];

  const hasActiveFilter =
    selectedCity !== 'All Cities' ||
    Boolean(selectedCategory) ||
    commissionFilter !== 'all' ||
    jobShiftFilter !== 'all' ||
    jobTypeFilter !== 'all' ||
    verifiedOnly;

  return (
    <aside className="space-y-4">
      {/* 1. CATEGORIES & FILTERS (Starts right at the top) */}
      <div className="bg-white rounded-3xl border border-[#DDE3EA] p-4 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-[#073B70] flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#FF8500]" />
            <span>Filters &amp; Categories</span>
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={onResetAllFilters}
              className="text-[11px] font-bold text-[#FF7A00] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Nearest Location Quick Action */}
        {onRequestLocation && (
          <div className="p-2.5 rounded-2xl bg-[#F8FBFF] border border-[#DCE6F5] flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={isLocating}
              onClick={onRequestLocation}
              className="flex items-center gap-1.5 text-left text-xs font-bold text-[#073B70] hover:text-[#FF8500] transition cursor-pointer min-w-0 flex-1"
            >
              {isLocating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF8500] shrink-0" />
              ) : (
                <LocateFixed className={`w-3.5 h-3.5 shrink-0 ${hasUserLocation ? 'text-[#1E9E5A]' : 'text-[#FF8500]'}`} />
              )}
              <span className="truncate">
                {isLocating
                  ? 'Detecting location...'
                  : hasUserLocation
                  ? `Nearest (${detectedCityLabel || currentCountry})`
                  : 'Show Nearest to Me'}
              </span>
            </button>
            {hasUserLocation && onClearLocation && (
              <button
                type="button"
                onClick={onClearLocation}
                title="Clear location filter"
                aria-label="Clear location"
                className="p-1 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* City Selector */}
        <div>
          <label className="text-[11px] font-bold text-gray-500 flex items-center gap-1 mb-1.5">
            <MapPin className="w-3 h-3 text-[#FF8500]" />
            <span>City / District ({currentCountry})</span>
          </label>
          <FilterDropdown
            value={selectedCity}
            onChange={onCityChange}
            groups={[{ options: cities.map((c) => ({ value: c, label: c, count: lookupCityCount(cityCounts, c) })) }]}
            isOpen={openDropdown === 'city'}
            onToggle={() => toggleDropdown('city')}
            onClose={() => setOpenDropdown(null)}
          />
        </div>

        {/* Service Charge Filter */}
        <div>
          <label className="text-[11px] font-bold text-gray-500 flex items-center gap-1 mb-1.5">
            <Coins className="w-3 h-3 text-[#FF8500]" />
            <span>Service Charge</span>
          </label>
          <FilterDropdown
            value={commissionFilter}
            onChange={onCommissionFilterChange}
            groups={[
              {
                options: [
                  { value: 'all', label: 'All Service Charges' },
                  { value: '0', label: '0% (Free Direct Deal)' },
                  { value: 'low', label: 'Up to 10%' },
                  { value: 'mid', label: '10% – 20%' },
                  { value: 'high', label: '20%+' },
                ],
              },
            ]}
            isOpen={openDropdown === 'commission'}
            onToggle={() => toggleDropdown('commission')}
            onClose={() => setOpenDropdown(null)}
          />
        </div>

        {/* Categories Dropdown (All Room, Job & Thought categories) */}
        <div>
          <label className="text-[11px] font-bold text-gray-500 flex items-center gap-1 mb-1.5">
            <SlidersHorizontal className="w-3 h-3 text-[#FF8500]" />
            <span>
              {activeTab === 'job'
                ? 'Job Category'
                : activeTab === 'room'
                ? 'Room Category'
                : activeTab === 'thought'
                ? 'Thought Category'
                : 'Categories'}
            </span>
          </label>
          <FilterDropdown
            value={selectedCategory}
            onChange={onCategoryChange}
            groups={categoryGroups}
            placeholder="All Categories"
            isOpen={openDropdown === 'category'}
            onToggle={() => toggleDropdown('category')}
            onClose={() => setOpenDropdown(null)}
          />
        </div>

        {/* Job Filters: Work Shift & Pay Type Dropdowns */}
        {(activeTab === 'job' || activeTab === 'all') && (
          <div className="space-y-3 pt-2 border-t border-gray-100">
            <div>
              <label className="text-[11px] font-bold text-gray-500 flex items-center gap-1 mb-1.5">
                <Clock className="w-3 h-3 text-[#FF8500]" />
                <span>Job Shift</span>
              </label>
              <FilterDropdown
                value={jobShiftFilter}
                onChange={(val) => onJobShiftFilterChange?.(val)}
                groups={[
                  {
                    options: [
                      { value: 'all', label: 'All Shifts' },
                      { value: 'day', label: 'Day Shift' },
                      { value: 'evening', label: 'Evening Shift' },
                      { value: 'night', label: 'Night Shift' },
                      { value: '24h', label: '24 Hours' },
                    ],
                  },
                ]}
                isOpen={openDropdown === 'shift'}
                onToggle={() => toggleDropdown('shift')}
                onClose={() => setOpenDropdown(null)}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-gray-500 flex items-center gap-1 mb-1.5">
                <Briefcase className="w-3 h-3 text-[#FF8500]" />
                <span>Job Type</span>
              </label>
              <FilterDropdown
                value={jobTypeFilter}
                onChange={(val) => onJobTypeFilterChange?.(val)}
                groups={[
                  {
                    options: [
                      { value: 'all', label: 'All Job Types' },
                      { value: 'paid_intern', label: 'Paid Intern' },
                      { value: 'unpaid_intern', label: 'Unpaid Intern' },
                      { value: 'full_time', label: 'Full-Time' },
                    ],
                  },
                ]}
                isOpen={openDropdown === 'jobType'}
                onToggle={() => toggleDropdown('jobType')}
                onClose={() => setOpenDropdown(null)}
              />
            </div>
          </div>
        )}

        {/* Verified Only Toggle */}
        <button
          type="button"
          onClick={onVerifiedOnlyToggle}
          className={`w-full px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between transition cursor-pointer ${
            verifiedOnly
              ? 'bg-emerald-50 border-emerald-300 text-[#1E9E5A]'
              : 'bg-[#F2F5F9] border-[#DDE3EA] text-[#263445] hover:border-[#073B70]'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verified Posters Only</span>
          </span>
          {verifiedOnly && <Check className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* 2. USER PROFILE & PLAN / LOGIN CARD (Placed after filters since Log In is in top-right navbar) */}
      <div className="bg-white rounded-3xl border border-[#DDE3EA] p-4 shadow-xs space-y-3">
        {user ? (
          <>
            <div className="flex items-center gap-3 min-w-0">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name || 'User'}
                  className="w-10 h-10 rounded-full object-cover border border-[#073B70]/20 shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[#073B70] text-white flex items-center justify-center font-black text-sm shrink-0">
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-sm text-[#263445] truncate">
                    {user.name || 'Member'}
                  </span>
                  {user.posterRole && (
                    <span className="text-[10px] font-black px-1.5 py-0.2 rounded-full bg-[#F2F5F9] border border-[#DDE3EA] text-[#073B70]">
                      {user.posterRole === 'agency' ? 'A' : 'P'}
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-gray-500 block truncate">
                  Direct Deal Account
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-[#F2F5F9] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-[#FF8500]" />
                <span className="text-xs font-bold text-[#263445]">
                  Plan:{' '}
                  <span className="text-[#073B70] font-black uppercase">
                    {user.plan || 'FREE'}
                  </span>
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenUpgradeModal}
                className="px-2.5 py-1 rounded-lg bg-[#FFF8F0] hover:bg-[#FFEBD4] border border-[#FF8500]/30 text-[11px] font-black text-[#D96A00] transition cursor-pointer"
              >
                {user.plan === 'BUSINESS' ? 'View Plan' : 'Upgrade'}
              </button>
            </div>
          </>
        ) : (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-[#073B70]">Direct Deal Marketplace</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-[#1E9E5A] border border-emerald-200">
                Free to Browse
              </span>
            </div>
            <p className="text-[11px] text-gray-500 leading-relaxed">
              Log in or register to post rooms &amp; jobs, save listings, and contact posters directly.
            </p>
            <button
              type="button"
              onClick={() => openAuthModal()}
              className="w-full py-2 rounded-xl bg-[#073B70] hover:bg-[#052A50] text-white text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Log In / Register</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
