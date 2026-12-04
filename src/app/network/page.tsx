'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Users,
  UserCheck,
  ShieldCheck,
  MapPin,
  Star,
  ArrowLeft,
  Search,
  Sparkles,
  LogIn,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { FollowButton } from '@/components/FollowButton';
import { ProfileSidebarCard, getCoverStyle } from '@/components/ProfileSidebarCard';
import { useAuth } from '@/context/AuthContext';
import { NetworkProfileSummary } from '@/types';
import { getAvatarGradientClass, getOptimizedImageUrl } from '@/lib/imageUtils';
import { buildSeoPath } from '@/utils/seoUrl';

export default function MyNetworkPage() {
  const router = useRouter();
  const { user, openAuthModal } = useAuth();
  const [currentCountry, setCurrentCountry] = useState<string>('Nepal');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [followTablesReady, setFollowTablesReady] = useState(true);
  const [myStats, setMyStats] = useState({ followersCount: 0, followingCount: 0, postsCount: 0 });
  const [followers, setFollowers] = useState<NetworkProfileSummary[]>([]);
  const [following, setFollowing] = useState<NetworkProfileSummary[]>([]);
  const [suggestions, setSuggestions] = useState<NetworkProfileSummary[]>([]);
  const [showAllFollowing, setShowAllFollowing] = useState(false);

  const loadNetworkData = useCallback(async () => {
    try {
      const qs = new URLSearchParams();
      if (currentCountry) qs.set('country', currentCountry);
      const res = await fetch(`/api/network?${qs.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.success) {
        setFollowTablesReady(data.followTablesReady !== false);
        setMyStats(data.myStats || { followersCount: 0, followingCount: 0, postsCount: 0 });
        setFollowers(Array.isArray(data.followers) ? data.followers : []);
        setFollowing(Array.isArray(data.following) ? data.following : []);
        setSuggestions(Array.isArray(data.suggestions) ? data.suggestions : []);
      }
    } catch {
      // keep existing state cleanly
    } finally {
      setIsLoading(false);
    }
  }, [currentCountry]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedCountry = localStorage.getItem('roomandjob_country');
      if (savedCountry) setCurrentCountry(savedCountry);
    }
  }, []);

  useEffect(() => {
    loadNetworkData();
  }, [loadNetworkData, user?.id]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleFollowUpdate = () => {
      loadNetworkData();
    };
    window.addEventListener('roomandjob_follow_updated', handleFollowUpdate);
    return () => window.removeEventListener('roomandjob_follow_updated', handleFollowUpdate);
  }, [loadNetworkData]);

  const pendingFollowBacks = useMemo(
    () => followers.filter((f) => !f.isFollowing),
    [followers]
  );

  const filteredSuggestions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return suggestions;
    return suggestions.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.bio && p.bio.toLowerCase().includes(q)) ||
        (p.city && p.city.toLowerCase().includes(q))
    );
  }, [suggestions, searchTerm]);

  const displayedFollowing = showAllFollowing ? following : following.slice(0, 6);

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F5F9]">
      <Navbar
        currentCountry={currentCountry}
        onSelectCountry={(country) => {
          setCurrentCountry(country);
          if (typeof window !== 'undefined') {
            localStorage.setItem('roomandjob_country', country);
          }
        }}
        activeTab="thought"
        onSelectTab={(tab) => {
          router.push(buildSeoPath({ country: currentCountry, tab }));
        }}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 md:pb-12">
        {/* Top Bar with Back to Thoughts */}
        <div className="mb-4 sm:mb-6 flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl sm:rounded-3xl border border-[#DDE3EA] p-4 sm:p-5 shadow-xs">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href={buildSeoPath({ country: currentCountry, tab: 'thought' })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F2F5F9] hover:bg-[#E2E8F0] text-xs font-extrabold text-[#073B70] transition shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Thoughts</span>
            </Link>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-black text-[#073B70] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#FF8500] shrink-0" />
                <span>My Network</span>
                {pendingFollowBacks.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#FF8500] text-white text-[10px] font-black">
                    {pendingFollowBacks.length} Follow Back
                  </span>
                )}
              </h1>
              <p className="text-xs text-gray-500 mt-0.5 truncate">
                Follow employers, room posters, and Chautari contributors across {currentCountry}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#DDE3EA] text-[#073B70]">
              {myStats.followersCount} Followers
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#DDE3EA] text-[#1E9E5A]">
              {myStats.followingCount} Following
            </span>
          </div>
        </div>

        {!followTablesReady && (
          <div className="mb-4 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-[#FF8500] shrink-0 mt-0.5" />
            <span>
              Database schema sync pending: run <code className="px-1.5 py-0.5 rounded bg-white border border-amber-200 font-mono">npx prisma db push</code> once outside sandbox to persist live Follow &amp; Follow Back actions.
            </span>
          </div>
        )}

        <div className="lg:grid lg:grid-cols-12 lg:gap-6 items-start space-y-5 lg:space-y-0">
          {/* LEFT PROFILE CARD (Desktop) */}
          <div className="hidden lg:block lg:col-span-3 sticky top-20">
            <ProfileSidebarCard
              activeTab="thought"
              currentCountry={currentCountry}
              selectedCity="All Cities"
              followersCount={myStats.followersCount}
              followingCount={myStats.followingCount}
              pendingFollowBackCount={pendingFollowBacks.length}
              myPostsCount={myStats.postsCount}
            />
          </div>

          {/* RIGHT MAIN NETWORK CONTENT */}
          <div className="lg:col-span-9 space-y-6">
            {/* 1. FOLLOWERS & FOLLOW BACK SECTION */}
            <section className="bg-white rounded-3xl border border-[#DDE3EA] p-4 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h2 className="text-sm sm:text-base font-black text-[#073B70] flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-[#FF8500]" />
                    <span>Followers &amp; Follow Back</span>
                    {pendingFollowBacks.length > 0 && (
                      <span className="w-2 h-2 rounded-full bg-[#FF8500]" />
                    )}
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    People who follow your rooms, jobs, and thoughts — tap Follow Back to connect mutually.
                  </p>
                </div>
              </div>

              {!user ? (
                <div className="p-5 rounded-2xl bg-[#F8FBFF] border border-[#CFE0F5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-[#073B70]">
                      Sign in to see your followers and Follow Back requests
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Connect with employers, landlords, and seekers on RoomAndJob.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAuthModal('/network')}
                    className="px-4 py-2 rounded-xl bg-[#073B70] hover:bg-[#052A50] text-white text-xs font-black inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign In</span>
                  </button>
                </div>
              ) : isLoading ? (
                <div className="py-8 flex items-center justify-center text-xs font-bold text-gray-500 gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#073B70]" />
                  <span>Loading your network...</span>
                </div>
              ) : followers.length === 0 ? (
                <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-center space-y-1.5">
                  <p className="text-xs sm:text-sm font-bold text-[#263445]">
                    No followers yet
                  </p>
                  <p className="text-xs text-gray-500">
                    Post helpful Chautari Thoughts, Rooms, or Jobs and follow profiles below to grow your local network.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {followers.map((person) => (
                    <div
                      key={person.id}
                      className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition ${
                        !person.isFollowing
                          ? 'bg-orange-50/40 border-orange-200/90'
                          : 'bg-[#F8FAFC] border-[#E2E8F0]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-11 h-11 rounded-full flex items-center justify-center text-white font-black text-sm shrink-0 overflow-hidden shadow-2xs ${
                            person.avatarUrl ? 'bg-slate-200' : getAvatarGradientClass(person.name)
                          }`}
                        >
                          {person.avatarUrl ? (
                            <img
                              src={getOptimizedImageUrl(person.avatarUrl, 120)}
                              alt={person.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span>{person.name.charAt(0).toUpperCase()}</span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1 flex-wrap">
                            <span className="text-xs sm:text-sm font-extrabold text-[#263445] truncate">
                              {person.name}
                            </span>
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-white border border-gray-200 text-gray-700">
                              {person.posterType === 'agency' ? 'A' : 'P'}
                            </span>
                            {person.isVerified && (
                              <ShieldCheck className="w-3.5 h-3.5 text-[#1E9E5A] shrink-0" />
                            )}
                          </div>
                          <p className="text-[11px] text-gray-500 line-clamp-1 mt-0.5">
                            {person.bio ||
                              `${person.posterType === 'agency' ? 'Company / Agency' : 'Member'}${
                                person.city ? ` • ${person.city}` : ''
                              }`}
                          </p>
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
              )}

              {/* Mutual / Following List */}
              {user && following.length > 0 && (
                <div className="pt-4 border-t border-[#F1F5F9] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase tracking-wider text-gray-500">
                      People &amp; Agencies You Follow ({following.length})
                    </h3>
                    {following.length > 6 && (
                      <button
                        type="button"
                        onClick={() => setShowAllFollowing((prev) => !prev)}
                        className="text-xs font-bold text-[#073B70] hover:underline cursor-pointer"
                      >
                        {showAllFollowing ? 'Show fewer' : `Show all (${following.length})`}
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {displayedFollowing.map((profile) => (
                      <div
                        key={profile.id}
                        className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-black text-xs shrink-0 overflow-hidden ${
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
                            <div className="flex items-center gap-1">
                              <span className="text-xs font-bold text-[#263445] truncate">
                                {profile.name}
                              </span>
                              <span className="text-[9px] font-black px-1 rounded bg-white border border-gray-200 text-gray-600">
                                {profile.posterType === 'agency' ? 'A' : 'P'}
                              </span>
                            </div>
                            <span className="text-[10px] text-gray-500 block truncate">
                              {profile.postsCount} active {profile.postsCount === 1 ? 'post' : 'posts'}
                              {profile.city ? ` · ${profile.city}` : ''}
                            </span>
                          </div>
                        </div>

                        <FollowButton
                          targetUserId={profile.id}
                          targetName={profile.name}
                          initialIsFollowing
                          initialFollowsYou={profile.followsYou}
                          initialFollowersCount={profile.followersCount}
                          compact
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* 2. DISCOVER SHORT PROFILES GRID (LINKEDIN-STYLE BELOW FOLLOW BACK) */}
            <section className="bg-white rounded-3xl border border-[#DDE3EA] p-4 sm:p-6 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm sm:text-base font-black text-[#073B70] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#1E9E5A]" />
                    <span>People, Companies &amp; Posters You May Want to Follow</span>
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Short profiles of verified employers, room owners, and active Chautari voices.
                  </p>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Filter by name, bio, or city..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#DDE3EA] text-xs focus:outline-none focus:border-[#073B70] bg-[#F8FAFC]"
                  />
                </div>
              </div>

              {filteredSuggestions.length === 0 ? (
                <div className="py-10 text-center text-xs text-gray-500">
                  No additional profiles match your filter right now.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredSuggestions.map((profile) => {
                    const cover = getCoverStyle(profile.coverUrl);
                    return (
                      <div
                        key={profile.id}
                        className="rounded-2xl border border-[#DDE3EA] hover:border-[#073B70]/40 bg-white overflow-hidden shadow-2xs hover:shadow-md transition flex flex-col justify-between"
                      >
                        <div>
                          {/* Short Profile Card Cover Banner */}
                          <div className={`h-14 relative ${cover.isImage ? 'bg-[#073B70]' : cover.gradientClass}`}>
                            {cover.isImage && cover.imageUrl && (
                              <img
                                src={getOptimizedImageUrl(cover.imageUrl, 400)}
                                alt={`${profile.name} cover`}
                                className="w-full h-full object-cover"
                              />
                            )}
                            <span
                              className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-[9px] font-black border backdrop-blur-xs ${
                                profile.posterType === 'agency'
                                  ? 'bg-white/90 text-[#073B70] border-blue-200'
                                  : 'bg-white/90 text-gray-700 border-gray-200'
                              }`}
                            >
                              {profile.posterType === 'agency' ? 'Company / Agency [A]' : 'Person [P]'}
                            </span>
                          </div>

                          <div className="px-4 pb-3">
                            <div className="-mt-7 mb-2 flex items-end justify-between">
                              <div
                                className={`w-14 h-14 rounded-2xl border-3 border-white shadow-sm flex items-center justify-center text-white font-black text-lg overflow-hidden ${
                                  profile.avatarUrl ? 'bg-slate-200' : getAvatarGradientClass(profile.name)
                                }`}
                              >
                                {profile.avatarUrl ? (
                                  <img
                                    src={getOptimizedImageUrl(profile.avatarUrl, 140)}
                                    alt={profile.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <span>{profile.name.charAt(0).toUpperCase()}</span>
                                )}
                              </div>
                              {profile.isVerified && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-black bg-blue-50 text-[#073B70] border border-blue-200">
                                  <ShieldCheck className="w-3 h-3 text-[#1E9E5A]" />
                                  <span>Verified</span>
                                </span>
                              )}
                            </div>

                            <h3 className="text-sm font-black text-[#263445] truncate">
                              {profile.name}
                            </h3>
                            <p className="text-xs text-gray-500 mt-1 line-clamp-2 min-h-[2rem] leading-relaxed">
                              {profile.bio ||
                                `Active ${profile.posterType === 'agency' ? 'Verified Agency / Employer' : 'Community Poster'} on RoomAndJob`}
                            </p>

                            <div className="mt-2.5 flex items-center flex-wrap gap-x-3 gap-y-1 text-[11px] text-gray-500">
                              {profile.city && (
                                <span className="inline-flex items-center gap-0.5">
                                  <MapPin className="w-3 h-3 text-[#FF8500]" />
                                  <span>{profile.city}</span>
                                </span>
                              )}
                              <span className="inline-flex items-center gap-0.5 font-bold text-[#073B70]">
                                <Star className="w-3 h-3 fill-[#FF8500] text-[#FF8500]" />
                                <span>{profile.rating > 0 ? profile.rating.toFixed(1) : 'New'}</span>
                              </span>
                              <span>
                                {profile.postsCount} {profile.postsCount === 1 ? 'post' : 'posts'} · {profile.followersCount} followers
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="px-4 pb-4 pt-1">
                          <FollowButton
                            targetUserId={profile.id}
                            targetName={profile.name}
                            initialIsFollowing={profile.isFollowing}
                            initialFollowsYou={profile.followsYou}
                            initialFollowersCount={profile.followersCount}
                            compact={false}
                            fullWidth
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
