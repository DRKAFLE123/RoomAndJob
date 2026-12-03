'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Navbar } from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';
import { getListingDetailUrl } from '@/utils/seoUrl';
import { 
  Home, 
  Briefcase, 
  Coins, 
  Eye, 
  EyeOff,
  CheckCircle2, 
  PlusCircle, 
  Share2, 
  ExternalLink, 
  AlertCircle,
  Clock,
  ArrowUpRight,
  TrendingUp,
  MapPin,
  Lock,
  MessageCircle,
  MessageSquare,
  CornerDownRight,
  Send,
  Bell,
  Megaphone,
  Truck,
  Sofa,
  Bike,
  ToggleLeft,
  ToggleRight,
  PhoneCall,
  Tag,
  Bookmark,
  ShieldCheck,
  Check,
  Crown,
  Zap,
  X,
  XCircle,
  FileText,
  ShieldAlert,
  ArrowRight,
  Filter,
  Trash2,
  Wifi,
  GraduationCap,
  Video,
  Mail
} from 'lucide-react';
import { getVideoPlatformInfo } from '@/lib/videoUtils';
import { clearFeedCache } from '@/lib/postMapper';
import { mockSponsoredBanners } from '@/data/sponsoredBanners';
import { UPGRADE_PACKAGES } from '@/data/packages';
import { UpgradePackageModal } from '@/components/UpgradePackageModal';
import { Footer } from '@/components/Footer';
import { 
  getStoredPartners, 
  addPartner, 
  deletePartner, 
  saveStoredPartners,
  getStoredInquiries,
  PartnerInquiry 
} from '@/data/partnersStore';
import { SponsoredBanner, UpgradeRequest, PackageTier } from '@/types';

interface PosterListing {
  id: string;
  title: string;
  type: 'room' | 'job' | 'thought';
  category: string;
  price: number;
  commissionPercent: number;
  commissionRs: number;
  city: string;
  area: string;
  image: string;
  status: 'ACTIVE' | 'PAUSED' | 'TAKEN' | 'EXPIRED' | 'UNDER_REVIEW';
  views: number;
  contacts: number;
  createdAt: string;
  videoUrl?: string;
  videoPlatform?: string;
}

export default function PosterDashboardPage() {
  const { user, openAuthModal } = useAuth();
  const [currentCountry, setCurrentCountry] = useState('Nepal');

  // Real listings posted by the current logged-in user (no fake sample data)
  const [myListings, setMyListings] = useState<PosterListing[]>([]);
  const [isLoadingMyListings, setIsLoadingMyListings] = useState<boolean>(true);
  const [savedListings] = useState<Array<{ id: string; title: string; area: string; city: string; price: number; image?: string; type: 'room' | 'job' }>>([]);
  const [pendingHolds] = useState<Array<{ id: string; listingTitle: string; seekerName: string; seekerPhone: string; remainingText: string; feeAmount: number; feePercent: number }>>([]);

  // Seeker Questions & Comments (zero until real questions exist)
  const [inquiries, setInquiries] = useState<Array<{
    id: string;
    listingId: string;
    listingTitle: string;
    seekerName: string;
    question: string;
    time: string;
    reply: string | null;
    replyTime: string | null;
  }>>([]);

  // Load all real posts belonging to the logged-in user (including ACTIVE, PAUSED/Unlisted, TAKEN)
  useEffect(() => {
    async function loadUserPosts() {
      if (!user) {
        setMyListings([]);
        setIsLoadingMyListings(false);
        return;
      }
      try {
        setIsLoadingMyListings(true);
        const res = await fetch('/api/posts?mine=true', { cache: 'no-store' });
        const data = await res.json();
        const rows = Array.isArray(data.posts) ? data.posts : [];
        const mine = rows.filter((p: any) => {
          const sameId = user.id && (p.posterId === user.id || p.poster?.id === user.id);
          const samePhone = user.phone && p.poster?.phone && p.poster.phone === user.phone;
          const sameEmail = user.email && p.poster?.email && p.poster.email.toLowerCase() === user.email.toLowerCase();
          return Boolean(sameId || samePhone || sameEmail);
        });

        const formatted: PosterListing[] = mine.map((p: any) => ({
          id: p.id.startsWith('post_') ? p.id.replace('post_', '') : p.id,
          title: p.title,
          type: p.type === 'JOB' ? 'job' : p.type === 'THOUGHT' ? 'thought' : 'room',
          category: p.category,
          price: p.price || 0,
          commissionPercent: p.commissionPercent ?? 0,
          commissionRs: p.commissionAmount ?? Math.round(((p.price || 0) * (p.commissionPercent ?? 0)) / 100),
          city: p.district || 'Kathmandu',
          area: p.area || '',
          image: p.type !== 'JOB' && Array.isArray(p.images) && p.images[0] && !String(p.images[0]).startsWith('data:image/svg+xml') ? p.images[0] : '',
          status: (p.status || 'ACTIVE') as PosterListing['status'],
          views: p.viewsCount ?? 0,
          contacts: p.contactsCount ?? 0,
          createdAt: p.createdAt ? new Date(p.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Recently',
          videoUrl: p.videoUrl,
          videoPlatform: p.videoPlatform,
        }));
        setMyListings(formatted);
      } catch {
        setMyListings([]);
      } finally {
        setIsLoadingMyListings(false);
      }
    }
    loadUserPosts();
  }, [user]);

  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyInput, setReplyInput] = useState<string>('');

  const handleDashboardReply = (inquiryId: string) => {
    if (!replyInput.trim()) return;
    setInquiries((prev) =>
      prev.map((q) => {
        if (q.id === inquiryId) {
          return {
            ...q,
            reply: replyInput.trim(),
            replyTime: 'Just now',
          };
        }
        return q;
      })
    );
    setActiveReplyId(null);
    setReplyInput('');
  };

  // Video Tour Modal State for adding/updating TikTok/FB/YouTube link anytime
  const [videoModalListing, setVideoModalListing] = useState<PosterListing | null>(null);
  const [videoInputUrl, setVideoInputUrl] = useState<string>('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleOpenVideoModal = (listing: PosterListing) => {
    setVideoModalListing(listing);
    setVideoInputUrl(listing.videoUrl || '');
  };

  const handleSaveVideoUrl = () => {
    if (!videoModalListing) return;
    const clean = videoInputUrl.trim();
    const plat = clean ? getVideoPlatformInfo(clean).platform : undefined;

    setMyListings((prev) =>
      prev.map((item) =>
        item.id === videoModalListing.id
          ? { ...item, videoUrl: clean || undefined, videoPlatform: plat }
          : item
      )
    );

    if (typeof window !== 'undefined') {
      try {
        const key = `roomandjob_video_${videoModalListing.id}`;
        if (clean) {
          localStorage.setItem(key, clean);
        } else {
          localStorage.removeItem(key);
        }
      } catch (e) {}
    }

    setToastMsg(clean ? 'Video walkthrough link saved successfully!' : 'Video link removed.');
    setVideoModalListing(null);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Upgrade Packages & Admin Review State
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [upgradeRequests, setUpgradeRequests] = useState<UpgradeRequest[]>([]);
  const [adminFilter, setAdminFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('PENDING');
  const [upgradeToast, setUpgradeToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [adminNoteInput, setAdminNoteInput] = useState<{ [reqId: string]: string }>({});

  const { updateUser } = useAuth();
  const currentPlan = (user?.plan as PackageTier) || 'FREE';

  // Load latest requests from API
  React.useEffect(() => {
    async function loadRequests() {
      try {
        const res = await fetch('/api/upgrades');
        const data = await res.json();
        if (data.requests) {
          setUpgradeRequests(data.requests);
        }
      } catch (err) {
        console.error('Failed to load upgrade requests', err);
      }
    }
    loadRequests();
  }, []);

  const handleAcceptUpgrade = async (requestId: string) => {
    const target = upgradeRequests.find((r) => r.id === requestId);
    if (!target) return;

    try {
      const res = await fetch('/api/upgrades', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId,
          action: 'ACCEPT',
          adminNote: adminNoteInput[requestId] || 'Approved by Admin.',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to accept upgrade');

      setUpgradeRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? { ...r, status: 'APPROVED', reviewedAt: 'Just now', reviewedBy: 'Admin' }
            : r
        )
      );

      // If accepted request matches current user or demo
      if (user && (user.id === target.userId || user.phone === target.userPhone || target.id === 'req_101')) {
        const grantsVerified = target.requestedPackage === 'BUSINESS' || target.requestedPackage === 'VERIFIED_YEARLY';
        updateUser({
          ...(target.requestedPackage !== 'VERIFIED_YEARLY' ? { plan: target.requestedPackage } : {}),
          isBadgeVerified: grantsVerified || user.isBadgeVerified,
        });
      }

      const isVerifiedAwarded = target.requestedPackage === 'BUSINESS' || target.requestedPackage === 'VERIFIED_YEARLY';

      setUpgradeToast({
        type: 'success',
        text: target.requestedPackage === 'VERIFIED_YEARLY'
          ? `Verification accepted for ${target.userName}! Awarded Official Annual Verified Badge (Rs. 999/yr)!`
          : `Upgrade accepted for ${target.userName}! Package upgraded to ${target.requestedPackage}${
              isVerifiedAwarded
                ? ' with Official Verified Badge (✓) active!'
                : '.'
            }`,
      });
      setTimeout(() => setUpgradeToast(null), 4000);
    } catch (err: any) {
      setUpgradeToast({ type: 'error', text: err.message });
      setTimeout(() => setUpgradeToast(null), 4000);
    }
  };

  const handleRejectUpgrade = async (requestId: string) => {
    const target = upgradeRequests.find((r) => r.id === requestId);
    if (!target) return;

    try {
      const res = await fetch('/api/upgrades', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId,
          action: 'REJECT',
          adminNote: adminNoteInput[requestId] || 'Payment reference or documentation could not be verified.',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reject upgrade');

      setUpgradeRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? { ...r, status: 'REJECTED', reviewedAt: 'Just now', reviewedBy: 'Admin' }
            : r
        )
      );

      setUpgradeToast({
        type: 'success',
        text: `Upgrade request rejected for ${target.userName}.`,
      });
      setTimeout(() => setUpgradeToast(null), 4000);
    } catch (err: any) {
      setUpgradeToast({ type: 'error', text: err.message });
      setTimeout(() => setUpgradeToast(null), 4000);
    }
  };

  // Sponsored Ad Partner state (Admin Monetization & Partners Management)
  const [adBanners, setAdBanners] = useState<SponsoredBanner[]>(mockSponsoredBanners);
  const [advertiserInquiries, setAdvertiserInquiries] = useState<PartnerInquiry[]>([]);
  const [adminPartnerTab, setAdminPartnerTab] = useState<'PARTNERS' | 'INQUIRIES'>('PARTNERS');
  const [isAddPartnerOpen, setIsAddPartnerOpen] = useState(false);
  const [adCountryFilter, setAdCountryFilter] = useState<'All' | 'Nepal' | 'South Korea' | 'Japan'>('All');
  const [adToast, setAdToast] = useState<string | null>(null);

  // New Partner Form State
  const [newPartnerName, setNewPartnerName] = useState('');
  const [newPartnerCategory, setNewPartnerCategory] = useState<'moving' | 'furniture' | 'internet' | 'scooter' | 'training' | 'other'>('moving');
  const [newPartnerCountry, setNewPartnerCountry] = useState<'Nepal' | 'South Korea' | 'Japan' | 'Global'>('Nepal');
  const [newPartnerCity, setNewPartnerCity] = useState('');
  const [newPartnerBadge, setNewPartnerBadge] = useState('');
  const [newPartnerTitle, setNewPartnerTitle] = useState('');
  const [newPartnerSubtitle, setNewPartnerSubtitle] = useState('');
  const [newPartnerDiscount, setNewPartnerDiscount] = useState('');
  const [newPartnerWhatsApp, setNewPartnerWhatsApp] = useState('');
  const [newPartnerPhone, setNewPartnerPhone] = useState('');
  const [newPartnerPrefilled, setNewPartnerPrefilled] = useState('');
  const [newPartnerCta, setNewPartnerCta] = useState('Inquire on WhatsApp');
  const [newPartnerGradient, setNewPartnerGradient] = useState<'navy' | 'emerald' | 'purple' | 'amber'>('navy');

  // Load & synchronize stored partners & inquiries
  useEffect(() => {
    setAdBanners(getStoredPartners());
    setAdvertiserInquiries(getStoredInquiries());

    const handleSync = () => {
      setAdBanners(getStoredPartners());
      setAdvertiserInquiries(getStoredInquiries());
    };
    window.addEventListener('roomandjob_partners_updated', handleSync);
    window.addEventListener('roomandjob_inquiries_updated', handleSync);
    return () => {
      window.removeEventListener('roomandjob_partners_updated', handleSync);
      window.removeEventListener('roomandjob_inquiries_updated', handleSync);
    };
  }, []);

  const handleToggleAd = (id: string) => {
    const updated = adBanners.map((ad) => {
      if (ad.id === id) {
        const nextState = !ad.isActive;
        setAdToast(`${ad.partnerName} ad is now ${nextState ? 'ACTIVE' : 'PAUSED'}.`);
        setTimeout(() => setAdToast(null), 3000);
        return { ...ad, isActive: nextState };
      }
      return ad;
    });
    setAdBanners(updated);
    saveStoredPartners(updated);
  };

  const handleDeletePartner = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to remove ${name} from advertising partners?`)) {
      const updated = deletePartner(id);
      setAdBanners(updated);
      setAdToast(`Partner "${name}" removed successfully.`);
      setTimeout(() => setAdToast(null), 3000);
    }
  };

  const handleAddPartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartnerName.trim() || !newPartnerTitle.trim() || !newPartnerWhatsApp.trim()) return;

    let gradFrom = '#073B70';
    let gradTo = '#0B56A4';
    let accent = '#FF8500';

    if (newPartnerGradient === 'emerald') {
      gradFrom = '#064E3B';
      gradTo = '#047857';
      accent = '#10B981';
    } else if (newPartnerGradient === 'purple') {
      gradFrom = '#3B0764';
      gradTo = '#6B21A8';
      accent = '#C084FC';
    } else if (newPartnerGradient === 'amber') {
      gradFrom = '#78350F';
      gradTo = '#B45309';
      accent = '#FBBF24';
    }

    const created = addPartner({
      country: newPartnerCountry,
      city: newPartnerCity.trim() || (newPartnerCountry === 'Nepal' ? 'Kathmandu Valley' : 'Nationwide'),
      category: newPartnerCategory,
      partnerName: newPartnerName.trim(),
      badge: newPartnerBadge.trim() || (newPartnerCategory === 'moving' ? '🚚 Room Shifting Partner' : '✨ Verified Advertising Partner'),
      title: newPartnerTitle.trim(),
      subtitle: newPartnerSubtitle.trim() || 'Verified service partner for RoomAndJob users.',
      discountText: newPartnerDiscount.trim() || undefined,
      whatsappNumber: newPartnerWhatsApp.trim(),
      phoneNumber: newPartnerPhone.trim() || newPartnerWhatsApp.trim(),
      prefilledMessage: newPartnerPrefilled.trim() || `Hello! I saw your ad on RoomAndJob.com and want to inquire about your services.`,
      ctaText: newPartnerCta.trim() || 'Inquire on WhatsApp',
      gradientFrom: gradFrom,
      gradientTo: gradTo,
      accentColor: accent,
      isActive: true,
    });

    setAdBanners((prev) => [created, ...prev]);
    setAdToast(`Partner "${created.partnerName}" published successfully! Live on feed & directory.`);
    setTimeout(() => setAdToast(null), 4000);

    // Reset fields
    setNewPartnerName('');
    setNewPartnerTitle('');
    setNewPartnerSubtitle('');
    setNewPartnerCity('');
    setNewPartnerBadge('');
    setNewPartnerDiscount('');
    setNewPartnerWhatsApp('');
    setNewPartnerPhone('');
    setNewPartnerPrefilled('');
    setIsAddPartnerOpen(false);
  };

  const filteredAds = adBanners.filter(
    (ad) => adCountryFilter === 'All' || ad.country === adCountryFilter
  );

  const totalAdLeads = adBanners.reduce((sum, ad) => sum + (ad.clicksCount || 0), 0);
  const activeAdCount = adBanners.filter((ad) => ad.isActive).length;

  // Derived metrics
  const totalPosted = myListings.length;
  const activeCount = myListings.filter((l) => l.status === 'ACTIVE').length;
  const unlistedCount = myListings.filter((l) => l.status === 'PAUSED').length;
  const bookedCount = myListings.filter((l) => l.status === 'TAKEN').length;

  const totalEarnedRs = myListings
    .filter((l) => l.status === 'TAKEN')
    .reduce((sum, l) => sum + l.commissionRs, 0);

  const totalViews = myListings.reduce((sum, l) => sum + l.views, 0);
  const totalContacts = myListings.reduce((sum, l) => sum + l.contacts, 0);

  const [busyListingId, setBusyListingId] = useState<string | null>(null);

  const showActionToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // Persist status change: ACTIVE (Live) | PAUSED (Unlisted from Feed) | TAKEN (Booked/Closed)
  const handleChangeListingStatus = async (id: string, nextStatus: 'ACTIVE' | 'PAUSED' | 'TAKEN') => {
    setBusyListingId(id);
    try {
      const res = await fetch(`/api/posts/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        showActionToast(data.error || 'Could not update post status.');
        return;
      }

      clearFeedCache();
      setMyListings((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
      );

      showActionToast(
        nextStatus === 'PAUSED'
          ? 'Post unlisted and removed from the Live Feed.'
          : nextStatus === 'TAKEN'
          ? 'Listing marked as Taken / Closed.'
          : 'Post is now live on the feed!'
      );
    } catch {
      showActionToast('Network error updating listing status.');
    } finally {
      setBusyListingId(null);
    }
  };

  // Mark listing as Taken / Available (persisted)
  const handleToggleTaken = (id: string) => {
    const target = myListings.find((item) => item.id === id);
    if (!target) return;
    handleChangeListingStatus(id, target.status === 'TAKEN' ? 'ACTIVE' : 'TAKEN');
  };

  // Permanently delete post
  const handleDeleteListing = async (id: string, title: string) => {
    if (!confirm(`Permanently delete "${title}"? This removes it completely from the database.`)) return;
    setBusyListingId(id);
    try {
      const res = await fetch(`/api/posts/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        showActionToast(data.error || 'Failed to delete post.');
        return;
      }
      clearFeedCache();
      setMyListings((prev) => prev.filter((item) => item.id !== id));
      showActionToast('Post permanently deleted.');
    } catch {
      showActionToast('Network error deleting post.');
    } finally {
      setBusyListingId(null);
    }
  };

  const handleShare = (listing: PosterListing) => {
    const url = `${window.location.origin}${getListingDetailUrl(listing)}`;
    if (navigator.share) {
      navigator.share({
        title: listing.title,
        text: `Rent ${listing.title} on RoomAndJob: ${url}`,
        url,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url);
      alert('Listing link copied to clipboard! Share it on WhatsApp or Facebook groups.');
    }
  };

  const userPendingUpgrade = upgradeRequests.find(
    (r) =>
      r.status === 'PENDING' &&
      (user ? r.userId === user.id || r.userPhone === user.phone : false)
  );

  const activePackageConfig = UPGRADE_PACKAGES.find((p) => p.id === currentPlan) || UPGRADE_PACKAGES[0];
  const filteredUpgradeRequests = upgradeRequests.filter(
    (r) => adminFilter === 'ALL' || r.status === adminFilter
  );

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F2F5F9]">
        <Navbar currentCountry={currentCountry} onSelectCountry={setCurrentCountry} activeTab="all" onSelectTab={() => {}} />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 rounded-3xl bg-[#073B70] text-white flex items-center justify-center mb-4 shadow-sm">
            <Coins className="w-8 h-8 text-[#FF8500]" />
          </div>
          <h2 className="text-xl font-black text-[#073B70]">Log In to Access Poster Dashboard</h2>
          <p className="text-xs text-gray-500 mt-1 max-w-sm">
            Track your posted rooms, monitor how many seekers have booked them, manage your commission earnings, and mark taken rooms.
          </p>
          <button
            onClick={() => openAuthModal()}
            className="mt-5 px-6 py-2.5 rounded-xl bg-[#073B70] text-white text-xs font-bold hover:bg-[#052A50] transition"
          >
            Log In with Phone OTP
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F5F9]">
      <Navbar currentCountry={currentCountry} onSelectCountry={setCurrentCountry} activeTab="all" onSelectTab={() => {}} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-8 pb-24 md:pb-8 space-y-6">
        
        {/* Header with Post CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#FF8500]">
                Poster &amp; Agent Hub
              </span>
              <span className="bg-emerald-50 text-[#1E9E5A] border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                Active Poster
              </span>
            </div>
            <h1 className="text-2xl font-black text-[#073B70] mt-0.5">
              My Postings &amp; Service Charge Hub
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {user?.role === 'ADMIN' && (
              <Link
                href="/super-admin"
                className="flex-1 sm:flex-initial justify-center px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition flex items-center gap-1.5 shadow-2xs"
              >
                <Crown className="w-4 h-4" />
                <span>Super Admin</span>
              </Link>
            )}
            <Link
              href="/wallet"
              className="flex-1 sm:flex-initial justify-center px-4 py-2.5 rounded-xl bg-white border border-[#DDE3EA] hover:border-[#073B70] text-[#073B70] font-bold text-xs transition flex items-center gap-1.5 shadow-2xs"
            >
              <Coins className="w-4 h-4 text-[#FF8500]" />
              <span>Earnings</span>
            </Link>

            <Link
              href="/post"
              className="flex-1 sm:flex-initial justify-center px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#FF5500] hover:from-[#e66a00] hover:to-[#e64a00] text-white font-black text-xs shadow-xs transition flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4 text-white" />
              <span>+ Post New</span>
            </Link>
          </div>
        </div>

        {/* TOAST FEEDBACK FOR POST ACTIONS */}
        {toastMsg && (
          <div className="p-3.5 rounded-2xl bg-[#073B70] text-white text-xs font-bold flex items-center justify-between gap-2 shadow-md animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#FF8500] shrink-0" />
              <span>{toastMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setToastMsg(null)}
              className="p-1 hover:bg-white/10 rounded-full cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* TOAST FEEDBACK FOR UPGRADES */}
        {upgradeToast && (
          <div
            className={`p-4 rounded-2xl flex items-center justify-between text-xs font-bold shadow-sm transition animate-in fade-in ${
              upgradeToast.type === 'success'
                ? 'bg-emerald-50 text-[#1E9E5A] border border-emerald-200'
                : 'bg-red-50 text-red-600 border border-red-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {upgradeToast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{upgradeToast.text}</span>
            </div>
            <button
              onClick={() => setUpgradeToast(null)}
              className="p-1 hover:bg-black/5 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* PENDING UPGRADE REQUEST BANNER */}
        {userPendingUpgrade && (
          <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-amber-900 shadow-2xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-800 shrink-0">
                <Clock className="w-5 h-5 animate-pulse text-amber-700" />
              </div>
              <div>
                <span className="font-extrabold text-sm block text-amber-950">
                  Upgrade Request Pending Admin Approval: {userPendingUpgrade.requestedPackage} Package
                </span>
                <span className="text-[11px] text-amber-800">
                  Requested {userPendingUpgrade.createdAt} • NPR {userPendingUpgrade.amount.toLocaleString()} ({userPendingUpgrade.paymentMethod || 'eSewa'} Ref: {userPendingUpgrade.paymentReference || 'Direct'})
                </span>
              </div>
            </div>
            <span className="px-3 py-1 bg-amber-200/80 text-amber-900 font-black rounded-full text-[10px] tracking-wider uppercase border border-amber-400">
              Admin Review in Progress
            </span>
          </div>
        )}

        {/* PLATFORM CHARGE & PLAN STATUS (3-TIER UPGRADE PACKAGES) */}
        <div className={`rounded-2xl sm:rounded-3xl p-4 sm:p-6 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
          currentPlan === 'BUSINESS'
            ? 'bg-gradient-to-r from-[#073B70] via-[#0B56A4] to-[#FF8500]'
            : currentPlan === 'PRO'
            ? 'bg-gradient-to-r from-[#073B70] via-[#094787] to-[#0B56A4]'
            : 'bg-gradient-to-r from-[#1B2937] via-[#263445] to-[#34465A]'
        }`}>
          <div className="space-y-1.5 max-w-xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                currentPlan === 'BUSINESS'
                  ? 'bg-gradient-to-r from-[#FF7A00] to-[#FF5500] text-white'
                  : currentPlan === 'PRO'
                  ? 'bg-blue-400 text-[#073B70]'
                  : 'bg-white/20 text-white'
              }`}>
                {currentPlan === 'BUSINESS'
                  ? '👑 VIP AGENCY / PREMIUM ACTIVE'
                  : currentPlan === 'PRO'
                  ? '⭐ PRO LANDLORD PLAN ACTIVE'
                  : 'FREE PLAN (STANDARD)'}
              </span>

              {user?.isBadgeVerified && (
                <span className="inline-flex items-center gap-1 text-[10px] font-black bg-white text-[#073B70] px-2 py-0.5 rounded-full shadow-2xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1E9E5A]" />
                  <span>Official Verified Badge Active</span>
                </span>
              )}

              <span className="text-xs text-gray-300">
                {currentPlan === 'BUSINESS'
                  ? 'NPR 200/mo • NPR 2,000/yr'
                  : currentPlan === 'PRO'
                  ? 'NPR 100/mo • NPR 1,000/yr'
                  : 'NPR 0 (Free • 3 posts/month)'}
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-black text-white">
              {currentPlan === 'BUSINESS'
                ? 'Premium Status: Official Verified Badge & 100 Active Slots!'
                : currentPlan === 'PRO'
                ? 'Pro Status: 15 Active Slots & 2× Boosted Feed Ranking!'
                : 'Free Tier: Up to 3 Posts per Month.'}
            </h3>

            <p className="text-xs text-gray-200 leading-relaxed">
              {currentPlan === 'BUSINESS'
                ? 'Your listings display the official Verified Shield badge (✓), receive top-of-feed #1 ranking, and enjoy 30% service charge cap flexibility.'
                : currentPlan === 'PRO'
                ? (user?.isBadgeVerified 
                    ? 'Pro Status active (15 slots) with Official Verified Badge (✓) active!' 
                    : 'Pro Plan (Rs. 100/mo or Rs. 1,000/yr) gives 2× search visibility & 15 active slots. Upgrade to Premium (Rs. 200/mo or Rs. 2,000/yr) for the Verified Shield!')
                : (user?.isBadgeVerified 
                    ? 'Free Tier (3 posts/month) active with Official Verified Badge (✓)!'
                    : 'Free Tier includes 3 posts per month. Upgrade to Pro (Rs. 100/mo or Rs. 1,000/yr) or Premium (Rs. 200/mo or Rs. 2,000/yr) to post more & get Verified.')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsUpgradeModalOpen(true)}
            className="flex-1 md:flex-initial px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#FF5500] hover:from-[#e66a00] hover:to-[#e64a00] text-white font-black text-xs shadow-md transition transform active:scale-95 text-center cursor-pointer whitespace-nowrap"
          >
            {currentPlan === 'BUSINESS'
              ? 'Manage Packages'
              : currentPlan === 'PRO'
              ? '👑 Upgrade to Premium (Get Verified Badge)'
              : '⚡ View Upgrade Packages (3 Plans)'}
          </button>
        </div>

        {/* 4 CORE METRIC CARDS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          
          {/* 1. Total Rooms Posted */}
          <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400">Rooms &amp; Jobs Posted</span>
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-blue-50 text-[#073B70] flex items-center justify-center">
                <Home className="w-4 h-4" />
              </span>
            </div>
            <div className="text-lg sm:text-2xl font-black text-[#073B70]">
              {totalPosted} Posts
            </div>
            <span className="text-[10px] sm:text-[11px] text-gray-500 block font-medium">
              <strong className="text-[#1E9E5A]">{activeCount} Live</strong>
              {unlistedCount > 0 ? ` • ${unlistedCount} Unlisted` : ''} • {bookedCount} Taken
            </span>
          </div>

          {/* 2. Rooms Booked by Others */}
          <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 shadow-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400">Booked by Others</span>
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-50 text-[#1E9E5A] flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </span>
            </div>
            <div className="text-lg sm:text-2xl font-black text-[#1E9E5A]">
              {bookedCount} Booked
            </div>
            <span className="text-[10px] sm:text-[11px] text-gray-500 block font-medium">
              Closed tenant deals
            </span>
          </div>

          {/* 3. Total Service Charge Earned */}
          <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 shadow-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400">Service Charge Earned</span>
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-50 text-[#FF8500] flex items-center justify-center">
                <Coins className="w-4 h-4" />
              </span>
            </div>
            <div className="text-lg sm:text-2xl font-black text-[#FF8500] truncate">
              NPR {totalEarnedRs.toLocaleString()}
            </div>
            <span className="text-[10px] sm:text-[11px] text-gray-500 block font-medium">
              From confirmed bookings
            </span>
          </div>

          {/* 4. Total Inquiries & Views */}
          <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 shadow-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400">Inquiries &amp; Views</span>
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center">
                <Eye className="w-4 h-4" />
              </span>
            </div>
            <div className="text-lg sm:text-2xl font-black text-[#073B70]">
              {totalViews} Views
            </div>
            <span className="text-[10px] sm:text-[11px] text-gray-500 block font-medium">
              <strong className="text-[#073B70]">{totalContacts} Seekers</strong> unlocked
            </span>
          </div>

        </div>

        {/* Plan Slot Usage & Upgrade Callout */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#073B70]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#073B70] text-white flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-4 h-4 text-[#FF8500]" />
            </div>
            <div>
              <span className="font-extrabold text-sm block">
                {activePackageConfig.name}: {activeCount} of {activePackageConfig.activeListingsLimit}{' '}
                {currentPlan === 'FREE' ? 'monthly posts active' : 'active post slots used'}
              </span>
              <span className="text-gray-600 text-[11px]">
                {currentPlan === 'FREE' 
                  ? 'Free tier allows 3 posts per month. Upgrade to Pro (Rs. 100/mo • Rs. 1,000/yr) or Premium (Rs. 200/mo • Rs. 2,000/yr) for more!'
                  : 'Your package allows expanded active listings with boosted search ranking.'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsUpgradeModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-[#073B70] text-white font-bold hover:bg-[#052A50] transition whitespace-nowrap self-end sm:self-auto cursor-pointer"
          >
            {currentPlan === 'BUSINESS' ? 'Manage Packages' : '⚡ Upgrade Post Limits'}
          </button>
        </div>

        {/* 1. MY LISTINGS MANAGEMENT TABLE / CARDS */}
        <div id="my-listings" className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs space-y-4 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <h2 className="text-base sm:text-lg font-black text-[#263445]">
              My Posts ({myListings.length})
            </h2>
            <span className="text-xs text-gray-400">
              Unlist wrong or paused posts from the Live Feed, mark taken, or delete permanently
            </span>
          </div>

          <div className="space-y-3">
            {isLoadingMyListings ? (
              <div className="py-10 text-center text-xs text-gray-400">
                Loading your postings...
              </div>
            ) : myListings.length === 0 ? (
              <div className="py-10 text-center space-y-2.5 bg-[#F8FAFC] rounded-2xl border border-dashed border-[#DDE3EA]">
                <Home className="w-8 h-8 text-gray-300 mx-auto" />
                <p className="text-xs font-bold text-[#263445]">
                  You haven&apos;t posted any rooms, jobs, or thoughts yet.
                </p>
                <p className="text-[11px] text-gray-400">
                  Your fresh account starts at 0. Create your first post to reach seekers directly.
                </p>
                <Link
                  href="/post"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#073B70] hover:bg-[#052A50] text-white text-xs font-bold transition"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>+ Post Now</span>
                </Link>
              </div>
            ) : (
              myListings.map((listing) => {
                const isBusy = busyListingId === listing.id;
                const isUnlisted = listing.status === 'PAUSED';
                const isTaken = listing.status === 'TAKEN';
                return (
              <div
                key={listing.id}
                className={`p-4 rounded-2xl border transition flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 ${
                  isUnlisted
                    ? 'bg-amber-50/40 border-amber-200'
                    : isTaken
                    ? 'bg-gray-50/80 border-gray-200 opacity-85'
                    : 'bg-white border-[#DDE3EA] hover:border-[#073B70]/30 shadow-2xs'
                }`}
              >
                {/* Thumbnail & Title */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden relative flex-shrink-0 bg-gray-100 border border-gray-200 flex items-center justify-center">
                    {listing.image ? (
                      <img
                        src={listing.image}
                        alt={listing.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      listing.type === 'job' ? (
                        <Briefcase className="w-6 h-6 text-gray-400" />
                      ) : listing.type === 'thought' ? (
                        <MessageSquare className="w-6 h-6 text-[#073B70]" />
                      ) : (
                        <Home className="w-6 h-6 text-gray-400" />
                      )
                    )}
                    {(isTaken || isUnlisted) && (
                      <div className="absolute inset-0 bg-black/55 flex items-center justify-center">
                        <span className={`text-[10px] font-black uppercase text-white px-1.5 py-0.5 rounded ${
                          isUnlisted ? 'bg-amber-600' : 'bg-red-600'
                        }`}>
                          {isUnlisted ? 'Unlisted' : 'Taken'}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                        listing.status === 'ACTIVE'
                          ? 'bg-emerald-50 text-[#1E9E5A] border border-emerald-200'
                          : isUnlisted
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-gray-200 text-gray-700'
                      }`}>
                        {listing.status === 'ACTIVE' ? 'Live on Feed' : isUnlisted ? 'Unlisted (Hidden)' : listing.status}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        {listing.category}
                      </span>
                      <span>•</span>
                      <span className="text-[10px] text-gray-400">
                        {listing.area}, {listing.city}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-[#263445] truncate mt-0.5">
                      {listing.title}
                    </h3>

                    <div className="flex items-center gap-3 text-xs mt-1 flex-wrap">
                      {listing.type !== 'thought' ? (
                        <>
                          <span className="font-extrabold text-[#073B70]">
                            {listing.price > 0 ? `NPR ${listing.price.toLocaleString()}/mo` : 'Unpaid / Free'}
                          </span>
                          <span className="text-[#FF8500] font-bold text-[11px] bg-[#FFF8F0] px-2 py-0.5 rounded-md border border-[#FF8500]/20">
                            Fee: {listing.commissionPercent}% (NPR {listing.commissionRs})
                          </span>
                        </>
                      ) : (
                        <span className="text-[11px] text-gray-500 font-medium">Community Thought</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Metrics & Actions */}
                <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5 pt-3 lg:pt-0 border-t lg:border-t-0 border-gray-100">
                  <div className="flex items-center gap-3 text-xs text-gray-500 mr-1">
                    <span className="flex items-center gap-1" title="Page views">
                      <Eye className="w-3.5 h-3.5 text-gray-400" />
                      {listing.views}
                    </span>
                    <span className="flex items-center gap-1" title="Contact clicks">
                      <PhoneCall className="w-3.5 h-3.5 text-gray-400" />
                      {listing.contacts}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {/* Unlist from Live Feed / Re-list Live */}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleChangeListingStatus(listing.id, isUnlisted ? 'ACTIVE' : 'PAUSED')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                        isUnlisted
                          ? 'bg-emerald-50 text-[#1E9E5A] border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
                      }`}
                      title={isUnlisted ? 'Show this post back in the Live Feed' : 'Hide this post from the Live Feed without deleting'}
                    >
                      {isUnlisted ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{isUnlisted ? 'Re-list Live' : 'Unlist'}</span>
                    </button>

                    {/* Mark Taken Toggle (Rooms & Jobs) */}
                    {listing.type !== 'thought' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleTaken(listing.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                          isTaken
                            ? 'bg-blue-50 text-[#073B70] border border-blue-200 hover:bg-blue-100'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isTaken ? 'Mark Available' : 'Mark Taken'}</span>
                      </button>
                    )}

                    {/* Add / Edit Video Walkthrough Button */}
                    {listing.type !== 'thought' && (
                      <button
                        type="button"
                        onClick={() => handleOpenVideoModal(listing)}
                        className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                          listing.videoUrl
                            ? 'bg-blue-50 border-[#073B70] text-[#073B70]'
                            : 'bg-white border-[#DDE3EA] hover:border-[#073B70] text-gray-700'
                        }`}
                        title={listing.videoUrl ? 'Edit attached video link' : 'Attach video walkthrough link (TikTok/FB/YouTube)'}
                      >
                        <Video className="w-3.5 h-3.5 text-[#FF8500]" />
                        <span className="hidden sm:inline">{listing.videoUrl ? 'Edit Video' : '+ Video'}</span>
                      </button>
                    )}

                    {/* Share Button */}
                    <button
                      type="button"
                      onClick={() => handleShare(listing)}
                      className="p-1.5 rounded-xl border border-[#DDE3EA] hover:border-[#073B70] text-[#263445] hover:text-[#073B70] bg-white transition cursor-pointer"
                      title="Share link"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>

                    {/* Live Link */}
                    <Link
                      href={getListingDetailUrl(listing)}
                      className="p-1.5 rounded-xl border border-[#DDE3EA] hover:border-[#073B70] text-[#263445] hover:text-[#073B70] bg-white transition"
                      title="View listing"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>

                    {/* Permanent Delete Button */}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDeleteListing(listing.id, listing.title)}
                      className="px-2.5 py-1.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      title="Permanently delete wrong post"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Delete</span>
                    </button>
                  </div>
                </div>

              </div>
                );
              })
            )}
          </div>
        </div>

        {/* 2. SAVED (BOOKMARKED) LISTINGS SECTION */}
        <div id="saved" className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs space-y-4 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F2F5F9] pb-3">
            <div>
              <div className="flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-[#FF8500]" />
                <h2 className="text-base sm:text-lg font-black text-[#263445]">
                  Saved Rooms &amp; Jobs ({savedListings.length})
                </h2>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Listings you bookmarked from cards for quick comparison and future reference.
              </p>
            </div>
            <Link
              href="/"
              className="text-xs font-bold text-[#073B70] hover:text-[#FF8500] transition flex items-center gap-1"
            >
              <span>Explore Listings &rarr;</span>
            </Link>
          </div>

          {savedListings.length === 0 ? (
            <div className="py-8 text-center text-xs text-gray-400">
              No saved listings yet. Tap the bookmark icon on any card in the Live Feed to save it here.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedListings.map((item) => (
                <div key={item.id} className="p-4 rounded-2xl border border-[#DDE3EA] bg-[#F8FAFC] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-[#263445] truncate block">{item.title}</span>
                      <span className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-[#FF8500]" /> {item.area}, {item.city} • NPR {item.price.toLocaleString()}/mo
                      </span>
                    </div>
                  </div>
                  <Link
                    href={`/listing/${item.id}`}
                    className="px-3 py-1.5 text-xs font-bold text-white bg-[#073B70] hover:bg-[#062f59] rounded-xl shrink-0"
                  >
                    View
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 3. PAYMENTS & HOLDS (48–72h WINDOW) SECTION */}
        <div id="holds" className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs space-y-4 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F2F5F9] pb-3">
            <div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600" />
                <h2 className="text-base sm:text-lg font-black text-[#263445]">
                  Payments &amp; Holds (48–72h Confirmation Window)
                </h2>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Deals awaiting physical room inspection or job commencement before status is locked.
              </p>
            </div>
            <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 px-3 py-1 rounded-xl self-start sm:self-auto">
              <span className="text-xs font-bold text-blue-800">{pendingHolds.length} Deals in Inspection</span>
            </div>
          </div>

          {/* Mediator Transparency Banner */}
          <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-2xl flex items-start gap-2.5 text-xs text-[#073B70]">
            <Lock className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <strong>Pure Mediator Clarification:</strong> RoomAndJob does not hold seeker money or deposits in custody. All service fees and rent are paid directly between Seeker and Poster. The <strong>48–72h Hold Window</strong> is the mutual verification safety period where seekers can report discrepancies before the deal is officially registered as completed.
            </div>
          </div>

          {pendingHolds.length === 0 ? (
            <div className="py-6 text-center text-xs text-gray-400">
              No pending holds or inspections right now.
            </div>
          ) : (
            pendingHolds.map((hold) => (
              <div key={hold.id} className="p-4 rounded-2xl border border-blue-200 bg-[#F8FAFC] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="font-extrabold text-[#073B70] block">{hold.listingTitle}</span>
                    <span className="text-gray-500 text-[11px]">
                      Seeker: <strong>{hold.seekerName}</strong> • Phone: {hold.seekerPhone}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* 4. SEEKER QUESTIONS & COMMENTS SECTION */}
        <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F2F5F9] pb-3">
            <div>
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-[#073B70]" />
                <h2 className="text-base sm:text-lg font-black text-[#263445]">
                  Seeker Questions &amp; Comments
                </h2>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Questions asked by seekers on your listings. Only you (the owner/agency) can reply.
              </p>
            </div>

            <span className="text-xs font-bold text-[#073B70] bg-blue-50 px-3 py-1 rounded-xl self-start sm:self-auto">
              Total Inquiries: {inquiries.length}
            </span>
          </div>

          {/* Inquiries List */}
          <div className="space-y-3">
            {inquiries.length === 0 ? (
              <div className="py-8 text-center text-xs text-gray-400">
                No questions or comments on your listings yet.
              </div>
            ) : (
              inquiries.map((inq) => (
              <div 
                key={inq.id}
                className={`p-4 rounded-2xl border transition space-y-3 ${
                  !inq.reply 
                    ? 'bg-amber-50/50 border-amber-300 ring-1 ring-amber-200' 
                    : 'bg-[#F8FAFC] border-[#DDE3EA]'
                }`}
              >
                {/* Top: Target Listing & Seeker Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-[#073B70] bg-white border border-[#DDE3EA] px-2.5 py-0.5 rounded-lg truncate max-w-xs">
                      Listing: {inq.listingTitle}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      !inq.reply 
                        ? 'bg-amber-100 text-amber-900 border border-amber-300 font-black' 
                        : 'bg-emerald-100 text-[#1E9E5A] border border-emerald-300'
                    }`}>
                      {!inq.reply ? '⚠️ Awaiting Your Reply' : '✓ Answered by Owner'}
                    </span>
                    <span className="text-gray-400 text-[11px]">{inq.time}</span>
                  </div>
                </div>

                {/* Seeker's Question Bubble */}
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#073B70]/10 text-[#073B70] font-black text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    {inq.seekerName.charAt(0)}
                  </div>
                  <div className="flex-1 bg-white border border-[#DDE3EA] rounded-2xl p-3 text-xs shadow-2xs">
                    <span className="font-bold text-[#263445] block mb-0.5">
                      {inq.seekerName} asked:
                    </span>
                    <p className="text-gray-800 leading-relaxed font-medium">
                      &quot;{inq.question}&quot;
                    </p>
                  </div>
                </div>

                {/* Owner's Answer or Reply Action */}
                {inq.reply ? (
                  <div className="flex items-start gap-2 pl-8 sm:pl-10">
                    <CornerDownRight className="w-3.5 h-3.5 text-[#073B70] mt-2 flex-shrink-0" />
                    <div className="flex-1 bg-blue-50/80 border border-blue-200 rounded-2xl p-3 text-xs">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="font-bold text-[#073B70]">Your Official Reply:</span>
                        <span className="text-gray-400 text-[10px]">{inq.replyTime}</span>
                      </div>
                      <p className="text-gray-800 leading-relaxed font-medium">{inq.reply}</p>
                    </div>
                  </div>
                ) : (
                  <div className="pl-8 sm:pl-10">
                    {activeReplyId === inq.id ? (
                      <div className="space-y-2 bg-white p-3 rounded-2xl border border-blue-200 shadow-xs">
                        <textarea
                          rows={2}
                          value={replyInput}
                          onChange={(e) => setReplyInput(e.target.value)}
                          placeholder="Type your official answer to the seeker..."
                          className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-[#073B70]"
                        />
                        <div className="flex items-center gap-2 justify-end">
                          <button
                            type="button"
                            onClick={() => handleDashboardReply(inq.id)}
                            className="px-4 py-2 rounded-xl bg-[#073B70] text-white font-bold text-xs hover:bg-[#052A50] transition shadow-xs cursor-pointer flex items-center gap-1"
                          >
                            <Send className="w-3 h-3" />
                            <span>Publish Answer</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveReplyId(null)}
                            className="px-3 py-2 rounded-xl border border-gray-300 text-gray-600 text-xs cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveReplyId(inq.id);
                          setReplyInput('');
                        }}
                        className="px-4 py-2 rounded-xl bg-[#073B70] hover:bg-[#052A50] text-white font-bold text-xs transition flex items-center gap-1.5 shadow-2xs cursor-pointer"
                      >
                        <CornerDownRight className="w-3.5 h-3.5" />
                        <span>Reply to this Question as Owner</span>
                      </button>
                    )}
                  </div>
                )}

              </div>
            ))
            )}
          </div>
        </div>

        {/* 5. ADMIN MONETIZATION & UPGRADE APPROVALS (Admins Only) */}
        {(user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') && (
          <>
        <div id="admin-partners" className="bg-white border border-[#DDE3EA] rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-xs space-y-5 scroll-mt-20">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-gray-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-[#FF8500]/15 text-[#FF8500] flex items-center justify-center">
                  <Megaphone className="w-4 h-4" />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-[#FF8500]">
                  Admin Revenue Hub
                </span>
                <span className="bg-[#073B70]/10 text-[#073B70] text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                  {activeAdCount} Active Sponsors
                </span>
              </div>
              <h2 className="text-xl font-black text-[#073B70] mt-1">
                Advertising Partners &amp; Sponsored Banners
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Manage businesses advertising on RoomAndJob. Added partners appear on the public <Link href="/partners" className="text-[#FF8500] font-bold underline">Partner Directory</Link> and the Homepage Hero Carousel.
              </p>
            </div>

            {/* Header Right Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/partners"
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-50 text-[#073B70] border border-blue-200 text-xs font-bold hover:bg-blue-100 transition shadow-2xs"
              >
                <span>View Public Directory</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#073B70]" />
              </Link>

              <button
                type="button"
                onClick={() => setIsAddPartnerOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#FF5500] hover:from-[#e66a00] hover:to-[#e64a00] text-white text-xs font-black shadow-xs transition cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-white" />
                <span>Add New Partner</span>
              </button>
            </div>
          </div>

          {/* Sub-Navigation Tabs: Partners vs Inquiries */}
          <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
            <button
              type="button"
              onClick={() => setAdminPartnerTab('PARTNERS')}
              className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition cursor-pointer ${
                adminPartnerTab === 'PARTNERS'
                  ? 'bg-[#073B70] text-white shadow-xs'
                  : 'bg-[#F2F5F9] text-gray-600 hover:text-[#073B70]'
              }`}
            >
              Active Partners ({adBanners.length})
            </button>
            <button
              type="button"
              onClick={() => setAdminPartnerTab('INQUIRIES')}
              className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition flex items-center gap-1.5 cursor-pointer ${
                adminPartnerTab === 'INQUIRIES'
                  ? 'bg-[#073B70] text-white shadow-xs'
                  : 'bg-[#F2F5F9] text-gray-600 hover:text-[#073B70]'
              }`}
            >
              <span>Advertising Inquiries</span>
              {advertiserInquiries.length > 0 && (
                <span className="bg-[#FF8500] text-white text-[10px] px-1.5 py-0.2 rounded-full font-black">
                  {advertiserInquiries.length}
                </span>
              )}
            </button>
          </div>

          {/* Toast feedback */}
          {adToast && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#1E9E5A] flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4" />
              <span>{adToast}</span>
            </div>
          )}

          {adminPartnerTab === 'PARTNERS' ? (
            <>
              {/* Country Filter Tabs for Ads */}
              <div className="flex items-center justify-between gap-2 flex-wrap text-xs pt-1">
                <div className="flex items-center gap-1.5">
                  {(['All', 'Nepal', 'South Korea', 'Japan'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setAdCountryFilter(c)}
                      className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer ${
                        adCountryFilter === c
                          ? 'bg-[#073B70] text-white shadow-2xs'
                          : 'bg-[#F2F5F9] text-gray-600 hover:text-[#073B70]'
                      }`}
                    >
                      {c === 'All' ? 'All Countries' : c}
                    </button>
                  ))}
                </div>

                <div className="text-xs text-gray-500 font-semibold">
                  Total Leads Delivered: <strong className="text-[#1E9E5A]">{totalAdLeads} WhatsApp inquiries</strong>
                </div>
              </div>

              {/* Ads Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredAds.map((ad) => (
                  <div
                    key={ad.id}
                    className={`p-4 rounded-2xl border transition flex flex-col justify-between space-y-3 ${
                      ad.isActive
                        ? 'bg-white border-[#DDE3EA] shadow-2xs'
                        : 'bg-gray-50 border-gray-200 opacity-60'
                    }`}
                  >
                    <div>
                      {/* Top Bar: Category & Actions */}
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-blue-50 text-[#073B70]">
                          {ad.category === 'moving' && <Truck className="w-3 h-3 text-[#FF8500]" />}
                          {ad.category === 'furniture' && <Sofa className="w-3 h-3 text-[#1E9E5A]" />}
                          {ad.category === 'scooter' && <Bike className="w-3 h-3 text-purple-600" />}
                          {ad.category === 'internet' && <Wifi className="w-3 h-3 text-blue-600" />}
                          {ad.category === 'training' && <GraduationCap className="w-3 h-3 text-indigo-600" />}
                          <span>{ad.category.replace('_', ' ')} • {ad.country}</span>
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleAd(ad.id)}
                            className="flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-gray-800 cursor-pointer"
                            title={ad.isActive ? 'Click to Pause Ad' : 'Click to Activate Ad'}
                          >
                            {ad.isActive ? (
                              <>
                                <ToggleRight className="w-4 h-4 text-[#1E9E5A]" />
                                <span>Active</span>
                              </>
                            ) : (
                              <>
                                <ToggleLeft className="w-4 h-4 text-gray-400" />
                                <span>Paused</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeletePartner(ad.id, ad.partnerName)}
                            className="p-1 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition"
                            title="Delete Partner"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Partner Name & Title */}
                      <h3 className="text-sm font-bold text-[#073B70] leading-snug">
                        {ad.title}
                      </h3>
                      <span className="text-xs text-gray-600 block mt-0.5 font-medium">
                        Partner: <strong className="text-gray-900">{ad.partnerName}</strong> ({ad.city || ad.country})
                      </span>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                        {ad.subtitle}
                      </p>

                      {/* Special Offer */}
                      {ad.discountText && (
                        <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#1E9E5A] bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100">
                          <Tag className="w-3 h-3" />
                          <span>{ad.discountText}</span>
                        </div>
                      )}
                    </div>

                    {/* Bottom Bar: Leads & Direct Links */}
                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center gap-1 font-bold text-[#073B70]">
                        <MessageCircle className="w-3.5 h-3.5 text-[#1E9E5A]" />
                        <span>{ad.clicksCount || 0} Inquiries</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-gray-400 font-mono">
                          {ad.whatsappNumber}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            /* Business Inquiries Tab */
            <div className="space-y-3">
              {advertiserInquiries.length === 0 ? (
                <div className="p-8 text-center text-xs text-gray-500 bg-gray-50 rounded-2xl">
                  No pending advertising inquiries from businesses yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {advertiserInquiries.map((inq) => (
                    <div key={inq.id} className="p-4 rounded-2xl border border-gray-200 bg-white shadow-2xs space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black text-sm text-[#073B70]">{inq.businessName}</span>
                        <span className="text-[10px] bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-md font-bold uppercase">
                          {inq.category} • {inq.country}
                        </span>
                      </div>

                      <p className="text-xs text-gray-600 leading-relaxed">
                        {inq.offerDescription}
                      </p>

                      {inq.discountOffer && (
                        <div className="text-[11px] font-semibold text-[#1E9E5A] bg-emerald-50 px-2 py-1 rounded-lg">
                          Offer for users: {inq.discountOffer}
                        </div>
                      )}

                      <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                        <span className="text-gray-400 text-[11px]">
                          Contact: <strong>{inq.contactPerson}</strong> ({inq.phone})
                        </span>

                        <div className="flex items-center gap-2">
                          <a
                            href={`https://wa.me/${inq.whatsapp.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(inq.contactPerson)}!%20Regarding%20your%20advertising%20inquiry%20on%20RoomAndJob...`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center gap-1 hover:bg-emerald-700 transition"
                          >
                            <MessageCircle className="w-3 h-3" />
                            <span>Chat</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => {
                              setNewPartnerName(inq.businessName);
                              setNewPartnerCategory(inq.category as any);
                              setNewPartnerCountry(inq.country as any);
                              setNewPartnerCity(inq.city);
                              setNewPartnerTitle(`Exclusive Offer from ${inq.businessName}`);
                              setNewPartnerSubtitle(inq.offerDescription);
                              setNewPartnerDiscount(inq.discountOffer || '');
                              setNewPartnerWhatsApp(inq.whatsapp);
                              setNewPartnerPhone(inq.phone);
                              setIsAddPartnerOpen(true);
                            }}
                            className="px-3 py-1 rounded-xl bg-[#073B70] text-white font-bold text-xs hover:bg-[#052A50] transition"
                          >
                            + Convert to Ad
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Admin Monetization Note */}
          <div className="p-3.5 bg-blue-50/60 border border-blue-100 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#073B70]">
            <div>
              <strong>💡 Monetization Tip for Site Owner:</strong> Featured partners pay fixed monthly advertising fees (Rs. 8,000–15,000/mo) or per-inquiry performance commissions to appear here and on the homepage carousel.
            </div>
            <Link 
              href="/partners"
              target="_blank"
              className="text-xs font-bold text-[#FF8500] hover:underline whitespace-nowrap self-end sm:self-auto flex items-center gap-1"
            >
              <span>Explore Public Partners Directory</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* 6. ADMIN MANAGEMENT: PACKAGE UPGRADE REQUESTS & APPROVAL QUEUE */}
        <div id="admin-upgrades" className="bg-[#FFFFFF] border-2 border-[#073B70]/20 rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-xs space-y-5 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F2F5F9] pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#073B70] text-white text-xs font-black uppercase tracking-wider mb-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FF8500]" />
                <span>Admin Trust &amp; Safety Queue</span>
              </div>
              <h2 className="text-lg sm:text-2xl font-black text-[#073B70]">
                Package Upgrade Requests &amp; Approvals
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Review submitted requests from posters. Accepting an upgrade to VIP Agency/Premium automatically awards the official Verified Badge.
              </p>
            </div>

            {/* Quick Filter Tabs */}
            <div className="flex items-center gap-1.5 bg-[#F2F5F9] p-1 rounded-2xl text-xs font-bold">
              {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map((tab) => {
                const count = tab === 'ALL'
                  ? upgradeRequests.length
                  : upgradeRequests.filter((r) => r.status === tab).length;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setAdminFilter(tab)}
                    className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                      adminFilter === tab
                        ? 'bg-[#073B70] text-white shadow-2xs'
                        : 'text-gray-600 hover:text-[#073B70]'
                    }`}
                  >
                    <span>{tab}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      adminFilter === tab ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Upgrade Requests Grid / List */}
          <div className="space-y-3.5">
            {filteredUpgradeRequests.length === 0 ? (
              <div className="text-center py-10 text-gray-400 text-xs">
                No upgrade requests found in {adminFilter} category.
              </div>
            ) : (
              filteredUpgradeRequests.map((req) => (
                <div
                  key={req.id}
                  className={`p-4 sm:p-5 rounded-2xl border transition space-y-3 ${
                    req.status === 'PENDING'
                      ? 'bg-[#FFFDF8] border-amber-300 ring-1 ring-amber-200 shadow-2xs'
                      : req.status === 'APPROVED'
                      ? 'bg-emerald-50/30 border-emerald-200'
                      : 'bg-gray-50 border-gray-200 opacity-70'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm ${
                        req.requestedPackage === 'BUSINESS'
                          ? 'bg-amber-100 text-[#073B70] border border-amber-300'
                          : 'bg-blue-100 text-[#073B70] border border-blue-200'
                      }`}>
                        {req.requestedPackage === 'BUSINESS' ? (
                          <Crown className="w-5 h-5 text-[#FF8500]" />
                        ) : (
                          <Zap className="w-5 h-5 text-[#073B70]" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-sm text-[#263445]">
                            {req.userName}
                          </span>
                          <span
                            title={req.userRole === 'agency' ? 'Agency Account' : 'Individual Person'}
                            className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-black ${
                              req.userRole === 'agency'
                                ? 'bg-blue-100 text-[#073B70] border border-blue-200'
                                : 'bg-gray-200 text-gray-700 border border-gray-300'
                            }`}
                          >
                            {req.userRole === 'agency' ? 'A' : 'P'}
                          </span>
                          <span className="text-xs text-gray-400 font-mono">
                            {req.userPhone}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                          <span>Current: <strong>{req.currentPlan}</strong></span>
                          <span>&rarr;</span>
                          <span className="font-extrabold text-[#073B70]">
                            Target: {req.requestedPackage} ({req.requestedPackage === 'BUSINESS' ? 'VIP Agency / Premium' : 'Growth / Pro'})
                          </span>
                          <span>•</span>
                          <span>{req.createdAt}</span>
                        </div>
                      </div>
                    </div>

                    {/* Status Pill & Price */}
                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <div className="text-right mr-2">
                        <span className="text-sm font-black text-[#073B70] block">
                          NPR {req.amount.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {req.paymentMethod || 'eSewa'}
                        </span>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                        req.status === 'PENDING'
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : req.status === 'APPROVED'
                          ? 'bg-emerald-100 text-[#1E9E5A] border border-emerald-300'
                          : 'bg-red-100 text-red-700 border border-red-200'
                      }`}>
                        {req.status}
                      </span>
                    </div>
                  </div>

                  {/* Payment Reference & Remarks Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2 border-t border-gray-100 text-xs">
                    <div className="p-2.5 rounded-xl bg-white border border-[#DDE3EA]">
                      <span className="text-[10px] text-gray-400 uppercase font-bold block">
                        Payment &amp; Transaction Ref:
                      </span>
                      <span className="font-bold text-[#073B70]">
                        {req.paymentMethod || 'eSewa'}: {req.paymentReference || 'Direct reference not provided'}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-[#DDE3EA]">
                      <span className="text-[10px] text-gray-400 uppercase font-bold block">
                        Poster Note / Document Details:
                      </span>
                      <span className="text-gray-700 font-medium">
                        {req.remarks || 'No additional remarks provided.'}
                      </span>
                    </div>
                  </div>

                  {/* Verified Badge inclusion alert for Premium or Annual Verified Badge */}
                  {(req.requestedPackage === 'BUSINESS' || req.requestedPackage === 'VERIFIED_YEARLY') && req.status === 'PENDING' && (
                    <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#1E9E5A] shrink-0" />
                      <span>
                        <strong>Note:</strong> Approving this request will automatically award the official <strong>Verified Shield Badge (✓)</strong> to {req.userName} ({req.requestedPackage === 'VERIFIED_YEARLY' ? 'Annual Rs. 999/yr' : 'VIP Premium'}).
                      </span>
                    </div>
                  )}

                  {/* Admin Action Buttons (When Pending) */}
                  {req.status === 'PENDING' ? (
                    <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
                      <input
                        type="text"
                        placeholder="Admin review note (optional e.g. Statement checked)..."
                        value={adminNoteInput[req.id] || ''}
                        onChange={(e) => setAdminNoteInput({ ...adminNoteInput, [req.id]: e.target.value })}
                        className="text-xs px-3 py-1.5 rounded-xl border border-gray-300 focus:outline-none focus:border-[#073B70] flex-1"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleRejectUpgrade(req.id)}
                          className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 border border-red-200 transition cursor-pointer"
                        >
                          Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAcceptUpgrade(req.id)}
                          className="px-5 py-1.5 rounded-xl text-xs font-black bg-[#1E9E5A] hover:bg-emerald-700 text-white transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          <span>Accept &amp; Upgrade</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-1 flex items-center justify-between text-[11px] text-gray-500">
                      <span>Reviewed by: <strong>{req.reviewedBy || 'Admin'}</strong> • {req.reviewedAt || 'Earlier'}</span>
                      {req.adminNote && <span>Note: <em>&quot;{req.adminNote}&quot;</em></span>}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
          </>
        )}

        {/* UPGRADE PACKAGES MODAL */}
        <UpgradePackageModal
          isOpen={isUpgradeModalOpen}
          onClose={() => setIsUpgradeModalOpen(false)}
          onUpgradeRequested={() => {
            fetch('/api/upgrades')
              .then((r) => r.json())
              .then((d) => {
                if (d.requests) setUpgradeRequests(d.requests);
              })
              .catch(() => {});
          }}
        />

        {/* =========================================================================
            ADD ADVERTISING PARTNER MODAL (ADMIN REVENUE DESK)
           ========================================================================= */}
        {isAddPartnerOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in overflow-y-auto">
            <div className="bg-white rounded-3xl max-w-xl w-full p-5 sm:p-7 shadow-2xl border border-[#DDE3EA] space-y-4 max-h-[92vh] overflow-y-auto my-auto animate-in zoom-in-95">
              
              <div className="flex items-center justify-between border-b border-[#F2F5F9] pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-orange-100 text-[#FF8500] flex items-center justify-center font-bold">
                    <PlusCircle className="w-5 h-5 text-[#FF8500]" />
                  </span>
                  <div>
                    <h3 className="font-black text-base text-[#263445]">Add New Advertising Partner</h3>
                    <span className="text-[11px] text-gray-500">Will appear in Homepage Hero Carousel &amp; Partner Directory</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddPartnerOpen(false)}
                  className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddPartnerSubmit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  
                  {/* Business Name */}
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-xs font-bold text-[#263445] block">
                      Partner / Company Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Kathmandu Fast Luggage Shifting"
                      value={newPartnerName}
                      onChange={(e) => setNewPartnerName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-xs font-semibold text-[#263445] focus:outline-none focus:border-[#073B70]"
                    />
                  </div>

                  {/* Category */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#263445] block">
                      Service Category *
                    </label>
                    <select
                      value={newPartnerCategory}
                      onChange={(e) => setNewPartnerCategory(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-xs font-semibold text-[#263445] focus:outline-none focus:border-[#073B70]"
                    >
                      <option value="moving">Room Shifting &amp; Pick-up Vans</option>
                      <option value="furniture">Furniture &amp; Home Setup</option>
                      <option value="internet">High-Speed Wi-Fi / ISP</option>
                      <option value="scooter">Delivery Scooters &amp; Gear</option>
                      <option value="training">Language &amp; Skills Training</option>
                      <option value="other">Other Commercial Service</option>
                    </select>
                  </div>

                  {/* Country Target */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#263445] block">
                      Country Target *
                    </label>
                    <select
                      value={newPartnerCountry}
                      onChange={(e) => setNewPartnerCountry(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-xs font-semibold text-[#263445] focus:outline-none focus:border-[#073B70]"
                    >
                      <option value="Nepal">Nepal</option>
                      <option value="South Korea">South Korea</option>
                      <option value="Japan">Japan</option>
                      <option value="Global">Global / All</option>
                    </select>
                  </div>

                  {/* City */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#263445] block">
                      Operating City / Area
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Kathmandu Valley, Pokhara, Seoul"
                      value={newPartnerCity}
                      onChange={(e) => setNewPartnerCity(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-xs text-[#263445] focus:outline-none focus:border-[#073B70]"
                    />
                  </div>

                  {/* Badge Text */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#263445] block">
                      Pill Badge Tag
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 🚚 Room Shifting Partner"
                      value={newPartnerBadge}
                      onChange={(e) => setNewPartnerBadge(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-xs text-[#263445] focus:outline-none focus:border-[#073B70]"
                    />
                  </div>

                </div>

                {/* Headline Title */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#263445] block">
                    Headline Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Moving to Your New Room or Flat?"
                    value={newPartnerTitle}
                    onChange={(e) => setNewPartnerTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-xs font-bold text-[#263445] focus:outline-none focus:border-[#073B70]"
                  />
                </div>

                {/* Subtitle / Description */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#263445] block">
                    Subtitle Description *
                  </label>
                  <textarea
                    rows={2}
                    required
                    placeholder="e.g. Affordable pickup van and luggage shifting across Kathmandu. Helper service included."
                    value={newPartnerSubtitle}
                    onChange={(e) => setNewPartnerSubtitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-xs text-[#263445] focus:outline-none focus:border-[#073B70] resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* WhatsApp */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#263445] block">
                      WhatsApp Number (for Leads) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="+9779841234567"
                      value={newPartnerWhatsApp}
                      onChange={(e) => setNewPartnerWhatsApp(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-xs font-mono text-[#263445] focus:outline-none focus:border-[#073B70]"
                    />
                  </div>

                  {/* Discount Text */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#263445] block">
                      Special Discount Offer (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Exclusive 15% OFF for RoomAndJob users"
                      value={newPartnerDiscount}
                      onChange={(e) => setNewPartnerDiscount(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-xs text-[#263445] focus:outline-none focus:border-[#073B70]"
                    />
                  </div>
                </div>

                {/* Gradient Style Choice */}
                <div className="space-y-1 pt-1">
                  <label className="text-xs font-bold text-[#263445] block">
                    Banner Gradient Style:
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: 'navy', label: 'Classic Navy', bg: 'bg-[#073B70]' },
                      { id: 'emerald', label: 'Emerald Green', bg: 'bg-[#064E3B]' },
                      { id: 'purple', label: 'Royal Purple', bg: 'bg-[#3B0764]' },
                      { id: 'amber', label: 'Amber Gold', bg: 'bg-[#78350F]' },
                    ].map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setNewPartnerGradient(g.id as any)}
                        className={`p-2 rounded-xl border text-[10px] font-bold text-white flex items-center justify-center gap-1 cursor-pointer ${g.bg} ${
                          newPartnerGradient === g.id ? 'ring-2 ring-offset-2 ring-[#FF8500]' : 'opacity-80'
                        }`}
                      >
                        <span>{g.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Modal Footer Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-[#F2F5F9]">
                  <button
                    type="button"
                    onClick={() => setIsAddPartnerOpen(false)}
                    className="px-4 py-2 text-xs font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#FF5500] hover:from-[#e66a00] hover:to-[#e64a00] text-white font-black text-xs shadow-md transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4 text-white" />
                    <span>Publish Partner Ad</span>
                  </button>
                </div>
              </form>

            </div>
          </div>
        )}

        {/* ADD / EDIT VIDEO TOUR LINK MODAL FOR LISTED ROOMS/FLATS */}
        {videoModalListing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
            <div className="bg-[#FFFFFF] rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl border border-[#DDE3EA] space-y-4 animate-in zoom-in-95 my-auto">
              
              <div className="flex items-start justify-between border-b border-[#F2F5F9] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#073B70] to-[#0A4D8C] text-white flex items-center justify-center shadow-xs">
                    <Video className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#263445]">
                      Manage Property Video Tour
                    </h3>
                    <span className="text-xs text-gray-500 truncate block max-w-xs">
                      {videoModalListing.title}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setVideoModalListing(null)}
                  className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-2xl text-xs text-[#073B70] space-y-1">
                <span className="font-bold block">📹 Zero Host Cost • Direct Social Video Walkthrough:</span>
                <span className="text-gray-600 block leading-relaxed">
                  Copy and paste the share URL from your <strong>TikTok video</strong>, <strong>Facebook Reel</strong>, or <strong>YouTube Short</strong>. The platform will be automatically detected and a branded &ldquo;Watch Video&rdquo; CTA will appear on your listing page.
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#263445]">
                  Video Link (TikTok, Facebook, YouTube, Reels)
                </label>
                <div className="flex rounded-xl border border-[#DDE3EA] focus-within:border-[#073B70] overflow-hidden bg-white shadow-2xs">
                  <span className="px-3 py-2.5 text-xs text-gray-400 bg-gray-50 border-r border-[#DDE3EA] select-none font-mono">
                    https://
                  </span>
                  <input
                    type="url"
                    value={videoInputUrl}
                    onChange={(e) => setVideoInputUrl(e.target.value)}
                    placeholder="www.tiktok.com/@user/video/... or fb.watch/... or youtu.be/..."
                    className="w-full px-3 py-2 text-xs sm:text-sm text-[#263445] outline-none"
                    autoFocus
                  />
                </div>
              </div>

              {videoInputUrl.trim() && (
                <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200 flex items-center justify-between text-xs animate-in fade-in">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${getVideoPlatformInfo(videoInputUrl).borderClass} ${getVideoPlatformInfo(videoInputUrl).bgClass}`}>
                      {getVideoPlatformInfo(videoInputUrl).badgeLabel}
                    </span>
                    <span className="text-emerald-700 font-bold text-[11px]">✓ Valid link</span>
                  </div>
                  <a
                    href={videoInputUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#073B70] font-bold underline flex items-center gap-1 hover:text-[#052A50]"
                  >
                    <span>Test Link</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-[#F2F5F9]">
                {videoModalListing.videoUrl ? (
                  <button
                    type="button"
                    onClick={() => {
                      setVideoInputUrl('');
                      handleSaveVideoUrl();
                    }}
                    className="px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl transition flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove Video</span>
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setVideoModalListing(null)}
                    className="px-4 py-2 text-xs font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveVideoUrl}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#FF5500] hover:from-[#e66a00] hover:to-[#e64a00] text-white font-black text-xs shadow-md transition cursor-pointer"
                  >
                    Save Video Link
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* Structured Multi-Column Footer */}
      <Footer />
    </div>
  );
}