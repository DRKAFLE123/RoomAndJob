/**
 * SEO-Friendly Hierarchical URL Utility for RoomAndJob Marketplace
 * Converts between in-memory filter states and human-readable, keyword-rich URL paths.
 * 
 * Example URL paths:
 *  - /nepal
 *  - /nepal/rooms
 *  - /nepal/jobs
 *  - /nepal/thoughts
 *  - /nepal/rooms/kathmandu
 *  - /nepal/rooms/kathmandu/single-room
 *  - /nepal/jobs/kathmandu/barista
 */

import { CITIES_CONFIG } from '@/data/starterAreas';
import { ALL_JOB_CATEGORIES } from '@/data/jobCategories';
import { ALL_ROOM_CATEGORIES } from '@/data/roomCategories';

export interface SeoPathParams {
  country?: string;
  tab?: 'all' | 'room' | 'job' | 'thought';
  city?: string;
  category?: string;
}

export interface ParsedSeoState {
  country: string;
  tab: 'all' | 'room' | 'job' | 'thought';
  city: string;
  category: string;
}

// Country Mappings
const COUNTRY_SLUG_MAP: Record<string, string> = {
  nepal: 'Nepal',
  india: 'India',
  'south-korea': 'South Korea',
  korea: 'South Korea',
  japan: 'Japan',
};

const COUNTRY_TO_SLUG: Record<string, string> = {
  Nepal: 'nepal',
  India: 'india',
  'South Korea': 'south-korea',
  Japan: 'japan',
};

// Tab Mappings (Bi-directional support for Rooms, Flats, Jobs, Thoughts, and Home)
const TAB_SLUG_MAP: Record<string, 'all' | 'room' | 'job' | 'thought'> = {
  all: 'all',
  listings: 'all',
  'room-and-job': 'all',
  'rooms-and-jobs': 'all',
  'room-and-job-marketplace': 'all',
  // Room and Flat variations
  'rooms-and-flats': 'room',
  'rooms-flats': 'room',
  'room-and-flat': 'room',
  'room-flat': 'room',
  rooms: 'room',
  room: 'room',
  flats: 'room',
  flat: 'room',
  apartments: 'room',
  apartment: 'room',
  hostels: 'room',
  hostel: 'room',
  // Job variations
  jobs: 'job',
  job: 'job',
  careers: 'job',
  career: 'job',
  vacancies: 'job',
  vacancy: 'job',
  // Thought & Community variations
  thoughts: 'thought',
  thought: 'thought',
  chautari: 'thought',
  community: 'thought',
};

const TAB_TO_SLUG: Record<string, string> = {
  all: 'room-and-job',
  room: 'rooms-and-flats',
  job: 'jobs',
  thought: 'thoughts',
};

/**
 * Normalizes a raw string into a clean, lower-case, URL-safe slug.
 */
export function slugify(text: string): string {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove non-word characters (except spaces & dashes)
    .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with a single dash
    .replace(/^-+|-+$/g, ''); // Trim leading and trailing dashes
}

/**
 * Serializes the current filter state into a clean SEO URL path.
 */
export function buildSeoPath({
  country = 'Nepal',
  tab = 'all',
  city = 'All Cities',
  category = '',
}: SeoPathParams): string {
  const countrySlug = COUNTRY_TO_SLUG[country] || slugify(country);
  const tabSlug = TAB_TO_SLUG[tab] || '';
  const citySlug = city && city !== 'All Cities' ? slugify(city) : '';
  const categorySlug = category && !category.startsWith('All') ? slugify(category) : '';

  const segments: string[] = [];

  if (countrySlug) {
    segments.push(countrySlug);
  }

  if (tabSlug) {
    segments.push(tabSlug);
  } else if (citySlug || categorySlug) {
    // If city or category is present without a specific tab, use 'all' for clarity
    segments.push('all');
  }

  if (citySlug) {
    segments.push(citySlug);
  }

  if (categorySlug) {
    segments.push(categorySlug);
  }

  return segments.length > 0 ? `/${segments.join('/')}` : '/';
}

/**
 * Parses an array of URL slugs into a structured filter state.
 * Supports depth 0 to 4:
 *   [0] -> Country (e.g. "nepal")
 *   [1] -> Tab (e.g. "rooms", "jobs", "thoughts")
 *   [2] -> City (e.g. "kathmandu", "pokhara")
 *   [3] -> Category (e.g. "single-room", "barista")
 */
export function parseSeoPath(slugs?: string[]): ParsedSeoState {
  const result: ParsedSeoState = {
    country: 'Nepal',
    tab: 'all',
    city: 'All Cities',
    category: '',
  };

  if (!slugs || slugs.length === 0) {
    return result;
  }

  // 1. Parse Country
  const rawCountry = slugs[0]?.toLowerCase();
  if (rawCountry && COUNTRY_SLUG_MAP[rawCountry]) {
    result.country = COUNTRY_SLUG_MAP[rawCountry];
  } else if (rawCountry) {
    // Try matching if the first segment is actually a tab (e.g. /rooms)
    if (TAB_SLUG_MAP[rawCountry]) {
      result.tab = TAB_SLUG_MAP[rawCountry];
      // Remaining segments shift
      slugs = ['nepal', ...slugs];
    }
  }

  // 2. Parse Tab
  const rawTab = slugs[1]?.toLowerCase();
  if (rawTab && TAB_SLUG_MAP[rawTab]) {
    result.tab = TAB_SLUG_MAP[rawTab];
  }

  // 3. Parse City
  const rawCitySlug = slugs[2]?.toLowerCase();
  if (rawCitySlug && rawCitySlug !== 'all' && rawCitySlug !== 'all-cities') {
    const matchedCity = CITIES_CONFIG.find(
      (c) => slugify(c.value) === rawCitySlug || slugify(c.labelEn) === rawCitySlug
    );
    if (matchedCity) {
      result.city = matchedCity.value;
    } else {
      // Fallback capitalized
      result.city = rawCitySlug.charAt(0).toUpperCase() + rawCitySlug.slice(1);
    }
  }

  // 4. Parse Category
  const rawCategorySlug = slugs[3]?.toLowerCase();
  if (rawCategorySlug) {
    // Check room categories first
    const matchedRoomCat = ALL_ROOM_CATEGORIES.find(
      (rc) => slugify(rc) === rawCategorySlug
    );
    if (matchedRoomCat) {
      result.category = matchedRoomCat;
      if (result.tab === 'all') result.tab = 'room';
    } else {
      // Check job categories
      const matchedJobCat = ALL_JOB_CATEGORIES.find(
        (jc) => slugify(jc) === rawCategorySlug
      );
      if (matchedJobCat) {
        result.category = matchedJobCat;
        if (result.tab === 'all') result.tab = 'job';
      } else {
        result.category = rawCategorySlug.replace(/-/g, ' ');
      }
    }
  }

  return result;
}

/**
 * Generates an SEO-friendly URL slug for a listing detail page.
 * Format: /listing/{id}-{slugified-title-area-city}
 * Example: /listing/1-2bhk-spacious-flat-baneshwor-kathmandu
 */
export function getListingDetailUrl(listing: {
  id: string | number;
  title?: string;
  city?: string;
  area?: string;
}): string {
  if (!listing) return '/';
  const parts = [listing.title, listing.area, listing.city].filter(Boolean).join(' ');
  const slug = slugify(parts);
  return slug ? `/listing/${listing.id}-${slug}` : `/listing/${listing.id}`;
}

/**
 * Extracts the database listing ID from a composite slug URL.
 * Handles:
 *  - "1-2bhk-spacious-flat" -> "1"
 *  - "clh7xyz123-barista-job" -> "clh7xyz123"
 *  - "1" -> "1" (backward compatibility)
 *  - standard UUIDs
 */
export function parseListingIdFromSlug(slugOrId: string): string {
  if (!slugOrId) return '';
  const decoded = decodeURIComponent(slugOrId);
  // Match standard UUID if present at start
  const uuidMatch = decoded.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
  if (uuidMatch) {
    return uuidMatch[0];
  }
  // Otherwise split by first hyphen
  const firstHyphen = decoded.indexOf('-');
  if (firstHyphen === -1) {
    return decoded;
  }
  return decoded.substring(0, firstHyphen);
}

