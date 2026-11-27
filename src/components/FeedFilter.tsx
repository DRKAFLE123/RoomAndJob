'use client';

import React from 'react';
import { 
  Search, 
  MapPin, 
  ArrowUpDown, 
  SlidersHorizontal, 
  ShieldCheck, 
  Check, 
  ChevronDown,
  Coins
} from 'lucide-react';
import { CITIES_BY_COUNTRY } from '@/data/starterAreas';
import { getJobCategoriesForCountry } from '@/data/jobCategories';
import { getRoomCategoriesForCountry } from '@/data/roomCategories';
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
}

const ROOM_CATEGORIES = [
  'All Rooms',
  'Single Room',
  '1BHK Flat',
  '2BHK Flat',
  '3BHK Flat',
  'Apartment',
  'Shutter',
  'Hostel/PG Bed',
];

const JOB_CATEGORIES = [
  'All Jobs',
  'Hospitality',
  'Retail',
  'IT',
  'Teaching/Tuition',
  'Delivery',
  'Office',
];

const THOUGHT_CATEGORIES = [
  'All Thoughts',
  'Seeker Looking',
  'Area Question',
  'Rental Advice',
  'Scam Alert',
  'Community Discussion',
];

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
}) => {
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

  return (
    <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-2xl p-2.5 sm:p-3 shadow-xs mb-4 space-y-2.5">
      
      {/* ATTACHED UNIFIED SEARCH & FILTER BAR */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center rounded-xl sm:rounded-2xl border border-gray-200 bg-white p-1 sm:p-1.5 gap-1.5 focus-within:border-[#073B70] transition shadow-2xs">
        
        {/* 1. Free-Text Search Input */}
        <div className="relative flex-1 flex items-center min-w-0">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tole, area, title (e.g. Baneshwor, कोठा)..."
            className="w-full pl-9 pr-2 py-1.5 sm:py-2 bg-transparent text-xs sm:text-sm font-medium text-[#263445] outline-none placeholder-gray-400"
          />
        </div>

        {/* Action Controls Group: Seamlessly Aligned */}
        <div className="flex items-center gap-1.5 border-t sm:border-t-0 sm:border-l border-gray-100 pt-1.5 sm:pt-0 sm:pl-2 w-full sm:w-auto">
          
          {/* 2. City Selector Pill (Edge-to-Edge Aligned) */}
          <div className="relative flex-1 sm:flex-initial inline-flex items-center justify-between gap-1 bg-[#F2F5F9] hover:bg-gray-100 border border-gray-200 hover:border-[#073B70] px-2 sm:px-2.5 h-8 rounded-xl transition cursor-pointer min-w-0">
            <div className="flex items-center gap-1 min-w-0 pointer-events-none">
              <MapPin className="w-3.5 h-3.5 text-[#FF8500] shrink-0" />
              <span className="text-[11px] sm:text-xs font-bold text-[#073B70] truncate max-w-[75px] xs:max-w-[100px] sm:max-w-[120px]">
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
          <div className="relative flex-1 sm:flex-initial inline-flex items-center justify-between gap-1 bg-[#F2F5F9] hover:bg-gray-100 border border-gray-200 hover:border-[#073B70] px-2 sm:px-2.5 h-8 rounded-xl transition cursor-pointer min-w-0">
            <div className="flex items-center gap-1 min-w-0 pointer-events-none">
              <Coins className="w-3.5 h-3.5 text-[#FF8500] shrink-0" />
              <span className="text-[11px] sm:text-xs font-bold text-[#073B70] truncate max-w-[75px] xs:max-w-[100px] sm:max-w-[120px]">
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
            <span className="hidden xs:inline">Verified</span>
            {verifiedOnly && <Check className="w-3 h-3 shrink-0" />}
          </button>
        </div>

      </div>

      {/* HORIZONTAL CATEGORY PILLS (Swipeable) */}
      <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pt-1 -mx-3 px-3 sm:mx-0 sm:px-0 overscroll-x-contain scrollbar-none">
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
              className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition flex-shrink-0 ${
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
  );
};
