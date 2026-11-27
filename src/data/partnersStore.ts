'use client';

import { SponsoredBanner } from '@/types';
import { mockSponsoredBanners } from './sponsoredBanners';

export interface PartnerInquiry {
  id: string;
  businessName: string;
  category: string;
  country: string;
  city: string;
  contactPerson: string;
  phone: string;
  whatsapp: string;
  offerDescription: string;
  discountOffer?: string;
  status: 'PENDING' | 'APPROVED' | 'CONTACTED';
  createdAt: string;
}

const STORAGE_KEY = 'roomandjob_advertiser_partners';
const INQUIRIES_KEY = 'roomandjob_partner_inquiries';

export const INITIAL_INQUIRIES: PartnerInquiry[] = [
  {
    id: 'inq-1',
    businessName: 'Subisu Cablenet / Optical Fiber',
    category: 'internet',
    country: 'Nepal',
    city: 'Kathmandu Valley',
    contactPerson: 'Suresh Adhikari',
    phone: '+9779841887766',
    whatsapp: '+9779841887766',
    offerDescription: 'We want to offer discounted 100Mbps/200Mbps Wi-Fi packages for flat seekers moving into new rooms.',
    discountOffer: 'Free Dual-Band Router + 1 Month Extra Free',
    status: 'PENDING',
    createdAt: '2 hours ago'
  },
  {
    id: 'inq-2',
    businessName: 'Pokhara Shifting & Cargo Service',
    category: 'moving',
    country: 'Nepal',
    city: 'Pokhara',
    contactPerson: 'Rajesh Gurung',
    phone: '+9779856012345',
    whatsapp: '+9779856012345',
    offerDescription: 'Pick-up vans and luggage shifting for students and families moving near Prithvi Chowk & Lakeside.',
    discountOffer: '10% Discount with RoomAndJob voucher',
    status: 'CONTACTED',
    createdAt: 'Yesterday'
  }
];

export function getStoredPartners(): SponsoredBanner[] {
  if (typeof window === 'undefined') return mockSponsoredBanners;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mockSponsoredBanners));
      return mockSponsoredBanners;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : mockSponsoredBanners;
  } catch (e) {
    console.error('Failed to load partners from storage', e);
    return mockSponsoredBanners;
  }
}

export function saveStoredPartners(partners: SponsoredBanner[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(partners));
    window.dispatchEvent(new Event('roomandjob_partners_updated'));
  } catch (e) {
    console.error('Failed to save partners', e);
  }
}

export function addPartner(newPartner: Omit<SponsoredBanner, 'id' | 'clicksCount'>): SponsoredBanner {
  const partners = getStoredPartners();
  const partnerWithId: SponsoredBanner = {
    ...newPartner,
    id: `ad-${Date.now()}`,
    clicksCount: 0,
  };

  const updated = [partnerWithId, ...partners];
  saveStoredPartners(updated);
  return partnerWithId;
}

export function togglePartnerStatus(id: string): SponsoredBanner[] {
  const partners = getStoredPartners();
  const updated = partners.map((p) => (p.id === id ? { ...p, isActive: !p.isActive } : p));
  saveStoredPartners(updated);
  return updated;
}

export function deletePartner(id: string): SponsoredBanner[] {
  const partners = getStoredPartners();
  const updated = partners.filter((p) => p.id !== id);
  saveStoredPartners(updated);
  return updated;
}

export function getStoredInquiries(): PartnerInquiry[] {
  if (typeof window === 'undefined') return INITIAL_INQUIRIES;
  try {
    const raw = localStorage.getItem(INQUIRIES_KEY);
    if (!raw) {
      localStorage.setItem(INQUIRIES_KEY, JSON.stringify(INITIAL_INQUIRIES));
      return INITIAL_INQUIRIES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_INQUIRIES;
  } catch (e) {
    return INITIAL_INQUIRIES;
  }
}

export function saveInquiry(inquiry: Omit<PartnerInquiry, 'id' | 'createdAt' | 'status'>): PartnerInquiry {
  const inquiries = getStoredInquiries();
  const newInq: PartnerInquiry = {
    ...inquiry,
    id: `inq-${Date.now()}`,
    createdAt: 'Just now',
    status: 'PENDING',
  };
  const updated = [newInq, ...inquiries];
  if (typeof window !== 'undefined') {
    localStorage.setItem(INQUIRIES_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('roomandjob_inquiries_updated'));
  }
  return newInq;
}
