'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Users,
  MapPin,
  Crown,
  User,
  LogIn,
  PenLine,
  MessageSquare,
  Star,
  PlusCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getAvatarGradientClass, getOptimizedImageUrl } from '@/lib/imageUtils';
import { PostTypeModal } from '@/components/PostTypeModal';

export const COVER_PRESETS: Array<{ id: string; label: string; gradient: string }> = [
  {
    id: 'preset:navy-gold',
    label: 'RoomAndJob Classic',
    gradient: 'bg-gradient-to-r from-[#073B70] via-[#0B5298] to-[#FF8500]',
  },
  {
    id: 'preset:emerald-sky',
    label: 'Chautari Green',
    gradient: 'bg-gradient-to-r from-[#073B70] via-[#0D6E6E] to-[#1E9E5A]',
  },
  {
    id: 'preset:sunset',
    label: 'Kathmandu Dusk',
    gradient: 'bg-gradient-to-r from-[#1E293B] via-[#7C2D12] to-[#FF7A00]',
  },
];

export function getCoverStyle(coverUrl?: string | null): {
  isImage: boolean;
  imageUrl?: string;
  gradientClass: string;
} {
  const trimmed = coverUrl?.trim();
  if (!trimmed) {
    return { isImage: false, gradientClass: COVER_PRESETS[0].gradient };
  }
  const preset = COVER_PRESETS.find((p) => p.id === trimmed);
  if (preset) {
    return { isImage: false, gradientClass: preset.gradient };
  }
  return {
    isImage: true,
    imageUrl: trimmed,
    gradientClass: COVER_PRESETS[0].gradient,
  };
}

interface ProfileSidebarCardProps {
  activeTab: 'all' | 'room' | 'job' | 'thought';
  currentCountry: string;
  selectedCity: string;
  followersCount?: number;
  followingCount?: number;
  pendingFollowBackCount?: number;
  myPostsCount?: number;
  onOpenUpgradeModal?: () => void;
  onEditProfile?: () => void;
  onPostClick?: () => void;
}

export const ProfileSidebarCard: React.FC<ProfileSidebarCardProps> = ({
  activeTab,
  currentCountry,
  selectedCity,
  followersCount = 0,
  followingCount = 0,
  pendingFollowBackCount = 0,
  myPostsCount = 0,
  onOpenUpgradeModal,
  onEditProfile,
  onPostClick,
}) => {
  const { user, openAuthModal } = useAuth();
  const [isLocalPostModalOpen, setIsLocalPostModalOpen] = useState(false);

  if (!user) {
    return (
      <aside className="space-y-4">
        <div className="bg-white rounded-3xl border border-[#DDE3EA] overflow-hidden shadow-xs">
          <div className={`h-16 ${COVER_PRESETS[0].gradient} relative`}>
            <div className="absolute -bottom-6 left-4 w-12 h-12 rounded-2xl bg-white border-2 border-white shadow-md flex items-center justify-center text-[#073B70] font-black text-lg">
              RJ
            </div>
          </div>
          <div className="pt-8 px-4 pb-4 space-y-3">
            <div>
              <h3 className="text-sm font-black text-[#073B70]">Your RoomAndJob Profile</h3>
              <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">
                Sign in to build your verified Person [P] or Company [A] profile, follow trusted local posters, and join Chautari Thoughts.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[10px] font-bold text-[#263445]">
              <div className="p-2 rounded-xl bg-[#F8FBFF] border border-[#E1ECFA] flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#073B70] shrink-0" />
                <span>Follow Network</span>
              </div>
              <div className="p-2 rounded-xl bg-emerald-50/70 border border-emerald-200/80 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1E9E5A] shrink-0" />
                <span>Verified Identity</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openAuthModal()}
              className="w-full py-2.5 rounded-xl bg-[#073B70] hover:bg-[#052A50] text-white text-xs font-black flex items-center justify-center gap-1.5 transition shadow-xs cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In / Create Profile</span>
            </button>
          </div>
        </div>
      </aside>
    );
  }

  const displayName = user.name || `User ${user.phone?.slice(-4) || ''}`;
  const cover = getCoverStyle(user.coverUrl);
  const isAgency = user.posterRole === 'agency' || user.role === 'AGENCY';
  const isVerified = Boolean(user.isBadgeVerified || user.plan === 'BUSINESS' || user.isStudentVerified);
  const locationLabel = selectedCity && selectedCity !== 'All Cities' ? `${selectedCity}, ${currentCountry}` : currentCountry;

  const openProfileModal = () => {
    if (onEditProfile) {
      onEditProfile();
    } else if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('roomandjob_open_profile_settings'));
    }
  };

  const handlePostAndEarnClick = () => {
    if (onPostClick) {
      onPostClick();
      return;
    }
    if (!user) {
      openAuthModal('/post');
    } else {
      setIsLocalPostModalOpen(true);
    }
  };

  return (
    <>
    <aside className="space-y-4">
      {/* 1. LINKEDIN-STYLE MINI PROFILE CARD (Cover + Avatar + Bio + Stats) */}
      <div className="bg-white rounded-3xl border border-[#DDE3EA] overflow-hidden shadow-xs">
        {/* Cover Image Banner */}
        <div className={`h-20 relative ${cover.isImage ? 'bg-[#073B70]' : cover.gradientClass}`}>
          {cover.isImage && cover.imageUrl && (
            <img
              src={getOptimizedImageUrl(cover.imageUrl, 600)}
              alt="Profile cover"
              className="w-full h-full object-cover"
            />
          )}
          <button
            type="button"
            onClick={openProfileModal}
            title="Edit cover photo, bio & profile"
            className="absolute top-2.5 right-2.5 px-2 py-1 rounded-full bg-black/40 hover:bg-black/65 backdrop-blur-xs text-white text-[10px] font-bold flex items-center gap-1 transition cursor-pointer"
          >
            <PenLine className="w-2.5 h-2.5" />
            <span>Edit</span>
          </button>
        </div>

        {/* Overlapping Circular Avatar + Identity */}
        <div className="px-4 pb-4">
          <div className="relative -mt-9 mb-2.5 flex items-end justify-between gap-2">
            <div
              className={`w-16 h-16 rounded-2xl border-4 border-white shadow-md flex items-center justify-center text-white font-black text-xl overflow-hidden shrink-0 ${
                user.avatarUrl ? 'bg-[#E2E8F0]' : getAvatarGradientClass(displayName)
              }`}
            >
              {user.avatarUrl ? (
                <img
                  src={getOptimizedImageUrl(user.avatarUrl, 160)}
                  alt={displayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{displayName.charAt(0).toUpperCase()}</span>
              )}
            </div>

            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black border ${
                isAgency
                  ? 'bg-blue-50 text-[#073B70] border-blue-200'
                  : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {isAgency ? 'Company / Agency [A]' : 'Person [P]'}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 className="text-sm font-black text-[#263445] leading-snug truncate">
                {displayName}
              </h3>
              {isVerified && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[9px] font-black bg-blue-50 text-[#073B70] border border-blue-200">
                  <ShieldCheck className="w-3 h-3 text-[#1E9E5A]" />
                  <span>Verified</span>
                </span>
              )}
            </div>

            {user.bio ? (
              <p className="text-xs text-[#475569] leading-relaxed line-clamp-3">
                {user.bio}
              </p>
            ) : (
              <button
                type="button"
                onClick={openProfileModal}
                className="text-[11px] font-semibold text-[#073B70]/80 hover:text-[#FF8500] hover:underline text-left cursor-pointer"
              >
                + Add a bio (role, skills, or what you&apos;re looking for)
              </button>
            )}

            <div className="flex items-center gap-3 text-[11px] text-gray-500 pt-1">
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin className="w-3 h-3 text-[#FF8500] shrink-0" />
                <span className="truncate">{locationLabel}</span>
              </span>
              <span className="inline-flex items-center gap-0.5 font-bold text-[#073B70] shrink-0">
                <Star className="w-3 h-3 fill-[#FF8500] text-[#FF8500]" />
                <span>{user.rating ? user.rating.toFixed(1) : '5.0'}</span>
              </span>
            </div>
          </div>

          {/* Clickable Network & Activity Stats */}
          <div className="mt-3.5 pt-3 border-t border-[#F1F5F9] grid grid-cols-3 gap-1.5 text-center">
            <Link
              href="/network"
              className="p-2 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF4FF] border border-[#E2E8F0] transition relative"
            >
              {pendingFollowBackCount > 0 && (
                <span
                  title={`${pendingFollowBackCount} pending follow back`}
                  className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#FF8500] ring-2 ring-white"
                />
              )}
              <span className="text-sm font-black text-[#073B70] block leading-none">
                {followersCount}
              </span>
              <span className="text-[10px] font-bold text-gray-500 mt-1 block">Followers</span>
            </Link>

            <Link
              href="/network?view=following"
              className="p-2 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF4FF] border border-[#E2E8F0] transition"
            >
              <span className="text-sm font-black text-[#073B70] block leading-none">
                {followingCount}
              </span>
              <span className="text-[10px] font-bold text-gray-500 mt-1 block">Following</span>
            </Link>

            <Link
              href="/dashboard"
              className="p-2 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF4FF] border border-[#E2E8F0] transition"
            >
              <span className="text-sm font-black text-[#073B70] block leading-none">
                {myPostsCount}
              </span>
              <span className="text-[10px] font-bold text-gray-500 mt-1 block">Posts</span>
            </Link>
          </div>

          {/* Context-aware Action Buttons */}
          <div className="mt-3 space-y-2">
            <Link
              href="/network"
              className="w-full py-2 px-3 rounded-xl bg-[#EEF4FF] hover:bg-[#E0ECFF] border border-[#CFE0F5] text-[#073B70] text-xs font-extrabold flex items-center justify-between transition"
            >
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#073B70]" />
                <span>My Network</span>
              </span>
              {pendingFollowBackCount > 0 ? (
                <span className="px-1.5 py-0.5 rounded-full bg-[#FF8500] text-white text-[10px] font-black">
                  {pendingFollowBackCount} Follow Back
                </span>
              ) : (
                <span className="text-[11px] font-bold text-[#073B70]">&rarr;</span>
              )}
            </Link>

            {activeTab === 'thought' ? (
              <Link
                href="/post?type=thought"
                className="w-full py-2 px-3 rounded-xl bg-[#1E9E5A] hover:bg-[#178249] text-white text-xs font-black flex items-center justify-center gap-1.5 transition shadow-2xs"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Share a Thought</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={handlePostAndEarnClick}
                className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#FF5500] hover:from-[#e66a00] hover:to-[#e64a00] text-white text-xs font-black flex items-center justify-center gap-1.5 transition shadow-2xs cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Post and Earn</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. COMPACT ACTIVE PLAN CARD */}
      <div className="bg-white rounded-3xl border border-[#DDE3EA] p-4 shadow-xs flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
            Account Plan
          </span>
          <span className="text-xs font-black text-[#073B70] flex items-center gap-1 mt-0.5">
            {user.plan === 'BUSINESS' ? (
              <Crown className="w-3.5 h-3.5 text-[#FF8500]" />
            ) : user.plan === 'PRO' ? (
              <Star className="w-3.5 h-3.5 text-[#FF8500] fill-[#FF8500]" />
            ) : (
              <User className="w-3.5 h-3.5 text-[#073B70]" />
            )}
            <span>
              {user.plan === 'BUSINESS' ? 'Business Verified' : user.plan === 'PRO' ? 'Pro Poster' : 'Free Member'}
            </span>
          </span>
        </div>
        {onOpenUpgradeModal && (
          <button
            type="button"
            onClick={onOpenUpgradeModal}
            className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF4FF] border border-[#DDE3EA] text-[11px] font-extrabold text-[#073B70] transition cursor-pointer shrink-0"
          >
            {user.plan === 'FREE' ? 'Upgrade' : 'Manage'}
          </button>
        )}
      </div>
    </aside>

    {!onPostClick && (
      <PostTypeModal
        isOpen={isLocalPostModalOpen}
        onClose={() => setIsLocalPostModalOpen(false)}
      />
    )}
    </>
  );
};
