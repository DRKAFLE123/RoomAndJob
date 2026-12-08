'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Logo } from './Logo';
import { useAuth } from '@/context/AuthContext';
import { 
  ChevronDown, 
  Check, 
  LogOut, 
  Coins, 
  GraduationCap,
  Home,
  Building2,
  Briefcase,
  LayoutDashboard,
  PlusCircle,
  Globe,
  ListChecks,
  Bookmark,
  Clock,
  ShieldCheck,
  HelpCircle,
  Settings,
  Camera,
  User,
  Lock,
  X,
  CheckCircle2,
  Crown,
  Zap,
  MessageSquare,
  Bell,
  AlertCircle,
  Search,
  Mail,
  Download
} from 'lucide-react';
import { UpgradePackageModal } from './UpgradePackageModal';
import { PostTypeModal } from './PostTypeModal';
import { PackageTier } from '@/types';
import { buildSeoPath } from '@/utils/seoUrl';
import { COVER_PRESETS } from './ProfileSidebarCard';

export interface CountryOption {
  code: string;
  name: string;
  flag: string;
  flagUrl: string;
  currency: string;
  currencySymbol: string;
}

export const COUNTRIES: CountryOption[] = [
  { code: 'NP', name: 'Nepal', flag: '🇳🇵', flagUrl: 'https://flagcdn.com/w40/np.png', currency: 'NPR', currencySymbol: 'Rs' },
  { code: 'IN', name: 'India', flag: '🇮🇳', flagUrl: 'https://flagcdn.com/w40/in.png', currency: 'INR', currencySymbol: '₹' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷', flagUrl: 'https://flagcdn.com/w40/kr.png', currency: 'KRW', currencySymbol: '₩' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵', flagUrl: 'https://flagcdn.com/w40/jp.png', currency: 'JPY', currencySymbol: '¥' },
];

interface NavbarProps {
  currentCountry: string;
  onSelectCountry: (countryName: string) => void;
  activeTab: 'all' | 'room' | 'job' | 'thought';
  onSelectTab: (tab: 'all' | 'room' | 'job' | 'thought') => void;
  hideBottomNav?: boolean;
  isSearchActive?: boolean;
  isSearchMode?: boolean;
  onOpenSearch?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentCountry,
  onSelectCountry,
  activeTab,
  onSelectTab,
  hideBottomNav = false,
  isSearchActive = false,
  isSearchMode = false,
  onOpenSearch,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, openAuthModal, logout, updateUser } = useAuth();
  
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [upgradeInitialPackage, setUpgradeInitialPackage] = useState<PackageTier | undefined>(undefined);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [isPostTypeModalOpen, setIsPostTypeModalOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState<Array<{ id: string; title: string; message: string; time: string; type: 'unavailable' | 'info'; link?: string }>>([]);

  // Profile Settings Form State
  const [editName, setEditName] = useState(user?.name || '');
  const [editAvatarUrl, setEditAvatarUrl] = useState(user?.avatarUrl || '');
  const [editBio, setEditBio] = useState(user?.bio || '');
  const [editCoverUrl, setEditCoverUrl] = useState(user?.coverUrl || 'preset:navy-gold');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState<string | null>(null);

  // Sync state if user loads later or logs out
  React.useEffect(() => {
    if (!user) {
      setIsNotificationsOpen(false);
      setIsProfileOpen(false);
      return;
    }
    if (user.name && !editName) setEditName(user.name);
    if (user.avatarUrl && !editAvatarUrl) setEditAvatarUrl(user.avatarUrl);
    if (user.bio && !editBio) setEditBio(user.bio);
    if (user.coverUrl) setEditCoverUrl(user.coverUrl);
  }, [user]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOpenSettings = () => {
      if (user) {
        setEditName(user.name || '');
        setEditAvatarUrl(user.avatarUrl || '');
        setEditBio(user.bio || '');
        setEditCoverUrl(user.coverUrl || 'preset:navy-gold');
        setIsSettingsOpen(true);
      } else {
        openAuthModal();
      }
    };
    window.addEventListener('roomandjob_open_profile_settings', handleOpenSettings);
    return () => window.removeEventListener('roomandjob_open_profile_settings', handleOpenSettings);
  }, [user, openAuthModal]);

  // Facebook-Style Scroll Auto-Hide System:
  // - Scrolling down: smoothly slides header up (-translate-y-full) and bottom nav down (translate-y-full)
  // - Scrolling up: immediately slides header and bottom nav back into view (translate-y-0)
  // - At top of page (scrollY <= 60px): always visible
  const [isNavbarVisible, setIsNavbarVisible] = useState(true);
  const lastScrollYRef = useRef(0);
  const isAnyMenuOpen = isCountryOpen || isProfileOpen || isSettingsOpen || isVerifyModalOpen || isUpgradeModalOpen || isHelpModalOpen || isPostTypeModalOpen || isNotificationsOpen;

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;
          const delta = currentScrollY - lastScrollYRef.current;

          // Always show when near top of page
          if (currentScrollY <= 60) {
            setIsNavbarVisible(true);
          } else if (!isAnyMenuOpen) {
            // Delta threshold to ignore minor micro-jitters
            if (delta > 8) {
              // Scrolling down
              setIsNavbarVisible(false);
            } else if (delta < -8) {
              // Scrolling up: in search mode, keep navbar out of way so search bar stays pinned at top-0
              if (isSearchMode) {
                setIsNavbarVisible(false);
              } else {
                setIsNavbarVisible(true);
              }
            }
          }

          lastScrollYRef.current = currentScrollY;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isAnyMenuOpen]);

  const selectedCountryObj = COUNTRIES.find((c) => c.name === currentCountry) || COUNTRIES[0];
  const shouldShowNavbar = isNavbarVisible && !isSearchActive && !isSearchMode;

  const isFeedPage =
    !pathname?.startsWith('/dashboard') &&
    !pathname?.startsWith('/post') &&
    !pathname?.startsWith('/partners') &&
    !pathname?.startsWith('/wallet') &&
    !pathname?.startsWith('/super-admin') &&
    !pathname?.startsWith('/privacy') &&
    !pathname?.startsWith('/terms') &&
    !pathname?.startsWith('/verify-email') &&
    !pathname?.startsWith('/network') &&
    !pathname?.startsWith('/listing/');

  const handleNavTabSelect = (tab: 'all' | 'room' | 'job' | 'thought') => {
    if (!isFeedPage) {
      router.push(buildSeoPath({ country: currentCountry, tab }));
      return;
    }
    onSelectTab(tab);
  };

  const handlePostClick = () => {
    if (!user) {
      openAuthModal('/post');
    } else {
      setIsPostTypeModalOpen(true);
    }
  };

  return (
    <>
      {/* TOP DESKTOP & MOBILE HEADER */}
      <header className={`sticky top-0 z-40 bg-[#FFFFFF] border-b border-[#DDE3EA] shadow-xs transition-transform duration-300 ease-in-out ${
        shouldShowNavbar ? 'translate-y-0' : '-translate-y-full shadow-none pointer-events-none'
      }`}>
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-4">
            
            {/* 1. LEFT: Brand Logo + Compact Search Trigger Icon */}
            <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0 min-w-0">
              <Link 
                href={buildSeoPath({ country: currentCountry, tab: 'all' })} 
                onClick={() => {
                  if (isFeedPage) {
                    onSelectTab('all');
                  }
                }}
                className="flex-shrink-0"
              >
                <div className="hidden sm:block">
                  <Logo size="md" />
                </div>
                <div className="sm:hidden">
                  <Logo size="sm" />
                </div>
              </Link>

              <button
                type="button"
                onClick={() => {
                  if (onOpenSearch) {
                    onOpenSearch();
                  } else {
                    router.push('/?search=1');
                  }
                }}
                title="Search rooms, flats, jobs or areas"
                aria-label="Search"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#F2F5F9] hover:bg-[#DDE3EA]/70 border border-[#DDE3EA] hover:border-[#073B70] text-[#073B70] flex items-center justify-center transition active:scale-95 cursor-pointer shrink-0"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>

            {/* 2. CENTER: LinkedIn-Style Icon-Above-Label Navigation (Desktop) */}
            <nav className="hidden md:flex flex-1 justify-center h-full">
              <div className="flex items-stretch gap-1 lg:gap-3 h-full">
                {[
                  { id: 'all' as const, label: 'Home', Icon: Home, activeColor: 'text-[#073B70] border-[#073B70]' },
                  { id: 'room' as const, label: 'Rooms', Icon: Building2, activeColor: 'text-[#073B70] border-[#073B70]' },
                  { id: 'job' as const, label: 'Jobs', Icon: Briefcase, activeColor: 'text-[#073B70] border-[#073B70]' },
                  { id: 'thought' as const, label: 'Thoughts', Icon: MessageSquare, activeColor: 'text-[#167A45] border-[#1E9E5A]' },
                ].map(({ id, label, Icon, activeColor }) => {
                  const isActive = isFeedPage && activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleNavTabSelect(id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex flex-col items-center justify-center gap-0.5 px-4 lg:px-5 h-full border-b-2 transition cursor-pointer ${
                        isActive
                          ? `${activeColor} font-black`
                          : 'border-transparent text-gray-500 hover:text-[#073B70] font-semibold'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                      <span className="text-[11px] leading-none tracking-tight">{label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* 3. RIGHT: Utility Cluster (Country Selector + Post CTA + Profile Menu) */}
            <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
              
              {/* Compact Country Selector (Real Flag + Code only, Full names in dropdown) */}
              <div className="relative">
                <button
                  onClick={() => setIsCountryOpen(!isCountryOpen)}
                  className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-full border text-[#073B70] text-xs font-bold transition shadow-2xs cursor-pointer ${
                    isCountryOpen 
                      ? 'bg-white border-[#073B70] ring-2 ring-[#073B70]/10' 
                      : 'bg-[#F2F5F9] border-[#DDE3EA] hover:border-[#073B70]'
                  }`}
                  title={`Selected Country: ${selectedCountryObj.name} (${selectedCountryObj.code})`}
                >
                  <img 
                    src={selectedCountryObj.flagUrl} 
                    alt={selectedCountryObj.name} 
                    className="w-4 h-3 object-contain rounded-xs shadow-2xs shrink-0"
                  />
                  <span className="hidden sm:inline font-black text-xs text-[#073B70] tracking-wide">
                    {selectedCountryObj.code}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 flex-shrink-0 ${
                    isCountryOpen ? 'rotate-180 text-[#073B70] opacity-100' : 'opacity-60'
                  }`} />
                </button>

                {isCountryOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setIsCountryOpen(false)}
                    />
                    <div className="fixed inset-x-3 top-[60px] max-h-[calc(100dvh-76px)] overflow-y-auto sm:overflow-visible sm:inset-auto sm:absolute sm:left-0 sm:top-full sm:mt-2 sm:w-64 bg-[#FFFFFF] rounded-2xl shadow-2xl border border-[#DDE3EA] py-2 z-50 animate-in fade-in zoom-in-95">
                      {/* Visual caret pointing to trigger button (desktop popover) */}
                      <div className="hidden sm:block absolute -top-1.5 left-5 w-3 h-3 bg-white border-t border-l border-[#DDE3EA] rotate-45 pointer-events-none" />
                      
                      <div className="px-3 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1 border-b border-gray-100 pb-2 mb-1">
                        <Globe className="w-3 h-3 text-[#073B70]" />
                        <span>Select Country / Region</span>
                      </div>
                      {COUNTRIES.map((country) => (
                        <button
                          key={country.code}
                          onClick={() => {
                            onSelectCountry(country.name);
                            setIsCountryOpen(false);
                          }}
                          className="w-full px-3 py-2.5 text-left flex items-center justify-between text-xs hover:bg-[#F2F5F9] text-[#263445] transition cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img 
                              src={country.flagUrl} 
                              alt={country.flag} 
                              className="w-5 h-3.5 object-contain rounded-xs shadow-2xs shrink-0" 
                            />
                            <div className="min-w-0">
                              <span className="font-extrabold text-xs text-[#263445] block truncate">
                                {country.name}
                              </span>
                              <span className="text-[10px] text-gray-400 block font-mono">
                                {country.code} • {country.currency} ({country.currencySymbol})
                              </span>
                            </div>
                          </div>
                          {currentCountry === country.name && (
                            <Check className="w-4 h-4 text-[#1E9E5A] shrink-0 ml-2" />
                          )}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Desktop Post CTA */}
              <button 
                onClick={handlePostClick}
                className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#FF5500] hover:from-[#e66a00] hover:to-[#e64a00] text-white font-black text-xs sm:text-sm shadow-sm transition transform active:scale-95 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-white" />
                <span>Post &amp; Earn</span>
              </button>

              {/* Notification Bell (Saved Property & Status Updates — logged-in users only) */}
              {user && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                    title="Notifications & Saved Property Alerts"
                    className="relative p-2 rounded-xl text-[#073B70] hover:bg-[#F2F5F9] border border-transparent hover:border-[#DDE3EA] transition flex items-center justify-center cursor-pointer"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadNotifications.length > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 animate-pulse ring-2 ring-white" />
                    )}
                  </button>

                  {isNotificationsOpen && (
                    <>
                      <div 
                        className="fixed inset-0 z-40" 
                        onClick={() => setIsNotificationsOpen(false)} 
                      />
                      <div className="fixed inset-x-3 top-[60px] max-h-[calc(100dvh-76px)] sm:inset-auto sm:absolute sm:right-0 sm:top-full sm:mt-2 sm:w-80 bg-white rounded-2xl shadow-2xl border border-[#DDE3EA] p-3 z-50 animate-in fade-in zoom-in-95 space-y-2">
                        <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                          <span className="text-xs font-black text-[#073B70] flex items-center gap-1.5">
                            <Bell className="w-3.5 h-3.5 text-[#FF8500]" />
                            <span>Notifications</span>
                          </span>
                          {unreadNotifications.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setUnreadNotifications([])}
                              className="text-[10px] text-gray-400 hover:text-gray-600 font-bold cursor-pointer"
                            >
                              Mark all read
                            </button>
                          )}
                        </div>

                        <div className="space-y-1.5 max-h-72 overflow-y-auto">
                          {unreadNotifications.length === 0 ? (
                            <div className="py-6 text-center text-xs text-gray-400">
                              No new notifications
                            </div>
                          ) : (
                            unreadNotifications.map((n) => (
                              <div 
                                key={n.id}
                                className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/60 hover:bg-amber-50 transition text-left space-y-1"
                              >
                                <div className="flex items-start gap-2">
                                  <span className="p-1 rounded-md bg-amber-100 text-amber-700 shrink-0 mt-0.5">
                                    <AlertCircle className="w-3.5 h-3.5" />
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-1">
                                      <h5 className="text-xs font-bold text-amber-950 truncate">{n.title}</h5>
                                      <span className="text-[10px] text-gray-400 whitespace-nowrap">{n.time}</span>
                                    </div>
                                    <p className="text-[11px] text-amber-800 leading-snug mt-0.5">{n.message}</p>
                                    {n.link && (
                                      <Link
                                        href={n.link}
                                        onClick={() => setIsNotificationsOpen(false)}
                                        className="inline-block mt-1 text-[11px] font-bold text-[#073B70] hover:underline"
                                      >
                                        Explore similar available listings →
                                      </Link>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* User Profile / Dashboard Menu */}
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-1.5 p-1 rounded-full hover:bg-[#F2F5F9] border border-transparent hover:border-[#DDE3EA] transition"
                  >
                    {user.avatarUrl ? (
                      <img 
                        src={user.avatarUrl} 
                        alt={user.name || 'User'} 
                        className="w-8 h-8 rounded-full object-cover border border-[#073B70]/20"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[#073B70] text-white flex items-center justify-center font-bold text-xs">
                        {user.name ? user.name.charAt(0) : 'U'}
                      </div>
                    )}
                    <ChevronDown className="w-3.5 h-3.5 text-gray-500 hidden sm:block" />
                  </button>

                  {isProfileOpen && (
                    <>
                      <div 
                        className="fixed inset-0 z-40" 
                        onClick={() => setIsProfileOpen(false)}
                      />
                      <div className="fixed inset-x-3 top-[60px] max-h-[calc(100dvh-76px)] overflow-y-auto sm:inset-auto sm:absolute sm:right-0 sm:top-full sm:mt-2 sm:w-72 sm:max-h-[82vh] bg-[#FFFFFF] rounded-2xl shadow-2xl border border-[#DDE3EA] p-3 z-50 space-y-2 animate-in fade-in zoom-in-95">
                        
                        {/* Profile Header Card */}
                        <div className="px-3 py-2.5 bg-[#F2F5F9] rounded-xl border border-[#DDE3EA]/70">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              {user.avatarUrl ? (
                                <img 
                                  src={user.avatarUrl} 
                                  alt={user.name || 'User'} 
                                  className="w-9 h-9 rounded-full object-cover border border-[#073B70]/20 shrink-0"
                                />
                              ) : (
                                <div className="w-9 h-9 rounded-full bg-[#073B70] text-white flex items-center justify-center font-bold text-xs shrink-0">
                                  {user.name ? user.name.charAt(0) : 'U'}
                                </div>
                              )}
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-extrabold text-xs text-[#263445] truncate block">
                                    {user.name || 'User Account'}
                                  </span>
                                  {/* P or A Badge */}
                                  <span 
                                    title={user.role === 'AGENCY' ? 'Agency Account (A)' : 'Person / Individual Account (P)'}
                                    className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[9px] font-black shrink-0 ${
                                      user.role === 'AGENCY' 
                                        ? 'bg-blue-100 text-[#073B70] border border-blue-200' 
                                        : 'bg-gray-200 text-gray-700 border border-gray-300'
                                    }`}
                                  >
                                    {user.role === 'AGENCY' ? 'A' : 'P'}
                                  </span>
                                </div>
                                <span className="text-[10px] text-gray-500 block truncate font-mono">
                                  {user.phone}
                                </span>
                              </div>
                            </div>

                            {/* Verification Pill */}
                            <div>
                              {(user.plan === 'BUSINESS' || user.isBadgeVerified) ? (
                                <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-[#073B70] bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded-full shrink-0">
                                  <ShieldCheck className="w-3 h-3 text-[#1E9E5A]" />
                                  <span>Verified</span>
                                </span>
                              ) : (
                                <button 
                                  onClick={() => {
                                    setIsProfileOpen(false);
                                    setIsUpgradeModalOpen(true);
                                  }}
                                  className="inline-flex items-center gap-0.5 text-[9px] font-bold text-[#FF8500] bg-[#FFF8F0] border border-[#FF8500]/30 px-1.5 py-0.5 rounded-full shrink-0 hover:bg-[#FF8500]/10 transition"
                                >
                                  <span>Upgrade</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Dropdown Items (Top to Bottom) */}
                        <div className="space-y-0.5 pt-1 text-xs">
                          {user?.role === 'ADMIN' && (
                            <Link
                              href="/super-admin"
                              onClick={() => setIsProfileOpen(false)}
                              className="w-full flex items-center justify-between px-3 py-2 font-black rounded-xl bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 transition border border-amber-500/20 mb-1"
                            >
                              <span className="flex items-center gap-2">
                                <Crown className="w-4 h-4 text-amber-600" />
                                <span>Super Admin</span>
                              </span>
                              <span className="text-[10px] bg-amber-500 text-white px-1.5 py-0.5 rounded-md font-black uppercase">
                                Portal
                              </span>
                            </Link>
                          )}
                          
                          {/* 1. Dashboard (Overview) */}
                          <Link
                            href="/dashboard"
                            onClick={() => setIsProfileOpen(false)}
                            className={`w-full flex items-center justify-between px-3 py-2 font-bold rounded-xl transition ${
                              pathname === '/dashboard'
                                ? 'bg-[#073B70]/10 text-[#073B70]'
                                : 'text-[#263445] hover:bg-[#F2F5F9] hover:text-[#073B70]'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <LayoutDashboard className="w-4 h-4 text-[#073B70]" />
                              <span>Dashboard</span>
                            </span>
                            <span className="text-[10px] bg-slate-100 text-gray-500 px-1.5 py-0.5 rounded-md font-semibold">
                              Overview
                            </span>
                          </Link>

                          {/* 2. My Listings */}
                          <Link
                            href="/dashboard#my-listings"
                            onClick={() => setIsProfileOpen(false)}
                            className="w-full flex items-center justify-between px-3 py-2 font-bold text-[#263445] hover:bg-[#F2F5F9] hover:text-[#073B70] rounded-xl transition"
                          >
                            <span className="flex items-center gap-2">
                              <ListChecks className="w-4 h-4 text-[#073B70]" />
                              <span>My Listings</span>
                            </span>
                            <span className="text-[10px] bg-blue-50 text-[#073B70] px-1.5 py-0.5 rounded-md font-semibold">Active</span>
                          </Link>

                          {/* 2. Saved */}
                          <Link
                            href="/dashboard#saved"
                            onClick={() => setIsProfileOpen(false)}
                            className="w-full flex items-center justify-between px-3 py-2 font-bold text-[#263445] hover:bg-[#F2F5F9] hover:text-[#073B70] rounded-xl transition"
                          >
                            <span className="flex items-center gap-2">
                              <Bookmark className="w-4 h-4 text-[#FF8500]" />
                              <span>Saved</span>
                            </span>
                            <span className="text-[10px] text-gray-400 font-medium">Bookmarks</span>
                          </Link>

                          {/* 3. Earnings */}
                          <Link
                            href="/wallet"
                            onClick={() => setIsProfileOpen(false)}
                            className="w-full flex items-center justify-between px-3 py-2 font-bold text-[#263445] hover:bg-[#F2F5F9] hover:text-[#073B70] rounded-xl transition"
                          >
                            <span className="flex items-center gap-2">
                              <Coins className="w-4 h-4 text-[#FF8500]" />
                              <span>Earnings</span>
                            </span>
                            <span className="text-xs font-black text-[#FF8500]">
                              NPR {(user.wallet?.balance ?? 0).toLocaleString()}
                            </span>
                          </Link>

                          {/* 4. Upgrade Packages */}
                          <button
                            onClick={() => {
                              setIsProfileOpen(false);
                              setIsUpgradeModalOpen(true);
                            }}
                            className="w-full flex items-center justify-between px-3 py-2 font-bold text-[#263445] hover:bg-[#F2F5F9] hover:text-[#073B70] rounded-xl transition text-left cursor-pointer"
                          >
                            <span className="flex items-center gap-2">
                              <Crown className="w-4 h-4 text-[#FF8500]" />
                              <span>Upgrade Packages</span>
                            </span>
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                              user.plan === 'BUSINESS'
                                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                : user.plan === 'PRO'
                                ? 'bg-blue-100 text-[#073B70]'
                                : 'bg-emerald-50 text-[#1E9E5A] border border-emerald-200'
                            }`}>
                              {user.plan === 'BUSINESS' ? 'Premium VIP' : user.plan === 'PRO' ? 'Pro' : '3 Plans'}
                            </span>
                          </button>

                          {/* 6. Verification */}
                          <button
                            onClick={() => {
                              setIsProfileOpen(false);
                              setIsVerifyModalOpen(true);
                            }}
                            className="w-full flex items-center justify-between px-3 py-2 font-bold text-[#263445] hover:bg-[#F2F5F9] hover:text-[#073B70] rounded-xl transition text-left"
                          >
                            <span className="flex items-center gap-2">
                              <ShieldCheck className={`w-4 h-4 ${user.plan === 'BUSINESS' || user.isBadgeVerified ? 'text-[#1E9E5A]' : 'text-gray-400'}`} />
                              <span>Verification</span>
                            </span>
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                              user.plan === 'BUSINESS' || user.isBadgeVerified
                                ? 'bg-emerald-50 text-[#1E9E5A] border border-emerald-200'
                                : 'bg-amber-50 text-[#FF8500] border border-[#FF8500]/30'
                            }`}>
                              {user.plan === 'BUSINESS' || user.isBadgeVerified ? '✓ Verified' : 'Rs. 999/yr or Premium'}
                            </span>
                          </button>

                          {/* 6. Profile Settings */}
                          <button
                            onClick={() => {
                              setIsProfileOpen(false);
                              setIsSettingsOpen(true);
                            }}
                            className="w-full flex items-center justify-between px-3 py-2 font-bold text-[#263445] hover:bg-[#F2F5F9] hover:text-[#073B70] rounded-xl transition text-left"
                          >
                            <span className="flex items-center gap-2">
                              <Settings className="w-4 h-4 text-gray-500" />
                              <span>Profile Settings</span>
                            </span>
                            <span className="text-[10px] text-gray-400 font-medium">Photo &amp; Name</span>
                          </button>

                          {/* Install App / Shortcut */}
                          <button
                            type="button"
                            onClick={async () => {
                              setIsProfileOpen(false);
                              const promptEvt = window.__roomandjobDeferredInstallPrompt;
                              if (promptEvt) {
                                await promptEvt.prompt();
                                const choice = await promptEvt.userChoice;
                                if (choice.outcome === 'accepted') {
                                  window.__roomandjobDeferredInstallPrompt = null;
                                }
                                return;
                              }
                              const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent);
                              alert(
                                isIos
                                  ? 'To install RoomAndJob on iPhone/iPad: tap the Safari Share icon (↑) and choose "Add to Home Screen".'
                                  : 'To install RoomAndJob or create a shortcut: open your browser menu (⋮) and select "Install app" or "Save and share → Create shortcut".'
                              );
                            }}
                            className="w-full flex items-center justify-between px-3 py-2 font-bold text-[#073B70] bg-blue-50/70 hover:bg-blue-100/80 rounded-xl transition text-left cursor-pointer"
                          >
                            <span className="flex items-center gap-2">
                              <Download className="w-4 h-4 text-[#073B70]" />
                              <span>Install App / Shortcut</span>
                            </span>
                            <span className="text-[10px] text-[#FF8500] font-black">PWA</span>
                          </button>

                          {/* 7. Help */}
                          <button
                            onClick={() => {
                              setIsProfileOpen(false);
                              setIsHelpModalOpen(true);
                            }}
                            className="w-full flex items-center justify-between px-3 py-2 font-bold text-[#263445] hover:bg-[#F2F5F9] hover:text-[#073B70] rounded-xl transition text-left"
                          >
                            <span className="flex items-center gap-2">
                              <HelpCircle className="w-4 h-4 text-gray-500" />
                              <span>Help</span>
                            </span>
                            <span className="text-[10px] text-gray-400 font-medium">Support &amp; FAQ</span>
                          </button>

                          {/* 8. Log out */}
                          <button
                            onClick={() => {
                              setIsProfileOpen(false);
                              logout();
                            }}
                            className="w-full text-left px-3 py-2 font-bold text-red-600 hover:bg-red-50 rounded-xl transition flex items-center gap-2 border-t border-[#F2F5F9] mt-1 pt-2"
                          >
                            <LogOut className="w-4 h-4 text-red-500" />
                            <span>Log out</span>
                          </button>

                        </div>

                      </div>
                    </>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => openAuthModal()}
                  className="px-2.5 sm:px-3 py-1.5 rounded-xl border border-[#DDE3EA] hover:border-[#073B70] text-xs font-bold text-[#073B70] hover:bg-[#F2F5F9] transition whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Log In
                </button>
              )}

            </div>

          </div>
        </div>
      </header>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      {!hideBottomNav && !pathname?.startsWith('/listing/') && (() => {
        const isHomeActive = isFeedPage && activeTab === 'all';
        const isRoomActive = isFeedPage && activeTab === 'room';
        const isJobActive = isFeedPage && activeTab === 'job';
        const isThoughtActive = isFeedPage && activeTab === 'thought';

        return (
          <nav className={`md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DDE3EA] px-1.5 py-1.5 pb-[max(env(safe-area-inset-bottom),0.5rem)] shadow-lg transition-transform duration-300 ease-in-out ${
            shouldShowNavbar ? 'translate-y-0' : 'translate-y-full pointer-events-none'
          }`}>
            <div className="flex items-center justify-around max-w-md mx-auto gap-1">
              
              {/* 1. Home */}
              <button
                onClick={() => handleNavTabSelect('all')}
                aria-current={isHomeActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 min-w-[56px] px-2.5 py-1 text-[10px] transition cursor-pointer ${
                  isHomeActive
                    ? 'text-[#052A50] font-black'
                    : 'text-gray-400 hover:text-[#073B70] font-medium'
                }`}
              >
                <Home className={`w-5 h-5 ${isHomeActive ? 'text-[#052A50] stroke-[2.5]' : 'text-gray-400'}`} />
                <span>Home</span>
              </button>

              {/* 2. Room */}
              <button
                onClick={() => handleNavTabSelect('room')}
                aria-current={isRoomActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 min-w-[56px] px-2.5 py-1 text-[10px] transition cursor-pointer ${
                  isRoomActive
                    ? 'text-[#052A50] font-black'
                    : 'text-gray-400 hover:text-[#073B70] font-medium'
                }`}
              >
                <Building2 className={`w-5 h-5 ${isRoomActive ? 'text-[#052A50] stroke-[2.5]' : 'text-gray-400'}`} />
                <span>Room</span>
              </button>

              {/* 3. Elevated Post & Earn Circle (Center) */}
              <button
                onClick={handlePostClick}
                className="flex flex-col items-center -mt-5 group cursor-pointer shrink-0"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-[#FF7A00] to-[#FF5500] group-active:scale-90 text-white flex items-center justify-center shadow-md border-3 border-white transition transform">
                  <PlusCircle className="w-6 h-6 text-white" />
                </div>
                <span className="text-[10px] font-black text-[#D96A00] mt-0.5">Post</span>
              </button>

              {/* 4. Jobs */}
              <button
                onClick={() => handleNavTabSelect('job')}
                aria-current={isJobActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 min-w-[56px] px-2.5 py-1 text-[10px] transition cursor-pointer ${
                  isJobActive
                    ? 'text-[#052A50] font-black'
                    : 'text-gray-400 hover:text-[#073B70] font-medium'
                }`}
              >
                <Briefcase className={`w-5 h-5 ${isJobActive ? 'text-[#052A50] stroke-[2.5]' : 'text-gray-400'}`} />
                <span>Jobs</span>
              </button>

              {/* 5. Community Thoughts */}
              <button
                onClick={() => handleNavTabSelect('thought')}
                aria-current={isThoughtActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 min-w-[56px] px-2.5 py-1 text-[10px] transition cursor-pointer ${
                  isThoughtActive
                    ? 'text-[#167A45] font-black'
                    : 'text-gray-400 hover:text-[#1E9E5A] font-medium'
                }`}
              >
                <MessageSquare className={`w-5 h-5 ${isThoughtActive ? 'text-[#167A45] stroke-[2.5]' : 'text-gray-400'}`} />
                <span>Thoughts</span>
              </button>

            </div>
          </nav>
        );
      })()}

      {/* =========================================================================
          PROFILE SETTINGS MODAL (Change Name, Profile Picture, 1-Mobile Locked)
         ========================================================================= */}
      {isSettingsOpen && user && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-md w-full p-4 sm:p-6 shadow-2xl border border-[#DDE3EA] space-y-4 sm:space-y-5 animate-in zoom-in-95 max-h-[92vh] overflow-y-auto my-auto">
            <div className="flex items-center justify-between border-b border-[#F2F5F9] pb-3">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#073B70]" />
                <h3 className="font-black text-base text-[#263445]">Profile Settings</h3>
              </div>
              <button 
                onClick={() => setIsSettingsOpen(false)}
                className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {profileSuccessMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#1E9E5A] rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{profileSuccessMsg}</span>
              </div>
            )}

            {/* Profile Picture Change Section */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-700 block">Profile Picture</label>
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16 rounded-2xl bg-[#073B70] text-white flex items-center justify-center font-black text-xl overflow-hidden border-2 border-[#DDE3EA] shrink-0">
                  {editAvatarUrl ? (
                    <img src={editAvatarUrl} alt={editName || 'User'} className="w-full h-full object-cover" />
                  ) : (
                    editName ? editName.charAt(0) : user.phone.slice(-2)
                  )}
                </div>
                <div className="flex-1 space-y-1.5">
                  <input
                    type="url"
                    value={editAvatarUrl}
                    onChange={(e) => setEditAvatarUrl(e.target.value)}
                    placeholder="Enter image URL (https://...)"
                    className="w-full text-xs px-3 py-2 rounded-xl border border-[#DDE3EA] focus:outline-none focus:border-[#073B70]"
                  />
                  <div className="flex gap-1.5">
                    {/* Quick Avatar Presets */}
                    <button
                      type="button"
                      onClick={() => setEditAvatarUrl('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80')}
                      className="text-[10px] px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded-md font-semibold text-gray-600 transition"
                    >
                      Preset 1
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditAvatarUrl('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80')}
                      className="text-[10px] px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded-md font-semibold text-gray-600 transition"
                    >
                      Preset 2
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditAvatarUrl('')}
                      className="text-[10px] px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded-md font-semibold text-gray-600 transition"
                    >
                      Initials
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Display Name Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700 block">Full Name / Display Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Enter your full name or company name"
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-[#DDE3EA] focus:outline-none focus:border-[#073B70] font-semibold text-[#263445]"
              />
            </div>

            {/* Cover Banner Selector (LinkedIn-style Card Cover) */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-700 block">Profile Cover Banner</label>
              <div className="grid grid-cols-3 gap-2">
                {COVER_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setEditCoverUrl(preset.id)}
                    className={`h-10 rounded-xl ${preset.gradient} border-2 transition relative overflow-hidden cursor-pointer ${
                      editCoverUrl === preset.id
                        ? 'border-[#FF8500] ring-2 ring-[#FF8500]/30'
                        : 'border-white/60 opacity-85 hover:opacity-100'
                    }`}
                  >
                    <span className="absolute bottom-1 left-1.5 text-[9px] font-black text-white drop-shadow">
                      {preset.label.split(' ')[0]}
                    </span>
                  </button>
                ))}
              </div>
              <input
                type="url"
                value={editCoverUrl.startsWith('preset:') ? '' : editCoverUrl}
                onChange={(e) => setEditCoverUrl(e.target.value || 'preset:navy-gold')}
                placeholder="Or paste custom cover photo URL (https://...)"
                className="w-full text-xs px-3 py-2 rounded-xl border border-[#DDE3EA] focus:outline-none focus:border-[#073B70]"
              />
            </div>

            {/* Bio / Headline */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-gray-700 block">Short Bio / Headline</label>
                <span className="text-[10px] text-gray-400">{editBio.length}/220</span>
              </div>
              <textarea
                rows={2}
                maxLength={220}
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                placeholder="e.g. Verified IT Hiring Agency in Kathmandu • Looking for 1BHK near Patan"
                className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-[#DDE3EA] focus:outline-none focus:border-[#073B70] text-[#263445] resize-none"
              />
            </div>

            {/* 1 Mobile Number = 1 Account (Permanently Locked) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-gray-700">Mobile Number (Verified)</label>
                <span className="text-[10px] font-bold text-[#1E9E5A] bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Check className="w-3 h-3" /> OTP Verified
                </span>
              </div>
              <div className="relative">
                <input
                  type="text"
                  disabled
                  value={user.phone}
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-200 font-mono text-gray-600 cursor-not-allowed pl-9"
                />
                <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              </div>
              <p className="text-[10px] text-gray-400 leading-normal">
                🔒 <strong>1 Mobile Number = 1 Account Policy:</strong> Your mobile number is permanently bound to this account to prevent fake multiple profiles and spam brokers. Mobile numbers cannot be changed directly.
              </p>
            </div>

            {/* Account Type info */}
            <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100 flex items-center justify-between text-xs">
              <span className="text-gray-600">Poster Account Type:</span>
              <span className="font-extrabold text-[#073B70] flex items-center gap-1">
                {user.role === 'AGENCY' ? 'Agency / Broker [A]' : 'Person / Owner [P]'}
              </span>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F2F5F9]">
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSavingProfile}
                onClick={async () => {
                  setIsSavingProfile(true);
                  const cleanBio = editBio.trim() || null;
                  const cleanCover = editCoverUrl.trim() || 'preset:navy-gold';
                  updateUser({
                    name: editName,
                    avatarUrl: editAvatarUrl,
                    bio: cleanBio,
                    coverUrl: cleanCover,
                  });
                  try {
                    await fetch('/api/auth/me', {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        name: editName,
                        avatarUrl: editAvatarUrl || null,
                        bio: cleanBio,
                        coverUrl: cleanCover,
                      }),
                    });
                  } catch {}
                  setIsSavingProfile(false);
                  setProfileSuccessMsg('Profile updated successfully!');
                  setTimeout(() => {
                    setProfileSuccessMsg(null);
                    setIsSettingsOpen(false);
                  }, 1200);
                }}
                className="px-5 py-2 text-xs font-black text-white bg-[#073B70] hover:bg-[#062f59] rounded-xl shadow-xs transition active:scale-95 disabled:opacity-60 cursor-pointer"
              >
                {isSavingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          VERIFICATION MODAL
         ========================================================================= */}
      {isVerifyModalOpen && user && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-4 sm:p-6 shadow-2xl border border-[#DDE3EA] space-y-4 sm:space-y-5 animate-in zoom-in-95 max-h-[92vh] overflow-y-auto my-auto">
            <div className="flex items-center justify-between border-b border-[#F2F5F9] pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#1E9E5A]" />
                <h3 className="font-black text-base text-[#263445]">Identity &amp; Verified Badge</h3>
              </div>
              <button 
                onClick={() => setIsVerifyModalOpen(false)}
                className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Step 1: Phone */}
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-[#1E9E5A] block">1. Phone Verification</span>
                  <span className="text-[11px] text-gray-600 font-mono">{user.phone}</span>
                </div>
                <span className="text-xs font-black text-[#1E9E5A] flex items-center gap-1">
                  <Check className="w-4 h-4" /> Active
                </span>
              </div>

              {/* Step 2: Official Verified Badge */}
              <div className="p-4 rounded-2xl border space-y-3 bg-[#F8FAFC] border-[#DDE3EA]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className={`w-5 h-5 ${user.plan === 'BUSINESS' || user.isBadgeVerified ? 'text-[#1E9E5A]' : 'text-gray-400'}`} />
                    <span className="text-xs font-black text-[#263445]">2. Official Verified Shield Badge (✓)</span>
                  </div>
                  {user.plan === 'BUSINESS' || user.isBadgeVerified ? (
                    <span className="text-[10px] font-black text-[#1E9E5A] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Check className="w-3 h-3" /> Active
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                      Not Active
                    </span>
                  )}
                </div>

                {user.plan === 'BUSINESS' || user.isBadgeVerified ? (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 leading-relaxed">
                    🎉 Your account is officially verified! The <strong>Verified Shield Badge (✓)</strong> appears next to your name and on all your room, job, and thought listings.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <p className="text-xs text-gray-600 leading-relaxed">
                      The official Verified Shield badge builds instant credibility with room seekers and applicants. <strong>Two ways to get verified:</strong>
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      {/* Way 1: Premium Plan */}
                      <div className="p-3 rounded-2xl bg-gradient-to-b from-amber-50 to-white border border-[#FF8500]/40 flex flex-col justify-between space-y-2">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase text-[#FF8500] tracking-wider">Way 1: Premium</span>
                            <Crown className="w-3.5 h-3.5 text-[#FF8500]" />
                          </div>
                          <span className="text-xs font-black text-[#073B70] block">VIP Agency / Premium</span>
                          <span className="text-xs font-bold text-gray-700">NPR 200 / mo (or NPR 2,000 / yr)</span>
                          <p className="text-[11px] text-gray-500 leading-snug">
                            Includes Verified Badge, 100 active listing slots &amp; #1 feed ranking boost.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setIsVerifyModalOpen(false);
                            setUpgradeInitialPackage('BUSINESS');
                            setIsUpgradeModalOpen(true);
                          }}
                          className="w-full py-2 bg-gradient-to-r from-[#FF7A00] to-[#FF5500] hover:from-[#e66a00] hover:to-[#e64a00] text-white text-xs font-black rounded-xl transition shadow-xs text-center cursor-pointer mt-1"
                        >
                          Activate Premium (Way 1)
                        </button>
                      </div>

                      {/* Way 2: Rs. 999 Yearly */}
                      <div className="p-3 rounded-2xl bg-gradient-to-b from-emerald-50 to-white border border-emerald-300 flex flex-col justify-between space-y-2">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase text-[#1E9E5A] tracking-wider">Way 2: Rs. 999 / yr</span>
                            <ShieldCheck className="w-3.5 h-3.5 text-[#1E9E5A]" />
                          </div>
                          <span className="text-xs font-black text-[#073B70] block">Annual Verified Badge</span>
                          <span className="text-xs font-bold text-[#1E9E5A]">NPR 999 / year</span>
                          <p className="text-[11px] text-gray-500 leading-snug">
                            Standalone Government ID check (Citizenship/License/Reg) valid for 1 full year.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setIsVerifyModalOpen(false);
                            setUpgradeInitialPackage('VERIFIED_YEARLY');
                            setIsUpgradeModalOpen(true);
                          }}
                          className="w-full py-2 bg-[#1E9E5A] hover:bg-emerald-700 text-white text-xs font-black rounded-xl transition shadow-xs text-center cursor-pointer mt-1"
                        >
                          Get Badge Rs. 999/yr (Way 2)
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2 text-right">
              <button
                type="button"
                onClick={() => setIsVerifyModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          HELP & SUPPORT MODAL
         ========================================================================= */}
      {isHelpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-md w-full p-4 sm:p-6 shadow-2xl border border-[#DDE3EA] space-y-4 sm:space-y-5 animate-in zoom-in-95 max-h-[92vh] overflow-y-auto my-auto">
            <div className="flex items-center justify-between border-b border-[#F2F5F9] pb-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-[#073B70]" />
                <h3 className="font-black text-base text-[#263445]">Help &amp; Support</h3>
              </div>
              <button 
                onClick={() => setIsHelpModalOpen(false)}
                className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <span className="font-bold text-[#073B70] block">How Direct Service Charge Works</span>
                <p className="text-gray-600 text-[11px] leading-relaxed">
                  RoomAndJob is a pure mediator. Seekers and posters negotiate and settle direct service charges directly upon room inspection or job offer acceptance. We do not hold escrow custody.
                </p>
              </div>

              <a
                href="https://wa.me/?text=Hello%20RoomAndJob%20Support"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition"
              >
                <span>Chat with WhatsApp Support</span>
              </a>
            </div>

            <div className="pt-1 text-right">
              <button
                type="button"
                onClick={() => setIsHelpModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      {/* UPGRADE PACKAGES MODAL (ACCESSIBLE FROM ANY PAGE VIA NAVBAR) */}
      <UpgradePackageModal
        isOpen={isUpgradeModalOpen}
        initialPackageId={upgradeInitialPackage}
        onClose={() => {
          setIsUpgradeModalOpen(false);
          setUpgradeInitialPackage(undefined);
        }}
      />

      {/* POST TYPE SELECTION MODAL (BOTTOM-SHEET IN MOBILE, DIALOG IN DESKTOP) */}
      <PostTypeModal
        isOpen={isPostTypeModalOpen}
        onClose={() => setIsPostTypeModalOpen(false)}
      />
    </>
  );
};
