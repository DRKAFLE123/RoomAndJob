export type SupportedCountry = 'Nepal' | 'India' | 'South Korea' | 'Japan';

export interface GeoCoords {
  lat: number;
  lng: number;
}

export const CITY_COORDS: Record<string, { lat: number; lng: number; country: SupportedCountry }> = {
  // Nepal
  Kathmandu: { lat: 27.7172, lng: 85.324, country: 'Nepal' },
  Lalitpur: { lat: 27.6644, lng: 85.3188, country: 'Nepal' },
  Bhaktapur: { lat: 27.671, lng: 85.4298, country: 'Nepal' },
  Kirtipur: { lat: 27.6782, lng: 85.2784, country: 'Nepal' },
  Pokhara: { lat: 28.2096, lng: 83.9856, country: 'Nepal' },
  Butwal: { lat: 27.7006, lng: 83.4484, country: 'Nepal' },
  Dhangadhi: { lat: 28.6852, lng: 80.6216, country: 'Nepal' },
  Chitwan: { lat: 27.5291, lng: 84.3542, country: 'Nepal' },

  // India
  'Delhi NCR': { lat: 28.6139, lng: 77.209, country: 'India' },
  Bengaluru: { lat: 12.9716, lng: 77.5946, country: 'India' },
  Mumbai: { lat: 19.076, lng: 72.8777, country: 'India' },
  Pune: { lat: 18.5204, lng: 73.8567, country: 'India' },
  Hyderabad: { lat: 17.385, lng: 78.4867, country: 'India' },
  Kolkata: { lat: 22.5726, lng: 88.3639, country: 'India' },
  Chandigarh: { lat: 30.7333, lng: 76.7794, country: 'India' },

  // South Korea
  Seoul: { lat: 37.5665, lng: 126.978, country: 'South Korea' },
  Ansan: { lat: 37.3219, lng: 126.8309, country: 'South Korea' },
  Suwon: { lat: 37.2636, lng: 127.0286, country: 'South Korea' },
  Busan: { lat: 35.1796, lng: 129.0756, country: 'South Korea' },
  Daegu: { lat: 35.8714, lng: 128.6014, country: 'South Korea' },

  // Japan
  Tokyo: { lat: 35.6762, lng: 139.6503, country: 'Japan' },
  Osaka: { lat: 34.6937, lng: 135.5023, country: 'Japan' },
  Nagoya: { lat: 35.1815, lng: 136.9066, country: 'Japan' },
  Fukuoka: { lat: 33.5902, lng: 130.4017, country: 'Japan' },
  Yokohama: { lat: 35.4437, lng: 139.638, country: 'Japan' },
};

const AREA_COORDS: Record<string, GeoCoords> = {
  // Kathmandu neighborhoods
  'new baneshwor': { lat: 27.6889, lng: 85.3356 },
  baneshwor: { lat: 27.6915, lng: 85.3389 },
  'old baneshwor': { lat: 27.6997, lng: 85.3422 },
  shankhamul: { lat: 27.6826, lng: 85.3316 },
  minbhawan: { lat: 27.6866, lng: 85.3414 },
  shantinagar: { lat: 27.6897, lng: 85.3468 },
  koteshwor: { lat: 27.6756, lng: 85.3459 },
  tinkune: { lat: 27.6845, lng: 85.3489 },
  jadibuti: { lat: 27.6741, lng: 85.3547 },
  chabahil: { lat: 27.7176, lng: 85.3462 },
  mitrapark: { lat: 27.7126, lng: 85.3441 },
  gaushala: { lat: 27.7073, lng: 85.3446 },
  battisputali: { lat: 27.7024, lng: 85.3411 },
  sinamangal: { lat: 27.6951, lng: 85.3516 },
  kalopul: { lat: 27.7119, lng: 85.3352 },
  ratopul: { lat: 27.7073, lng: 85.3348 },
  maitidevi: { lat: 27.7049, lng: 85.3312 },
  gyaneshwor: { lat: 27.7095, lng: 85.3292 },
  dillibazar: { lat: 27.7058, lng: 85.3247 },
  putalisadak: { lat: 27.7042, lng: 85.3204 },
  bagbazar: { lat: 27.7064, lng: 85.3177 },
  anamnagar: { lat: 27.6955, lng: 85.3274 },
  thamel: { lat: 27.7154, lng: 85.3123 },
  lazimpat: { lat: 27.7219, lng: 85.3201 },
  baluwatar: { lat: 27.7262, lng: 85.3313 },
  maharajgunj: { lat: 27.7364, lng: 85.3318 },
  samakhusi: { lat: 27.7324, lng: 85.3155 },
  gongabu: { lat: 27.7351, lng: 85.3075 },
  balaju: { lat: 27.7299, lng: 85.3007 },
  basundhara: { lat: 27.7418, lng: 85.3304 },
  kapan: { lat: 27.7336, lng: 85.3598 },
  boudha: { lat: 27.7215, lng: 85.362 },
  jorpati: { lat: 27.7212, lng: 85.3747 },
  kalanki: { lat: 27.6933, lng: 85.2804 },
  balkhu: { lat: 27.6844, lng: 85.2974 },
  // Lalitpur / Kirtipur / Bhaktapur / Pokhara
  pulchowk: { lat: 27.6793, lng: 85.3168 },
  jawalakhel: { lat: 27.6736, lng: 85.3129 },
  kupondole: { lat: 27.6852, lng: 85.3169 },
  satdobato: { lat: 27.6581, lng: 85.3237 },
  gwarko: { lat: 27.6673, lng: 85.3326 },
  imadol: { lat: 27.6552, lng: 85.3446 },
  'naya bazaar': { lat: 27.6789, lng: 85.2768 },
  suryabinayak: { lat: 27.6657, lng: 85.4243 },
  lakeside: { lat: 28.2099, lng: 83.9596 },
  // International starter hubs
  'lajpat nagar': { lat: 28.5677, lng: 77.2433 },
  'sinrim-dong': { lat: 37.4842, lng: 126.9297 },
  'shin-okubo': { lat: 35.7013, lng: 139.7003 },
};

const COUNTRY_FROM_ISO: Record<string, SupportedCountry> = {
  NP: 'Nepal',
  IN: 'India',
  KR: 'South Korea',
  JP: 'Japan',
};

export function mapIsoToSupportedCountry(isoCode?: string | null): SupportedCountry | null {
  if (!isoCode) return null;
  return COUNTRY_FROM_ISO[isoCode.trim().toUpperCase()] || null;
}

export function detectCountryFromTimezone(): SupportedCountry | null {
  if (typeof Intl === 'undefined') return null;
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.includes('Kathmandu') || tz.includes('Katmandu')) return 'Nepal';
    if (tz.includes('Kolkata') || tz.includes('Calcutta')) return 'India';
    if (tz.includes('Seoul')) return 'South Korea';
    if (tz.includes('Tokyo')) return 'Japan';
  } catch {
    // ignore
  }
  return null;
}

export function haversineDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function getCoordsForLocation(area?: string, city?: string): GeoCoords | null {
  if (area) {
    const normalizedArea = area.trim().toLowerCase();
    if (AREA_COORDS[normalizedArea]) return AREA_COORDS[normalizedArea];
    const partialKey = Object.keys(AREA_COORDS).find((k) => normalizedArea.includes(k) || k.includes(normalizedArea));
    if (partialKey) return AREA_COORDS[partialKey];
  }
  if (city) {
    const cleanCity = city.trim().toLowerCase();
    const matchedCity = Object.entries(CITY_COORDS).find(([key]) => key.toLowerCase() === cleanCity);
    if (matchedCity) return { lat: matchedCity[1].lat, lng: matchedCity[1].lng };
  }
  return null;
}

export function resolveCountryAndCityFromCoords(
  lat: number,
  lng: number
): { country: SupportedCountry; nearestCity: string; distanceToCityKm: number } | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  let bestCity = 'Kathmandu';
  let bestCountry: SupportedCountry = 'Nepal';
  let minDistance = Number.POSITIVE_INFINITY;

  for (const [cityName, info] of Object.entries(CITY_COORDS)) {
    const dist = haversineDistanceKm(lat, lng, info.lat, info.lng);
    if (dist < minDistance) {
      minDistance = dist;
      bestCity = cityName;
      bestCountry = info.country;
    }
  }

  // Country bounding heuristic when user is in a rural area inside one of the 4 markets
  if (lat >= 26.3 && lat <= 30.5 && lng >= 80.0 && lng <= 88.3) {
    bestCountry = 'Nepal';
  } else if (lat >= 33.0 && lat <= 38.7 && lng >= 124.5 && lng <= 131.0) {
    bestCountry = 'South Korea';
  } else if (lat >= 24.0 && lat <= 45.6 && lng >= 131.0 && lng <= 146.5) {
    bestCountry = 'Japan';
  } else if (lat >= 6.5 && lat <= 35.8 && lng >= 68.0 && lng <= 97.4) {
    bestCountry = 'India';
  }

  return {
    country: bestCountry,
    nearestCity: bestCity,
    distanceToCityKm: minDistance,
  };
}

export function getListingDistanceKm(
  userCoords: GeoCoords | null | undefined,
  listing: { latitude?: number; longitude?: number; area?: string; city?: string }
): number | null {
  if (!userCoords) return null;

  if (
    typeof listing.latitude === 'number' &&
    typeof listing.longitude === 'number' &&
    Number.isFinite(listing.latitude) &&
    Number.isFinite(listing.longitude)
  ) {
    return haversineDistanceKm(userCoords.lat, userCoords.lng, listing.latitude, listing.longitude);
  }

  const fallback = getCoordsForLocation(listing.area, listing.city);
  if (!fallback) return null;
  return haversineDistanceKm(userCoords.lat, userCoords.lng, fallback.lat, fallback.lng);
}

export function formatDistanceLabel(km: number): string {
  if (!Number.isFinite(km) || km < 0) return '';
  if (km < 0.2) return 'Nearby';
  if (km < 1) return `${Math.round(km * 100) * 10 || 100} m`;
  if (km < 10) return `${km.toFixed(1)} km`;
  return `${Math.round(km)} km`;
}
