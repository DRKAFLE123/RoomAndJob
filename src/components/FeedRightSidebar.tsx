'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Megaphone,
  Bell,
  MessageCircle,
  PhoneCall,
  ExternalLink,
} from 'lucide-react';
import { SponsoredBanner } from '@/types';
import { mockSponsoredBanners } from '@/data/sponsoredBanners';
import { getStoredPartners } from '@/data/partnersStore';

export interface PlatformNotice {
  id: string;
  title: string;
  message: string;
  linkLabel?: string;
  linkHref?: string;
}

interface FeedRightSidebarProps {
  currentCountry: string;
  notices?: PlatformNotice[];
}

/**
 * Right Sidebar:
 * Intentionally clean/blank unless active Sponsors/Advertisements
 * or Important Notices/Updates exist.
 */
export const FeedRightSidebar: React.FC<FeedRightSidebarProps> = ({
  currentCountry,
  notices = [],
}) => {
  const [allAds, setAllAds] = useState<SponsoredBanner[]>(mockSponsoredBanners);

  useEffect(() => {
    setAllAds(getStoredPartners());
    const handleUpdate = () => setAllAds(getStoredPartners());
    window.addEventListener('roomandjob_partners_updated', handleUpdate);
    return () => window.removeEventListener('roomandjob_partners_updated', handleUpdate);
  }, []);

  const activeSponsors = useMemo(() => {
    return allAds.filter(
      (ad) => ad.isActive && (ad.country === currentCountry || ad.country === 'Global')
    );
  }, [allAds, currentCountry]);

  if (activeSponsors.length === 0 && notices.length === 0) {
    return null;
  }

  return (
    <aside className="space-y-4">
      {/* 1. IMPORTANT NOTICES / UPDATES (shown only when present) */}
      {notices.length > 0 && (
        <div className="bg-white rounded-3xl border border-amber-200 p-4 shadow-xs space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-black text-amber-900">
            <Bell className="w-4 h-4 text-[#FF8500]" />
            <span>Important Notices &amp; Updates</span>
          </div>
          <div className="space-y-2.5">
            {notices.map((notice) => (
              <div
                key={notice.id}
                className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-1"
              >
                <div className="text-xs font-bold text-[#263445]">{notice.title}</div>
                <p className="text-[11px] text-gray-600 leading-relaxed">{notice.message}</p>
                {notice.linkHref && (
                  <Link
                    href={notice.linkHref}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#073B70] hover:underline pt-0.5"
                  >
                    <span>{notice.linkLabel || 'Read more'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. SPONSORED ADVERTISEMENTS (shown only if active sponsors exist) */}
      {activeSponsors.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1.5">
            <span className="text-[11px] font-medium text-gray-400 tracking-wide flex items-center gap-1.5">
              <Megaphone className="w-3 h-3 text-gray-400" />
              <span>Sponsored</span>
            </span>
            <Link
              href="/partners"
              className="text-[11px] font-medium text-gray-500 hover:text-[#073B70] transition"
            >
              Advertise
            </Link>
          </div>

          {activeSponsors.slice(0, 3).map((ad) => (
            <div
              key={ad.id}
              className="rounded-3xl border border-[#DDE3EA] shadow-xs overflow-hidden bg-white"
            >
              <div
                className="p-4 text-white space-y-2.5"
                style={{
                  background: `linear-gradient(135deg, ${ad.gradientFrom || '#073B70'} 0%, ${
                    ad.gradientTo || '#0B56A4'
                  } 100%)`,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20">
                    {ad.badge}
                  </span>
                </div>
                <h4 className="text-sm font-black leading-snug">{ad.title}</h4>
                <p className="text-[11px] text-blue-100/90 leading-relaxed line-clamp-3">
                  {ad.subtitle}
                </p>
                {ad.discountText && (
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#FF8500] text-[#073B70] text-[10px] font-black shadow-2xs">
                    {ad.discountText}
                  </span>
                )}
              </div>

              <div className="p-3.5 bg-[#F8FAFC] space-y-2.5">
                <div className="text-xs font-bold text-[#263445] leading-snug">
                  {ad.partnerName}
                </div>
                {(ad.whatsappNumber || ad.phoneNumber) && (
                  <div className="flex items-center gap-2">
                    {ad.whatsappNumber && (
                      <a
                        href={`https://wa.me/${ad.whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                          ad.prefilledMessage
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#1fb959] text-white text-[11px] font-bold transition shadow-2xs"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                    {ad.phoneNumber && (
                      <a
                        href={`tel:${ad.phoneNumber}`}
                        className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-[#DDE3EA] text-[#073B70] hover:bg-gray-50 text-[11px] font-bold transition"
                        title="Call partner"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>Call</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
};
