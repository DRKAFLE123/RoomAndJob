'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Megaphone,
  Bell,
  MessageCircle,
  PhoneCall,
  ExternalLink,
  Users,
  ShieldCheck,
  Sparkles,
  UserCheck,
  MessageSquare,
} from 'lucide-react';
import { SponsoredBanner, NetworkProfileSummary } from '@/types';
import { mockSponsoredBanners } from '@/data/sponsoredBanners';
import { getStoredPartners } from '@/data/partnersStore';
import { FollowButton } from '@/components/FollowButton';
import { getAvatarGradientClass, getOptimizedImageUrl } from '@/lib/imageUtils';

export interface PlatformNotice {
  id: string;
  title: string;
  message: string;
  linkLabel?: string;
  linkHref?: string;
}

const THOUGHT_TOPIC_CHIPS = [
  'All Thoughts',
  'Scam Alert',
  'Area Question',
  'Rental Advice',
  'Seeker Looking',
  'Selling Furniture',
  'Selling Furnished Room',
  'Community Discussion',
];

interface FeedRightSidebarProps {
  currentCountry: string;
  activeTab?: 'all' | 'room' | 'job' | 'thought';
  notices?: PlatformNotice[];
  recentFollowers?: NetworkProfileSummary[];
  suggestedProfiles?: NetworkProfileSummary[];
  pendingFollowBackCount?: number;
  selectedCategory?: string;
  onCategoryChange?: (cat: string) => void;
}

/**
 * Right Sidebar:
 * - On Thoughts (and Home): shows Recent Followers (Follow Back), Suggested Profiles,
 *   and Chautari Topics alongside Sponsors/Notices.
 * - On Rooms & Jobs: stays clean unless Sponsors or Important Notices exist.
 */
export const FeedRightSidebar: React.FC<FeedRightSidebarProps> = ({
  currentCountry,
  activeTab = 'all',
  notices = [],
  recentFollowers = [],
  suggestedProfiles = [],
  pendingFollowBackCount = 0,
  selectedCategory = '',
  onCategoryChange,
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

  const showNetworkWidgets = activeTab === 'thought' || activeTab === 'all';
  const visibleSuggestions = suggestedProfiles.slice(0, activeTab === 'thought' ? 4 : 3);
  const visibleRecentFollowers = recentFollowers.slice(0, 3);

  const hasContent =
    activeSponsors.length > 0 ||
    notices.length > 0 ||
    (showNetworkWidgets &&
      (visibleSuggestions.length > 0 || visibleRecentFollowers.length > 0 || activeTab === 'thought'));

  if (!hasContent) {
    return null;
  }

  return (
    <aside className="space-y-4">
      {/* THOUGHTS & HOME: RECENT FOLLOWERS (FOLLOW BACK) */}
      {showNetworkWidgets && visibleRecentFollowers.length > 0 && (
        <div className="bg-white rounded-3xl border border-[#DDE3EA] p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black text-[#073B70] flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-[#FF8500]" />
              <span>Recent Followers</span>
              {pendingFollowBackCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-[#FF8500]" title={`${pendingFollowBackCount} pending follow back`} />
              )}
            </span>
            <Link
              href="/network"
              className="text-[11px] font-bold text-[#073B70] hover:underline"
            >
              View all &rarr;
            </Link>
          </div>

          <div className="space-y-2.5">
            {visibleRecentFollowers.map((person) => (
              <div
                key={person.id}
                className="flex items-center justify-between gap-2 p-2 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]/80"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-black shrink-0 overflow-hidden ${
                      person.avatarUrl ? 'bg-slate-200' : getAvatarGradientClass(person.name)
                    }`}
                  >
                    {person.avatarUrl ? (
                      <img
                        src={getOptimizedImageUrl(person.avatarUrl, 96)}
                        alt={person.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{person.name.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-bold text-[#263445] truncate">{person.name}</span>
                      <span className="text-[9px] font-black px-1 rounded bg-white border border-gray-200 text-gray-600 shrink-0">
                        {person.posterType === 'agency' ? 'A' : 'P'}
                      </span>
                    </div>
                    <span className="text-[10px] text-gray-500 block truncate">
                      Followed you{person.city ? ` • ${person.city}` : ''}
                    </span>
                  </div>
                </div>
                <FollowButton
                  targetUserId={person.id}
                  targetName={person.name}
                  initialIsFollowing={person.isFollowing}
                  initialFollowsYou
                  initialFollowersCount={person.followersCount}
                  compact
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* THOUGHTS & HOME: WHO TO FOLLOW SHORT PROFILES */}
      {showNetworkWidgets && visibleSuggestions.length > 0 && (
        <div className="bg-white rounded-3xl border border-[#DDE3EA] p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black text-[#073B70] flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#1E9E5A]" />
              <span>People &amp; Agencies to Follow</span>
            </span>
            <Link
              href="/network"
              className="text-[11px] font-bold text-[#073B70] hover:underline shrink-0"
            >
              My Network &rarr;
            </Link>
          </div>

          <div className="space-y-2.5">
            {visibleSuggestions.map((profile) => (
              <div
                key={profile.id}
                className="flex items-start justify-between gap-2.5 pb-2.5 last:pb-0 border-b last:border-b-0 border-[#F1F5F9]"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-black shrink-0 overflow-hidden mt-0.5 ${
                      profile.avatarUrl ? 'bg-slate-200' : getAvatarGradientClass(profile.name)
                    }`}
                  >
                    {profile.avatarUrl ? (
                      <img
                        src={getOptimizedImageUrl(profile.avatarUrl, 96)}
                        alt={profile.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{profile.name.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 flex-wrap">
                      <span className="text-xs font-extrabold text-[#263445] truncate">
                        {profile.name}
                      </span>
                      <span className="text-[9px] font-black px-1 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        {profile.posterType === 'agency' ? 'A' : 'P'}
                      </span>
                      {profile.isVerified && (
                        <ShieldCheck className="w-3 h-3 text-[#1E9E5A] shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-gray-500 line-clamp-1">
                      {profile.bio || `${profile.posterType === 'agency' ? 'Company / Agency' : 'Local Member'}${profile.city ? ` • ${profile.city}` : ''}`}
                    </p>
                    <span className="text-[10px] text-gray-400 font-medium">
                      {profile.postsCount} {profile.postsCount === 1 ? 'post' : 'posts'} · {profile.followersCount} followers
                    </span>
                  </div>
                </div>
                <FollowButton
                  targetUserId={profile.id}
                  targetName={profile.name}
                  initialIsFollowing={profile.isFollowing}
                  initialFollowsYou={profile.followsYou}
                  initialFollowersCount={profile.followersCount}
                  compact
                />
              </div>
            ))}
          </div>

          <Link
            href="/network"
            className="w-full py-2 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF4FF] border border-[#E2E8F0] text-center text-[11px] font-extrabold text-[#073B70] block transition"
          >
            Discover More Profiles in My Network &rarr;
          </Link>
        </div>
      )}

      {/* THOUGHTS TAB: CHAUTARI COMMUNITY TOPICS (Replaces left filter on Thoughts) */}
      {activeTab === 'thought' && onCategoryChange && (
        <div className="bg-white rounded-3xl border border-[#DDE3EA] p-4 shadow-xs space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-black text-[#167A45]">
            <MessageSquare className="w-4 h-4 text-[#1E9E5A]" />
            <span>Chautari Thoughts Topics</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {THOUGHT_TOPIC_CHIPS.map((topic) => {
              const isAll = topic === 'All Thoughts';
              const isSelected = isAll ? !selectedCategory : selectedCategory === topic;
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => onCategoryChange(isAll ? '' : topic)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#1E9E5A] text-white border-[#1E9E5A] shadow-2xs'
                      : 'bg-[#F8FAFC] text-[#263445] border-[#E2E8F0] hover:border-[#1E9E5A]/50'
                  }`}
                >
                  {topic}
                </button>
              );
            })}
          </div>
        </div>
      )}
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
