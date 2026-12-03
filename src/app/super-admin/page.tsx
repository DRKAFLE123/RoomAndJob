'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ShieldCheck,
  Users,
  Home,
  Briefcase,
  MessageSquare,
  Trash2,
  CheckCircle,
  AlertTriangle,
  ArrowLeft,
  RefreshCw,
  Lock,
  LogOut,
  Search,
  ExternalLink,
  Crown,
  Database,
  Eye,
  EyeOff,
  Settings,
  DollarSign,
  ArrowUpCircle,
  XCircle,
  Save,
  Key,
  Palette,
  FileText,
  Globe,
  Check,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getListingDetailUrl } from '@/utils/seoUrl';

// ─── Types ──────────────────────────────────────────────────────────────────
interface SiteSettings {
  siteName: string;
  tagline: string;
  logoUrl: string | null;
  primaryColor: string;
  accentColor: string;
  footerText: string;
  contactEmail: string;
  supportPhone: string;
  headerLinks: { label: string; href: string }[];
}

interface PlanConfig {
  id: string;
  displayName: string;
  postLimit: number;
  commissionCapPct: number;
  priceNPR: number;
  features: string[];
}

interface UpgradeRequest {
  id: string;
  status: string;
  fromPlan: string;
  toPlan: string;
  paymentRef: string | null;
  createdAt: string;
  adminNote: string | null;
  user: { id: string; phone: string; name: string | null; plan: string };
}

type AdminTab = 'OVERVIEW' | 'POSTS' | 'USERS' | 'SETTINGS' | 'PLANS' | 'UPGRADES';
type PostStatusFilter = 'ALL' | 'ACTIVE' | 'PAUSED' | 'TAKEN' | 'UNDER_REVIEW';
type PostTypeFilter = 'ALL' | 'ROOM' | 'JOB' | 'THOUGHT';

export default function SuperAdminPage() {
  const { user, isLoading: authLoading, loginWithGoogleUser, logout } = useAuth();

  // ── Login state ──────────────────────────────────────────────────────────
  const [loginMode, setLoginMode] = useState<'EMAIL' | 'PIN'>('EMAIL');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [sessionVerified, setSessionVerified] = useState<boolean>(false);

  // ── Dashboard state ──────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<AdminTab>('OVERVIEW');
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [postSearch, setPostSearch] = useState('');
  const [postStatusFilter, setPostStatusFilter] = useState<PostStatusFilter>('ALL');
  const [postTypeFilter, setPostTypeFilter] = useState<PostTypeFilter>('ALL');
  const [userSearch, setUserSearch] = useState('');
  const [actionMsg, setActionMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [busyPostId, setBusyPostId] = useState<string | null>(null);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  // ── Settings state ───────────────────────────────────────────────────────
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({
    siteName: 'RoomAndJob',
    tagline: 'Post and Earn',
    logoUrl: null,
    primaryColor: '#073B70',
    accentColor: '#FF8500',
    footerText: '© 2026 RoomAndJob. All rights reserved.',
    contactEmail: 'digitalnomadsnpl@gmail.com',
    supportPhone: '+977-980-0000000',
    headerLinks: [],
  });
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // ── Plans state ──────────────────────────────────────────────────────────
  const [plans, setPlans] = useState<PlanConfig[]>([]);
  const [editingPlan, setEditingPlan] = useState<PlanConfig | null>(null);
  const [isSavingPlan, setIsSavingPlan] = useState(false);

  // ── Upgrades state ───────────────────────────────────────────────────────
  const [upgradeRequests, setUpgradeRequests] = useState<UpgradeRequest[]>([]);
  const [isLoadingUpgrades, setIsLoadingUpgrades] = useState(false);
  const [adminNote, setAdminNote] = useState('');

  const isAdmin = user?.role === 'ADMIN' && sessionVerified;

  // ─── Show action message ─────────────────────────────────────────────────
  const showMsg = (type: 'success' | 'error', text: string) => {
    setActionMsg({ type, text });
    setTimeout(() => setActionMsg(null), 4000);
  };

  // ─── Load admin data & verify server cookie session ──────────────────────
  const loadAdminData = useCallback(async () => {
    setIsLoadingData(true);
    try {
      const res = await fetch('/api/admin', { cache: 'no-store' });
      if (res.status === 401) {
        setSessionVerified(false);
        if (user?.role === 'ADMIN') {
          setAuthError('Admin session expired or missing server cookie. Please sign in again.');
        }
        return false;
      }
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
        setPosts(data.posts || []);
        setUsersList(data.users || []);
        setSessionVerified(true);
        setAuthError(null);
        return true;
      }
    } catch (err) {
      console.error('Error fetching admin data', err);
    } finally {
      setIsLoadingData(false);
    }
    return false;
  }, [user?.role]);

  // ─── Load settings ───────────────────────────────────────────────────────
  const loadSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/settings', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data.settings) setSiteSettings(data.settings);
      }
    } catch {}
  }, []);

  // ─── Load plans ──────────────────────────────────────────────────────────
  const loadPlans = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/plans', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data.plans) setPlans(data.plans);
      }
    } catch {}
  }, []);

  // ─── Load upgrade requests ───────────────────────────────────────────────
  const loadUpgrades = useCallback(async () => {
    setIsLoadingUpgrades(true);
    try {
      const res = await fetch('/api/admin/upgrades', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setUpgradeRequests(data.requests || []);
      }
    } catch {}
    setIsLoadingUpgrades(false);
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    if (!authLoading && user?.role === 'ADMIN') {
      loadAdminData().then((ok) => {
        if (ok) {
          loadPlans();
          loadUpgrades();
        }
      });
    } else if (!authLoading && user?.role !== 'ADMIN') {
      setSessionVerified(false);
    }
  }, [authLoading, user?.role, loadAdminData, loadPlans, loadUpgrades]);

  // ─── Login ───────────────────────────────────────────────────────────────
  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const payload = loginMode === 'EMAIL' ? { email, password } : { pin };
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed');
        return;
      }

      if (data.user) {
        loginWithGoogleUser(data.user);
      }
      setSessionVerified(true);
      setPassword('');
      setPin('');
      await Promise.all([loadAdminData(), loadSettings(), loadPlans(), loadUpgrades()]);
    } catch (err: any) {
      setAuthError(err.message || 'Network error');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // ─── Update post status (ACTIVE / PAUSED / TAKEN / UNDER_REVIEW) ──────────
  const handleUpdatePostStatus = async (postId: string, newStatus: string) => {
    setBusyPostId(postId);
    try {
      const res = await fetch('/api/admin', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'UPDATE_POST', postId, newStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        showMsg('error', data.error || 'Failed to update post status.');
        return;
      }

      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, status: newStatus } : p))
      );
      showMsg(
        'success',
        newStatus === 'PAUSED'
          ? 'Post unlisted (hidden from live feed).'
          : newStatus === 'ACTIVE'
          ? 'Post restored to live feed.'
          : `Post status set to ${newStatus}.`
      );
      loadAdminData();
    } catch {
      showMsg('error', 'Failed to update post status.');
    } finally {
      setBusyPostId(null);
    }
  };

  // ─── Delete post ─────────────────────────────────────────────────────────
  const handleDeletePost = async (postId: string, title?: string) => {
    if (!confirm(`Permanently delete "${title || postId}"? This cannot be undone.`)) return;
    setBusyPostId(postId);
    try {
      const res = await fetch('/api/admin', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId }),
      });
      const data = await res.json();
      if (!res.ok) {
        showMsg('error', data.error || 'Failed to delete post.');
        return;
      }
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      showMsg('success', 'Post permanently deleted.');
      loadAdminData();
    } catch {
      showMsg('error', 'Failed to delete post.');
    } finally {
      setBusyPostId(null);
    }
  };

  // ─── Update user ─────────────────────────────────────────────────────────
  const handleUpdateUser = async (
    userId: string,
    updates: {
      newRole?: string;
      newPlan?: string;
      isPhoneVerified?: boolean;
      isStudentVerified?: boolean;
      posterRole?: 'person' | 'agency';
    }
  ) => {
    setBusyUserId(userId);
    try {
      const res = await fetch('/api/admin', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'UPDATE_USER', userId, ...updates }),
      });
      const data = await res.json();
      if (!res.ok) {
        showMsg('error', data.error || 'Failed to update user.');
        return;
      }
      setUsersList((prev) =>
        prev.map((u) => (u.id === userId && data.user ? { ...u, ...data.user } : u))
      );
      showMsg('success', 'User updated successfully.');
    } catch {
      showMsg('error', 'Failed to update user.');
    } finally {
      setBusyUserId(null);
    }
  };

  // ─── Save site settings ──────────────────────────────────────────────────
  const handleSaveSettings = async () => {
    setIsSavingSettings(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(siteSettings),
      });
      if (res.ok) {
        showMsg('success', 'Site settings saved successfully.');
      } else {
        showMsg('error', 'Failed to save settings.');
      }
    } catch {
      showMsg('error', 'Failed to save settings.');
    } finally {
      setIsSavingSettings(false);
    }
  };

  // ─── Save plan ───────────────────────────────────────────────────────────
  const handleSavePlan = async () => {
    if (!editingPlan) return;
    setIsSavingPlan(true);
    try {
      const res = await fetch('/api/admin/plans', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId: editingPlan.id, ...editingPlan }),
      });
      if (res.ok) {
        setPlans((prev) => prev.map((p) => (p.id === editingPlan.id ? editingPlan : p)));
        setEditingPlan(null);
        showMsg('success', `${editingPlan.displayName} plan updated.`);
      } else {
        showMsg('error', 'Failed to update plan.');
      }
    } catch {
      showMsg('error', 'Failed to update plan.');
    } finally {
      setIsSavingPlan(false);
    }
  };

  // ─── Handle upgrade approval/rejection ──────────────────────────────────
  const handleUpgradeAction = async (requestId: string, action: 'APPROVE' | 'REJECT') => {
    try {
      const res = await fetch('/api/admin/upgrades', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId, action, adminNote }),
      });
      const data = await res.json();
      if (!res.ok) {
        showMsg('error', data.error || 'Failed to process upgrade request.');
        return;
      }

      setUpgradeRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? { ...r, status: action === 'APPROVE' ? 'APPROVED' : 'REJECTED', adminNote }
            : r
        )
      );
      setAdminNote('');
      showMsg('success', `Upgrade request ${action === 'APPROVE' ? 'approved' : 'rejected'}.`);
      loadAdminData();
    } catch {
      showMsg('error', 'Failed to process upgrade request.');
    }
  };

  // ─── Filtered lists ──────────────────────────────────────────────────────
  const filteredPosts = posts.filter((p) => {
    const matchesStatus = postStatusFilter === 'ALL' || p.status === postStatusFilter;
    const matchesType = postTypeFilter === 'ALL' || p.type === postTypeFilter;
    const q = postSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.title?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      p.area?.toLowerCase().includes(q) ||
      p.district?.toLowerCase().includes(q) ||
      p.poster?.name?.toLowerCase().includes(q) ||
      p.poster?.phone?.toLowerCase().includes(q);
    return matchesStatus && matchesType && matchesQuery;
  });

  const filteredUsers = usersList.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      u.phone?.toLowerCase().includes(q) ||
      (u.name && u.name.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q))
    );
  });

  const pendingUpgrades = upgradeRequests.filter((r) => r.status === 'PENDING');

  // ════════════════════════════════════════════════════════════════════════
  //  LOADING / VERIFYING GATE
  // ════════════════════════════════════════════════════════════════════════
  if (authLoading || (user?.role === 'ADMIN' && !sessionVerified && isLoadingData && !authError)) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-400 font-semibold">Checking Super Admin session...</p>
        </div>
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════════════
  //  LOGIN GATE
  // ════════════════════════════════════════════════════════════════════════
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          {/* Logo & title */}
          <div className="flex flex-col items-center space-y-3 text-center">
            <div className="bg-white rounded-2xl p-3 shadow-md border border-slate-200 inline-block">
              <Image
                src={siteSettings.logoUrl || '/logo.svg'}
                alt={siteSettings.siteName}
                width={42}
                height={42}
                className="h-auto object-contain"
              />
            </div>
            <div className="space-y-1">
              <div className="text-lg font-black text-white tracking-tight">
                {siteSettings.siteName}
              </div>
              <div className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider">
                {siteSettings.tagline}
              </div>
              <h1 className="text-xl font-black text-white tracking-tight mt-1">Super Admin Portal</h1>
              <p className="text-xs text-slate-400">Restricted to Platform Executive &amp; Management</p>
            </div>
          </div>

          {user && user.role !== 'ADMIN' && (
            <div className="p-3 bg-slate-800/80 border border-slate-700 rounded-xl text-slate-300 text-xs">
              Signed in currently as <strong>{user.name || user.phone}</strong> ({user.role}). Signing in below switches to Super Admin session.
            </div>
          )}

          {authError && (
            <div className="p-3 bg-red-950/50 border border-red-800 rounded-xl text-red-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => {
                setLoginMode('EMAIL');
                setAuthError(null);
              }}
              className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                loginMode === 'EMAIL' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Email &amp; Password
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMode('PIN');
                setAuthError(null);
              }}
              className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                loginMode === 'PIN' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Master PIN
            </button>
          </div>

          <div className="space-y-4">
            {loginMode === 'EMAIL' ? (
              <>
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1.5">Super Admin Email</label>
                  <input
                    type="email"
                    placeholder="admin@roomandjob.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-800/80 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-amber-400 transition"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold text-slate-300">Password</label>
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-[10px] text-amber-400 hover:underline cursor-pointer"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && email && password && handleLogin()}
                      className="w-full px-4 py-3 bg-slate-800/80 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-amber-400 transition pl-10"
                    />
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  </div>
                </div>
              </>
            ) : (
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">Master Security PIN</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter Super Admin PIN"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && pin && handleLogin()}
                    className="w-full px-4 py-3 bg-slate-800/80 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-amber-400 transition pl-10"
                  />
                  <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={isLoggingIn || (loginMode === 'EMAIL' ? !email || !password : !pin)}
              onClick={handleLogin}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm transition shadow-lg shadow-amber-500/20 disabled:opacity-50 cursor-pointer"
            >
              {isLoggingIn ? 'Authenticating...' : 'Sign In as Super Admin'}
            </button>
          </div>

          <div className="text-center pt-2">
            <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to {siteSettings.siteName} Home</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════════════
  //  SUPER ADMIN DASHBOARD
  // ════════════════════════════════════════════════════════════════════════
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Admin Bar */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur-md sticky top-0 z-50 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="bg-white rounded-xl p-1.5 shadow-sm border border-slate-200">
              <Image
                src={siteSettings.logoUrl || '/logo.svg'}
                alt={siteSettings.siteName}
                width={34}
                height={34}
                className="h-auto object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-base text-white tracking-tight">{siteSettings.siteName}</span>
                <span className="bg-amber-400/10 border border-amber-400/30 text-amber-400 text-[10px] font-black uppercase px-2 py-0.5 rounded-full">
                  Super Admin
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>PostgreSQL Live</span>
              </div>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-right">
            <div className="text-xs font-bold text-white">{user?.name || 'Super Admin'}</div>
            <div className="text-[10px] text-slate-400">{user?.email || user?.phone}</div>
          </div>
          <Link
            href="/nepal/room-and-job"
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition flex items-center gap-1.5"
          >
            <Home className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Main Marketplace</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              setSessionVerified(false);
              logout();
            }}
            className="p-2 rounded-xl bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-800/40 transition cursor-pointer"
            title="Sign out of Super Admin"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 space-y-6">
        {/* Alert */}
        {actionMsg && (
          <div
            className={`p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg animate-in fade-in ${
              actionMsg.type === 'success'
                ? 'bg-emerald-950/60 border border-emerald-800 text-emerald-300'
                : 'bg-red-950/60 border border-red-800 text-red-300'
            }`}
          >
            {actionMsg.type === 'success' ? (
              <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
            )}
            <span>{actionMsg.text}</span>
          </div>
        )}

        {/* KPI Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 sm:gap-4">
          {[
            { label: 'Registered Users', value: stats?.totalUsers, icon: <Users className="w-4 h-4 text-blue-400" /> },
            { label: 'Live Feed Posts', value: stats?.activePostsCount, icon: <Eye className="w-4 h-4 text-emerald-400" /> },
            { label: 'Unlisted / Taken', value: (stats?.pausedPostsCount ?? 0) + (stats?.takenPostsCount ?? 0), icon: <EyeOff className="w-4 h-4 text-slate-400" /> },
            { label: 'Rooms & Flats', value: stats?.roomPostsCount, icon: <Home className="w-4 h-4 text-emerald-400" /> },
            { label: 'Job Openings', value: stats?.jobPostsCount, icon: <Briefcase className="w-4 h-4 text-amber-400" /> },
            { label: 'Thoughts', value: stats?.thoughtPostsCount, icon: <MessageSquare className="w-4 h-4 text-cyan-400" /> },
          ].map((kpi) => (
            <div key={kpi.label} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
              <div className="text-slate-400 text-[11px] font-bold flex items-center gap-1.5">
                {kpi.icon}
                <span className="truncate">{kpi.label}</span>
              </div>
              <div className="text-2xl font-black text-white mt-2">{kpi.value ?? '...'}</div>
            </div>
          ))}
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto scrollbar-none">
          {(
            [
              { id: 'OVERVIEW', label: 'Overview', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
              { id: 'POSTS', label: `Posts (${posts.length})`, icon: <FileText className="w-3.5 h-3.5" /> },
              { id: 'USERS', label: `Users (${usersList.length})`, icon: <Users className="w-3.5 h-3.5" /> },
              { id: 'UPGRADES', label: `Upgrades ${pendingUpgrades.length > 0 ? `(${pendingUpgrades.length})` : ''}`, icon: <ArrowUpCircle className="w-3.5 h-3.5" /> },
              { id: 'PLANS', label: 'Plans & Pricing', icon: <DollarSign className="w-3.5 h-3.5" /> },
              { id: 'SETTINGS', label: 'Site Settings', icon: <Settings className="w-3.5 h-3.5" /> },
            ] as { id: AdminTab; label: string; icon: React.ReactNode }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white bg-slate-900'
              } ${tab.id === 'UPGRADES' && pendingUpgrades.length > 0 ? 'ring-1 ring-amber-500/50' : ''}`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}

          <button
            type="button"
            onClick={() => { loadAdminData(); loadSettings(); loadPlans(); loadUpgrades(); }}
            disabled={isLoadingData}
            className="ml-auto px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingData ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* ── TAB: OVERVIEW ───────────────────────────────────────────────────── */}
        {activeTab === 'OVERVIEW' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <Key className="w-4 h-4" />
                <span>Active Super Admin Session</span>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5 text-xs">
                {[
                  { label: 'Portal Route', value: '/super-admin', mono: true },
                  { label: 'Signed In Name', value: user?.name || 'Super Admin', color: 'text-white' },
                  { label: 'Admin Email', value: user?.email || 'Configured', color: 'text-amber-300' },
                  { label: 'Role & Access', value: 'ADMIN (Full Platform Control)', color: 'text-emerald-400' },
                  { label: 'Phone', value: user?.phone || 'N/A', mono: true },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between items-center py-1 border-b border-slate-800/60 last:border-0">
                    <span className="text-slate-400">{row.label}:</span>
                    <span className={`font-bold ${row.mono ? 'font-mono text-slate-300' : (row.color || 'text-white')}`}>
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <Database className="w-4 h-4" />
                <span>Moderation &amp; Quick Controls</span>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5 text-xs">
                {[
                  { label: 'Total DB Listings', value: `${stats?.totalPosts ?? 0} posts` },
                  { label: 'Active in Live Feed', value: `${stats?.activePostsCount ?? 0} live`, color: 'text-emerald-400' },
                  { label: 'Unlisted (Paused)', value: `${stats?.pausedPostsCount ?? 0} hidden`, color: 'text-amber-300' },
                  { label: 'Marked Taken / Closed', value: `${stats?.takenPostsCount ?? 0} taken`, color: 'text-slate-300' },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between items-center py-1 border-b border-slate-800/60 last:border-0">
                    <span className="text-slate-400">{row.label}:</span>
                    <span className={`font-bold ${row.color || 'text-white'}`}>{row.value}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('POSTS')}
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black transition cursor-pointer"
                >
                  Moderate Posts ({posts.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('USERS')}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition cursor-pointer"
                >
                  Manage Users ({usersList.length})
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB: POSTS ──────────────────────────────────────────────────────── */}
        {activeTab === 'POSTS' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h3 className="font-black text-white text-base">Live Database Listings &amp; Moderation</h3>
                <p className="text-xs text-slate-400">Unlist wrong posts from the live feed, restore paused listings, or permanently delete them</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={postTypeFilter}
                  onChange={(e) => setPostTypeFilter(e.target.value as PostTypeFilter)}
                  className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer"
                >
                  <option value="ALL">All Types</option>
                  <option value="ROOM">Rooms &amp; Flats</option>
                  <option value="JOB">Jobs</option>
                  <option value="THOUGHT">Thoughts</option>
                </select>
                <div className="relative w-full sm:w-64">
                  <input
                    type="text"
                    placeholder="Search title, area, poster..."
                    value={postSearch}
                    onChange={(e) => setPostSearch(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400 pl-8"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
                </div>
              </div>
            </div>

            {/* Status Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'ALL', label: `All (${posts.length})` },
                  { id: 'ACTIVE', label: `Live (${posts.filter((p) => p.status === 'ACTIVE').length})` },
                  { id: 'PAUSED', label: `Unlisted (${posts.filter((p) => p.status === 'PAUSED').length})` },
                  { id: 'TAKEN', label: `Taken (${posts.filter((p) => p.status === 'TAKEN').length})` },
                  { id: 'UNDER_REVIEW', label: `Under Review (${posts.filter((p) => p.status === 'UNDER_REVIEW').length})` },
                ] as { id: PostStatusFilter; label: string }[]
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setPostStatusFilter(pill.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    postStatusFilter === pill.id
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Title &amp; Category</th>
                    <th className="py-2.5 px-3">Location</th>
                    <th className="py-2.5 px-3">Price</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Poster</th>
                    <th className="py-2.5 px-3 text-right">Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredPosts.map((p) => {
                    const cleanId = p.id.startsWith('post_') ? p.id.replace('post_', '') : p.id;
                    const detailUrl = getListingDetailUrl({ id: cleanId, title: p.title, area: p.area, city: p.district });
                    const isBusy = busyPostId === p.id;
                    return (
                      <tr key={p.id} className="hover:bg-slate-800/40 transition">
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                            p.type === 'JOB' ? 'bg-amber-400/10 text-amber-400 border border-amber-400/20'
                              : p.type === 'THOUGHT' ? 'bg-cyan-400/10 text-cyan-400 border border-cyan-400/20'
                              : 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20'
                          }`}>
                            {p.type}
                          </span>
                        </td>
                        <td className="py-3 px-3 max-w-xs">
                          <Link href={detailUrl} target="_blank" className="font-bold text-white hover:text-amber-400 transition line-clamp-1">
                            {p.title}
                          </Link>
                          <div className="text-[11px] text-slate-400 mt-0.5">{p.category}</div>
                        </td>
                        <td className="py-3 px-3 text-slate-300 whitespace-nowrap">{p.area}, {p.district}</td>
                        <td className="py-3 px-3 font-bold text-white whitespace-nowrap">
                          {p.price > 0 ? `NPR ${p.price.toLocaleString()}` : 'Free'}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                            p.status === 'ACTIVE'
                              ? 'bg-emerald-400/15 text-emerald-400 border border-emerald-400/25'
                              : p.status === 'PAUSED'
                              ? 'bg-amber-400/15 text-amber-300 border border-amber-400/25'
                              : p.status === 'UNDER_REVIEW'
                              ? 'bg-red-400/15 text-red-300 border border-red-400/25'
                              : 'bg-slate-800 text-slate-400'
                          }`}>
                            {p.status === 'PAUSED' ? 'UNLISTED' : p.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-300 whitespace-nowrap">
                          <div className="font-semibold text-white text-[11px]">{p.poster?.name || 'User'}</div>
                          <div className="font-mono text-slate-400 text-[10px]">{p.poster?.phone || 'Direct'}</div>
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {p.status === 'ACTIVE' ? (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleUpdatePostStatus(p.id, 'PAUSED')}
                                className="px-2.5 py-1 rounded-lg bg-amber-950/60 hover:bg-amber-900 text-amber-300 border border-amber-800/40 text-[10px] font-bold transition cursor-pointer disabled:opacity-50 inline-flex items-center gap-1"
                                title="Hide from Live Feed"
                              >
                                <EyeOff className="w-3 h-3" />
                                <span>Unlist</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleUpdatePostStatus(p.id, 'ACTIVE')}
                                className="px-2.5 py-1 rounded-lg bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/40 text-[10px] font-bold transition cursor-pointer disabled:opacity-50 inline-flex items-center gap-1"
                                title="Restore to Live Feed"
                              >
                                <Eye className="w-3 h-3" />
                                <span>Go Live</span>
                              </button>
                            )}

                            {p.status !== 'TAKEN' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleUpdatePostStatus(p.id, 'TAKEN')}
                                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-[10px] font-bold transition cursor-pointer disabled:opacity-50"
                                title="Mark as Taken"
                              >
                                Taken
                              </button>
                            )}

                            <Link href={detailUrl} target="_blank" className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition" title="View listing">
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDeletePost(p.id, p.title)}
                              className="p-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-800/30 transition cursor-pointer disabled:opacity-50"
                              title="Delete post permanently"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filteredPosts.length === 0 && (
                <div className="text-center text-slate-500 text-xs py-10">No posts match your filters.</div>
              )}
            </div>
          </div>
        )}

        {/* ── TAB: USERS ──────────────────────────────────────────────────────── */}
        {activeTab === 'USERS' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-black text-white text-base">Users, Verification &amp; Role Management</h3>
                <p className="text-xs text-slate-400">Promote users to Pro/Business, verify badges, or manage Super Admin access</p>
              </div>
              <div className="relative w-full sm:w-72">
                <input
                  type="text"
                  placeholder="Search by phone, email, or name..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400 pl-8"
                />
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 px-3">User</th>
                    <th className="py-2.5 px-3">Phone &amp; Email</th>
                    <th className="py-2.5 px-3">Role / Verify</th>
                    <th className="py-2.5 px-3">Plan</th>
                    <th className="py-2.5 px-3">Posts</th>
                    <th className="py-2.5 px-3 text-right">Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredUsers.map((u) => {
                    const isBusy = busyUserId === u.id;
                    return (
                      <tr key={u.id} className="hover:bg-slate-800/40 transition">
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="font-bold text-white">{u.name || 'Anonymous'}</div>
                          <div className="text-[10px] text-slate-400">
                            {u.posterRole === 'agency' ? 'Agency (A)' : 'Person (P)'}
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="font-mono text-slate-300">{u.phone}</div>
                          {u.email && <div className="text-[10px] text-slate-400">{u.email}</div>}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                              u.role === 'ADMIN' ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40' : 'bg-slate-800 text-slate-300'
                            }`}>{u.role}</span>
                            {u.isPhoneVerified && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-400/15 text-emerald-300">
                                <Check className="w-2.5 h-2.5" />
                                Verified
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                            u.plan === 'BUSINESS' ? 'bg-purple-400/10 text-purple-300 border border-purple-400/20'
                              : u.plan === 'PRO' ? 'bg-blue-400/10 text-blue-300 border border-blue-400/20'
                              : 'bg-slate-800 text-slate-400'
                          }`}>{u.plan}</span>
                        </td>
                        <td className="py-3 px-3 text-slate-400 font-bold whitespace-nowrap">{u._count?.posts ?? 0}</td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5 flex-wrap justify-end">
                            {u.plan !== 'FREE' && (
                              <button type="button" disabled={isBusy} onClick={() => handleUpdateUser(u.id, { newPlan: 'FREE' })}
                                className="px-2 py-1 rounded bg-slate-800/60 hover:bg-slate-700 text-slate-400 border border-slate-700 text-[10px] font-bold transition cursor-pointer disabled:opacity-50">
                                Set Free
                              </button>
                            )}
                            {u.plan !== 'PRO' && (
                              <button type="button" disabled={isBusy} onClick={() => handleUpdateUser(u.id, { newPlan: 'PRO' })}
                                className="px-2 py-1 rounded bg-blue-950/60 hover:bg-blue-900 text-blue-300 border border-blue-800/40 text-[10px] font-bold transition cursor-pointer disabled:opacity-50">
                                Grant Pro
                              </button>
                            )}
                            {u.plan !== 'BUSINESS' && (
                              <button type="button" disabled={isBusy} onClick={() => handleUpdateUser(u.id, { newPlan: 'BUSINESS' })}
                                className="px-2 py-1 rounded bg-purple-950/60 hover:bg-purple-900 text-purple-300 border border-purple-800/40 text-[10px] font-bold transition cursor-pointer disabled:opacity-50">
                                Grant Business
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleUpdateUser(u.id, { isPhoneVerified: !u.isPhoneVerified })}
                              className="px-2 py-1 rounded bg-emerald-950/50 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/40 text-[10px] font-bold transition cursor-pointer disabled:opacity-50"
                            >
                              {u.isPhoneVerified ? 'Unverify' : 'Verify'}
                            </button>
                            {u.role !== 'ADMIN' && (
                              <button type="button" disabled={isBusy} onClick={() => handleUpdateUser(u.id, { newRole: 'ADMIN' })}
                                className="px-2 py-1 rounded bg-amber-950/60 hover:bg-amber-900 text-amber-300 border border-amber-800/40 text-[10px] font-bold transition cursor-pointer disabled:opacity-50">
                                Make Admin
                              </button>
                            )}
                            {u.role === 'ADMIN' && u.id !== user?.id && (
                              <button type="button" disabled={isBusy} onClick={() => handleUpdateUser(u.id, { newRole: 'USER' })}
                                className="px-2 py-1 rounded bg-red-950/40 hover:bg-red-900 text-red-300 border border-red-800/40 text-[10px] font-bold transition cursor-pointer disabled:opacity-50">
                                Revoke Admin
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filteredUsers.length === 0 && (
                <div className="text-center text-slate-500 text-xs py-10">No users found.</div>
              )}
            </div>
          </div>
        )}

        {/* ── TAB: UPGRADE APPROVALS ──────────────────────────────────────────── */}
        {activeTab === 'UPGRADES' && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-black text-white text-base">Plan Upgrade Approval Queue</h3>
                  <p className="text-xs text-slate-400">
                    {pendingUpgrades.length} pending request{pendingUpgrades.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <button type="button" onClick={loadUpgrades} disabled={isLoadingUpgrades}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 flex items-center gap-1.5 transition cursor-pointer">
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingUpgrades ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Admin Note (optional — applies to next action)</label>
                <input
                  type="text"
                  placeholder="e.g. Payment confirmed, receipt #12345"
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              {upgradeRequests.length === 0 ? (
                <div className="text-center text-slate-500 text-xs py-10">
                  {isLoadingUpgrades ? 'Loading...' : 'No upgrade requests found.'}
                </div>
              ) : (
                <div className="space-y-3">
                  {upgradeRequests.map((req) => (
                    <div key={req.id} className={`bg-slate-950 border rounded-2xl p-4 ${
                      req.status === 'PENDING' ? 'border-amber-800/60' : req.status === 'APPROVED' ? 'border-emerald-800/40' : 'border-red-800/40'
                    }`}>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                              req.status === 'PENDING' ? 'bg-amber-400/20 text-amber-300'
                                : req.status === 'APPROVED' ? 'bg-emerald-400/20 text-emerald-300'
                                : 'bg-red-400/20 text-red-300'
                            }`}>{req.status}</span>
                            <span className="text-xs font-bold text-white">
                              {req.user.name || 'User'} ({req.user.phone})
                            </span>
                          </div>
                          <div className="text-xs text-slate-400">
                            <span className="text-slate-500">Upgrade:</span> <span className="font-bold text-blue-300">{req.fromPlan}</span>
                            {' → '}
                            <span className="font-bold text-purple-300">{req.toPlan}</span>
                            {req.paymentRef && (
                              <span className="ml-2 text-slate-500">Ref: <span className="font-mono text-slate-300">{req.paymentRef}</span></span>
                            )}
                          </div>
                          {req.adminNote && (
                            <div className="text-[11px] text-slate-400 italic">Note: {req.adminNote}</div>
                          )}
                          <div className="text-[11px] text-slate-500">{new Date(req.createdAt).toLocaleString()}</div>
                        </div>

                        {req.status === 'PENDING' && (
                          <div className="flex items-center gap-2">
                            <button type="button" onClick={() => handleUpgradeAction(req.id, 'APPROVE')}
                              className="px-4 py-2 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-800/40 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer">
                              <CheckCircle className="w-3.5 h-3.5" />
                              Approve
                            </button>
                            <button type="button" onClick={() => handleUpgradeAction(req.id, 'REJECT')}
                              className="px-4 py-2 rounded-xl bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/40 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer">
                              <XCircle className="w-3.5 h-3.5" />
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── TAB: PLANS & PRICING ────────────────────────────────────────────── */}
        {activeTab === 'PLANS' && (
          <div className="space-y-4">
            {editingPlan ? (
              <div className="bg-slate-900 border border-amber-800/40 rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-white text-base">Edit — {editingPlan.displayName} Plan</h3>
                  <button type="button" onClick={() => setEditingPlan(null)} className="text-slate-400 hover:text-white transition cursor-pointer">
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Display Name</label>
                    <input type="text" value={editingPlan.displayName}
                      onChange={(e) => setEditingPlan({ ...editingPlan, displayName: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-amber-400" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Post Limit</label>
                    <input type="number" value={editingPlan.postLimit}
                      onChange={(e) => setEditingPlan({ ...editingPlan, postLimit: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-amber-400" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Price (NPR / month)</label>
                    <input type="number" value={editingPlan.priceNPR}
                      onChange={(e) => setEditingPlan({ ...editingPlan, priceNPR: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-amber-400" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Commission Cap (%)</label>
                    <input type="number" value={editingPlan.commissionCapPct}
                      onChange={(e) => setEditingPlan({ ...editingPlan, commissionCapPct: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-amber-400" />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Features (one per line)</label>
                  <textarea
                    rows={4}
                    value={(editingPlan.features || []).join('\n')}
                    onChange={(e) => setEditingPlan({ ...editingPlan, features: e.target.value.split('\n').filter(Boolean) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-amber-400 resize-none"
                  />
                </div>

                <button type="button" onClick={handleSavePlan} disabled={isSavingPlan}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer">
                  <Save className="w-4 h-4" />
                  {isSavingPlan ? 'Saving...' : 'Save Plan Configuration'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {plans.map((plan) => (
                  <div key={plan.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className={`text-xs font-black uppercase px-2 py-0.5 rounded-full inline-block ${
                          plan.id === 'BUSINESS' ? 'bg-purple-400/20 text-purple-300'
                            : plan.id === 'PRO' ? 'bg-blue-400/20 text-blue-300'
                            : 'bg-slate-700 text-slate-300'
                        }`}>{plan.id}</div>
                        <h3 className="font-black text-white text-lg mt-1">{plan.displayName}</h3>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-black text-amber-400">
                          {plan.priceNPR > 0 ? `NPR ${plan.priceNPR.toLocaleString()}` : 'Free'}
                        </div>
                        <div className="text-[10px] text-slate-500">per month</div>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between text-slate-300">
                        <span className="text-slate-500">Post Limit:</span>
                        <span className="font-bold">{plan.postLimit} posts</span>
                      </div>
                      <div className="flex justify-between text-slate-300">
                        <span className="text-slate-500">Commission Cap:</span>
                        <span className="font-bold">{plan.commissionCapPct}%</span>
                      </div>
                    </div>

                    <ul className="space-y-1.5">
                      {(plan.features || []).map((f: string, i: number) => (
                        <li key={i} className="flex items-center gap-1.5 text-xs text-slate-300">
                          <CheckCircle className="w-3 h-3 text-emerald-400 shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>

                    <button type="button" onClick={() => setEditingPlan(plan)}
                      className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer">
                      <Settings className="w-3.5 h-3.5" />
                      Edit Plan
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── TAB: SITE SETTINGS ──────────────────────────────────────────────── */}
        {activeTab === 'SETTINGS' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
            <div className="flex items-center gap-2 font-black text-white text-base">
              <Palette className="w-5 h-5 text-amber-400" />
              <span>Platform Site Settings</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-4">
                <div className="text-xs font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" />
                  Branding
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Site Name</label>
                  <input type="text" value={siteSettings.siteName}
                    onChange={(e) => setSiteSettings({ ...siteSettings, siteName: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-amber-400" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Tagline</label>
                  <input type="text" value={siteSettings.tagline}
                    onChange={(e) => setSiteSettings({ ...siteSettings, tagline: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-amber-400" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Logo URL (leave blank to use /logo.svg)</label>
                  <input type="url" value={siteSettings.logoUrl || ''}
                    placeholder="https://example.com/logo.png"
                    onChange={(e) => setSiteSettings({ ...siteSettings, logoUrl: e.target.value || null })}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-amber-400" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Primary Color</label>
                    <div className="flex items-center gap-2">
                      <input type="color" value={siteSettings.primaryColor}
                        onChange={(e) => setSiteSettings({ ...siteSettings, primaryColor: e.target.value })}
                        className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0 p-0" />
                      <input type="text" value={siteSettings.primaryColor}
                        onChange={(e) => setSiteSettings({ ...siteSettings, primaryColor: e.target.value })}
                        className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-amber-400" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Accent Color</label>
                    <div className="flex items-center gap-2">
                      <input type="color" value={siteSettings.accentColor}
                        onChange={(e) => setSiteSettings({ ...siteSettings, accentColor: e.target.value })}
                        className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0 p-0" />
                      <input type="text" value={siteSettings.accentColor}
                        onChange={(e) => setSiteSettings({ ...siteSettings, accentColor: e.target.value })}
                        className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-amber-400" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="text-xs font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  Contact &amp; Footer
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Footer Text</label>
                  <textarea
                    rows={2}
                    value={siteSettings.footerText}
                    onChange={(e) => setSiteSettings({ ...siteSettings, footerText: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-amber-400 resize-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Contact Email</label>
                  <input type="email" value={siteSettings.contactEmail}
                    onChange={(e) => setSiteSettings({ ...siteSettings, contactEmail: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-amber-400" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Support Phone</label>
                  <input type="text" value={siteSettings.supportPhone}
                    onChange={(e) => setSiteSettings({ ...siteSettings, supportPhone: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-amber-400" />
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Live Preview</div>
                  <div className="flex items-center gap-2">
                    <div className="rounded-lg p-1 inline-block" style={{ background: siteSettings.primaryColor }}>
                      <Image src={siteSettings.logoUrl || '/logo.svg'} alt="logo" width={28} height={28} className="h-auto object-contain" />
                    </div>
                    <div>
                      <div className="font-black text-sm" style={{ color: siteSettings.primaryColor }}>
                        {siteSettings.siteName || 'Site Name'}
                      </div>
                      <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: siteSettings.accentColor }}>
                        {siteSettings.tagline || 'Tagline'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <button type="button" onClick={handleSaveSettings} disabled={isSavingSettings}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer">
              <Save className="w-4 h-4" />
              {isSavingSettings ? 'Saving Settings...' : 'Save Site Settings'}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
