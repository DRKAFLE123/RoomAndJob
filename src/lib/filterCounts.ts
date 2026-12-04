import { Listing } from '@/types';

export interface FacetFilterParams {
  currentCountry: string;
  selectedCity: string;
  selectedCategory: string;
  activeTab: 'all' | 'room' | 'job' | 'thought';
  commissionFilter: string;
  verifiedOnly: boolean;
  jobShiftFilter: string;
  jobTypeFilter: string;
  committedSearchQuery?: string;
}

export function resolveListingCountry(item: Listing): string {
  if (item.country) return item.country;
  if (
    ['Delhi NCR', 'Delhi', 'New Delhi', 'Mumbai', 'Bengaluru', 'Bangalore', 'Pune', 'Hyderabad', 'Kolkata', 'Chandigarh'].includes(
      item.city
    )
  ) {
    return 'India';
  }
  if (['Seoul', 'Ansan', 'Suwon', 'Busan', 'Daegu'].includes(item.city)) {
    return 'South Korea';
  }
  if (['Tokyo', 'Osaka', 'Nagoya', 'Fukuoka', 'Yokohama'].includes(item.city)) {
    return 'Japan';
  }
  return 'Nepal';
}

export function matchesBaseFilters(
  item: Listing,
  params: FacetFilterParams,
  options: { ignoreCity?: boolean; ignoreCategory?: boolean } = {}
): boolean {
  const countryMatches =
    resolveListingCountry(item).toLowerCase() === params.currentCountry.toLowerCase();
  if (!countryMatches) return false;

  const tabMatches = params.activeTab === 'all' || item.type === params.activeTab;
  if (!tabMatches) return false;

  if (!options.ignoreCity && params.selectedCity !== 'All Cities') {
    if (item.city.toLowerCase() !== params.selectedCity.toLowerCase()) return false;
  }

  if (!options.ignoreCategory && params.selectedCategory) {
    if (item.category !== params.selectedCategory) return false;
  }

  const q = (params.committedSearchQuery || '').toLowerCase().trim();
  if (q) {
    const searchMatches =
      item.title.toLowerCase().includes(q) ||
      item.area.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      (item.landmark && item.landmark.toLowerCase().includes(q));
    if (!searchMatches) return false;
  }

  if (params.verifiedOnly && !(item.isStudentVerified || item.isPhoneVerified)) {
    return false;
  }

  if (params.commissionFilter === '0' && item.commissionPercent !== 0) return false;
  if (
    params.commissionFilter === 'low' &&
    !(item.commissionPercent > 0 && item.commissionPercent <= 10)
  ) {
    return false;
  }
  if (
    params.commissionFilter === 'mid' &&
    !(item.commissionPercent > 10 && item.commissionPercent <= 20)
  ) {
    return false;
  }
  if (params.commissionFilter === 'high' && !(item.commissionPercent > 20)) return false;

  if (params.jobShiftFilter !== 'all') {
    if (item.type !== 'job') return false;
    const shiftText =
      `${item.workingHours || ''} ${item.jobType || ''} ${item.title || ''} ${item.requirements || ''}`.toLowerCase();
    if (params.jobShiftFilter === '24h') {
      if (!(Boolean(item.is24Hours) || /24\s*h/i.test(shiftText))) return false;
    } else if (params.jobShiftFilter === 'day') {
      if (item.is24Hours || !/(day\s*shift|morning\s*shift|\bday\b)/i.test(shiftText)) return false;
    } else if (params.jobShiftFilter === 'evening') {
      if (item.is24Hours || !/\bevening\b/i.test(shiftText)) return false;
    } else if (params.jobShiftFilter === 'night') {
      if (item.is24Hours || !/\bnight\b/i.test(shiftText)) return false;
    }
  }

  if (params.jobTypeFilter !== 'all') {
    if (item.type !== 'job') return false;
    const typeText = `${item.jobType || ''} ${item.title || ''}`.toLowerCase();
    if (params.jobTypeFilter === 'paid_intern') {
      if (
        !(
          /paid[\s_-]*intern/i.test(typeText) ||
          (/intern/i.test(typeText) && item.price > 0 && !/\bunpaid\b/i.test(typeText))
        )
      ) {
        return false;
      }
    } else if (params.jobTypeFilter === 'unpaid_intern') {
      if (!(/\bunpaid\b/i.test(typeText) || (/intern/i.test(typeText) && item.price === 0))) {
        return false;
      }
    } else if (params.jobTypeFilter === 'full_time') {
      if (!/full[\s-]*time/i.test(typeText)) return false;
    }
  }

  return true;
}

export function computeFacetCounts(
  allListings: Listing[],
  params: FacetFilterParams
): {
  cityCounts: Record<string, number>;
  categoryCounts: Record<string, number>;
} {
  const cityCounts: Record<string, number> = { 'All Cities': 0 };
  const categoryCounts: Record<string, number> = { __ALL__: 0 };

  for (const item of allListings) {
    if (matchesBaseFilters(item, params, { ignoreCity: true })) {
      cityCounts['All Cities'] += 1;
      const cityKey = (item.city || '').trim();
      if (cityKey) {
        cityCounts[cityKey] = (cityCounts[cityKey] || 0) + 1;
      }
    }

    if (matchesBaseFilters(item, params, { ignoreCategory: true })) {
      categoryCounts.__ALL__ += 1;
      const catKey = (item.category || '').trim();
      if (catKey) {
        categoryCounts[catKey] = (categoryCounts[catKey] || 0) + 1;
      }
    }
  }

  return { cityCounts, categoryCounts };
}

export function lookupCityCount(
  cityCounts: Record<string, number> | undefined,
  cityName: string
): number | undefined {
  if (!cityCounts) return undefined;
  if (cityName === 'All Cities') return cityCounts['All Cities'] ?? 0;
  const lower = cityName.toLowerCase();
  for (const [k, v] of Object.entries(cityCounts)) {
    if (k.toLowerCase() === lower) return v;
  }
  return 0;
}
