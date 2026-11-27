'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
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
  Key, 
  Lock, 
  LogOut, 
  Search,
  ExternalLink,
  Crown,
  Database,
  Eye,
  Check
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getListingDetailUrl } from '@/utils/seoUrl';

export default function SuperAdminPage() {
  const { user, logout } = useAuth();
  const [loginMode, setLoginMode] = useState<'EMAIL' | 'PIN'>('EMAIL');
  const [email, setEmail] = useState('digitalnomadsnpl@gmail.com');
  const [password, setPassword] = useState('SuperPass!#');
  const [showPassword, setShowPassword] = useState(false);
  const [pin, setPin] = useState('9800');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'POSTS' | 'USERS' | 'PARTNERS'>('OVERVIEW');
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [postSearch, setPostSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);

  const isAdmin = user?.role === 'ADMIN';

  // Load Admin Data when authorized
  const loadAdminData = async () => {
    setIsLoadingData(true);
    try {
      const res = await fetch('/api/admin');
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
        setPosts(data.posts || []);
        setUsersList(data.users || []);
      }
    } catch (err) {
      console.error('Error fetching admin data', err);
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin]);

  // Handle direct Email & Password login
  const handleEmailPasswordLogin = async () => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Failed to authenticate as Admin');
      } else {
        window.location.reload();
      }
    } catch (err: any) {
      setAuthError(err.message || 'Network error during login');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Handle direct PIN login
  const handlePinLogin = async (customPin?: string) => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const pinToSend = customPin || pin;
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pinToSend, phone: '+9779800000000' }),
      });

      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Failed to authenticate as Admin');
      } else {
        window.location.reload();
      }
    } catch (err: any) {
      setAuthError(err.message || 'Network error during login');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Delete a post
  const handleDeletePost = async (postId: string) => {
    if (!confirm(`Are you sure you want to permanently delete post ${postId}?`)) return;
    try {
      const res = await fetch('/api/admin', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId }),
      });
      if (res.ok) {
        setPosts((prev) => prev.filter((p) => p.id !== postId && p.id !== `post_${postId}`));
        setActionSuccessMsg(`Post ${postId} deleted successfully.`);
        setTimeout(() => setActionSuccessMsg(null), 3000);
      }
    } catch (err) {
      alert('Failed to delete post');
    }
  };

  // Update user role or plan
  const handleUpdateUser = async (userId: string, newRole?: string, newPlan?: string) => {
    try {
      const res = await fetch('/api/admin', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'UPDATE_USER', userId, newRole, newPlan }),
      });
      if (res.ok) {
        setUsersList((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, ...(newRole ? { role: newRole } : {}), ...(newPlan ? { plan: newPlan } : {}) } : u))
        );
        setActionSuccessMsg('User updated successfully.');
        setTimeout(() => setActionSuccessMsg(null), 3000);
      }
    } catch (err) {
      alert('Failed to update user');
    }
  };

  // Filtered lists
  const filteredPosts = posts.filter(
    (p) =>
      p.title.toLowerCase().includes(postSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(postSearch.toLowerCase()) ||
      p.area.toLowerCase().includes(postSearch.toLowerCase()) ||
      p.district.toLowerCase().includes(postSearch.toLowerCase())
  );

  const filteredUsers = usersList.filter(
    (u) =>
      u.phone?.toLowerCase().includes(userSearch.toLowerCase()) ||
      (u.name && u.name.toLowerCase().includes(userSearch.toLowerCase()))
  );

  // If NOT Admin, render the Super Admin Login Gateway
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto shadow-inner">
              <Crown className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-black text-white">Super Admin Portal</h1>
            <p className="text-xs text-slate-400">Restricted to Platform Executive &amp; Management</p>
          </div>

          {authError && (
            <div className="p-3 bg-red-950/50 border border-red-800 rounded-xl text-red-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {/* Method Tabs */}
          <div className="flex rounded-xl bg-slate-950 p-1 border border-slate-800">
            <button
              type="button"
              onClick={() => setLoginMode('EMAIL')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition ${
                loginMode === 'EMAIL' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Email &amp; Password
            </button>
            <button
              type="button"
              onClick={() => setLoginMode('PIN')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition ${
                loginMode === 'PIN' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Super PIN
            </button>
          </div>

          <div className="space-y-4">
            {loginMode === 'EMAIL' ? (
              <>
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1.5">Super Admin Email</label>
                  <input
                    type="email"
                    placeholder="digitalnomadsnpl@gmail.com"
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
                      className="text-[10px] text-amber-400 hover:underline"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="SuperPass!#"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleEmailPasswordLogin()}
                      className="w-full px-4 py-3 bg-slate-800/80 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-amber-400 transition pl-10"
                    />
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isLoggingIn || !email || !password}
                  onClick={() => handleEmailPasswordLogin()}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm transition shadow-lg shadow-amber-500/20 disabled:opacity-50"
                >
                  {isLoggingIn ? 'Authenticating Super Admin...' : 'Sign In as Super Admin'}
                </button>
              </>
            ) : (
              <>
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1.5">Enter Super Admin PIN</label>
                  <div className="relative">
                    <input
                      type="password"
                      placeholder="Enter PIN (Default: 9800)"
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handlePinLogin()}
                      className="w-full px-4 py-3 bg-slate-800/80 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-amber-400 transition pl-10"
                    />
                    <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isLoggingIn || !pin}
                  onClick={() => handlePinLogin()}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm transition shadow-lg shadow-amber-500/20 disabled:opacity-50"
                >
                  {isLoggingIn ? 'Verifying Super Admin...' : 'Authenticate & Enter'}
                </button>
              </>
            )}

            {/* Quick Master Login for Dr. Kafle in Localhost */}
            <div className="pt-3 border-t border-slate-800 text-center">
              <button
                type="button"
                onClick={() => handleEmailPasswordLogin()}
                className="text-xs text-amber-400 hover:text-amber-300 font-bold underline transition"
              >
                ⚡ 1-Click Instant Login (digitalnomadsnpl@gmail.com)
              </button>
            </div>
          </div>

          <div className="text-center pt-2">
            <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to RoomAndJob Home</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // SUPER ADMIN DASHBOARD
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Admin Bar */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur-md sticky top-0 z-50 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black text-base shadow-md">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-base text-white tracking-tight">RoomAndJob</span>
                <span className="bg-amber-400/10 border border-amber-400/30 text-amber-400 text-[10px] font-black uppercase px-2 py-0.5 rounded-full">
                  Super Admin
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Neon PostgreSQL Live (us-east-1)</span>
              </div>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-right">
            <div className="text-xs font-bold text-white">{user?.name || 'Dr. Kafle'}</div>
            <div className="text-[10px] text-slate-400">{user?.phone}</div>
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
            onClick={() => logout()}
            className="p-2 rounded-xl bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-800/40 transition"
            title="Sign out of Super Admin"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 space-y-6">
        {/* Success Alert */}
        {actionSuccessMsg && (
          <div className="p-3.5 bg-emerald-950/60 border border-emerald-800 rounded-2xl text-emerald-300 text-xs font-bold flex items-center gap-2 shadow-lg animate-in fade-in">
            <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{actionSuccessMsg}</span>
          </div>
        )}

        {/* KPI Metrics Ribbon */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
            <div className="text-slate-400 text-xs font-bold flex items-center gap-1.5">
              <Users className="w-4 h-4 text-blue-400" />
              <span>Registered Users</span>
            </div>
            <div className="text-2xl font-black text-white mt-2">{stats?.totalUsers ?? '...'}</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
            <div className="text-slate-400 text-xs font-bold flex items-center gap-1.5">
              <Database className="w-4 h-4 text-purple-400" />
              <span>Total DB Posts</span>
            </div>
            <div className="text-2xl font-black text-white mt-2">{stats?.totalPosts ?? '...'}</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
            <div className="text-slate-400 text-xs font-bold flex items-center gap-1.5">
              <Home className="w-4 h-4 text-emerald-400" />
              <span>Rooms &amp; Flats</span>
            </div>
            <div className="text-2xl font-black text-white mt-2">{stats?.roomPostsCount ?? '...'}</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
            <div className="text-slate-400 text-xs font-bold flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-amber-400" />
              <span>Job Openings</span>
            </div>
            <div className="text-2xl font-black text-white mt-2">{stats?.jobPostsCount ?? '...'}</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl col-span-2 sm:col-span-1">
            <div className="text-slate-400 text-xs font-bold flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-cyan-400" />
              <span>Chautari Thoughts</span>
            </div>
            <div className="text-2xl font-black text-white mt-2">{stats?.thoughtPostsCount ?? '...'}</div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab('OVERVIEW')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'OVERVIEW' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white bg-slate-900'
            }`}
          >
            <span>Overview &amp; Credentials</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('POSTS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'POSTS' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white bg-slate-900'
            }`}
          >
            <span>All Database Posts ({posts.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('USERS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'USERS' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white bg-slate-900'
            }`}
          >
            <span>Users &amp; Roles ({usersList.length})</span>
          </button>

          <button
            type="button"
            onClick={loadAdminData}
            disabled={isLoadingData}
            className="ml-auto px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold transition flex items-center gap-1.5"
            title="Refresh database records"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingData ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* TAB 1: OVERVIEW & CREDENTIALS */}
        {activeTab === 'OVERVIEW' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Credentials Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <Key className="w-4 h-4" />
                <span>Your Super Admin Credentials</span>
              </div>
              
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                  <span className="text-slate-400">Portal URL:</span>
                  <span className="font-mono text-white select-all">http://localhost:3000/super-admin</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                  <span className="text-slate-400">Super Admin Email:</span>
                  <span className="font-mono text-amber-300 font-bold select-all">digitalnomadsnpl@gmail.com</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                  <span className="text-slate-400">Password:</span>
                  <span className="font-mono text-emerald-400 font-bold select-all">SuperPass!#</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                  <span className="text-slate-400">Super Admin PIN:</span>
                  <span className="font-mono text-cyan-400 font-bold select-all">9800</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                  <span className="text-slate-400">Master Admin Phone:</span>
                  <span className="font-mono text-slate-300 font-bold select-all">+9779800000000 / 9800000000</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                  <span className="text-slate-400">Personal Phone (Dr. Kafle):</span>
                  <span className="font-mono text-slate-300 font-bold select-all">+9779865575108</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-slate-400">Database Role:</span>
                  <span className="font-bold text-amber-400 uppercase">ADMIN (Full Superuser)</span>
                </div>
              </div>

              <div className="text-[11px] text-slate-400 leading-relaxed">
                💡 You can log in via this dedicated portal (<code className="text-white">/super-admin</code>) with PIN <strong>9800</strong>, or directly on the public website modal using phone <strong>9800000000</strong> and OTP <strong>123456</strong>.
              </div>
            </div>

            {/* Quick Actions & DB Health */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <Database className="w-4 h-4" />
                <span>PostgreSQL Database Engine</span>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Cloud Host:</span>
                  <span className="text-white font-medium">Neon Serverless PostgreSQL (AWS)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Pooler Region:</span>
                  <span className="text-white font-medium">us-east-1 (N. Virginia)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Supported Post Types:</span>
                  <span className="text-amber-300 font-mono">ROOM, JOB, THOUGHT</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Data Source Mode:</span>
                  <span className="text-emerald-400 font-bold">100% Direct DB Queries</span>
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <Link
                  href="/nepal/room-and-job"
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-center text-xs font-bold text-white transition flex items-center justify-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View Public Feed</span>
                </Link>
                <Link
                  href="/dashboard"
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-center text-xs font-bold text-white transition flex items-center justify-center gap-1.5"
                >
                  <Crown className="w-3.5 h-3.5 text-amber-400" />
                  <span>Poster Dashboard</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: POST MODERATION */}
        {activeTab === 'POSTS' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-black text-white text-base">Live Database Listings &amp; Moderation</h3>
                <p className="text-xs text-slate-400">All rooms, flats, jobs, and community thoughts stored in PostgreSQL</p>
              </div>

              <div className="relative w-full sm:w-72">
                <input
                  type="text"
                  placeholder="Filter by title, area, category..."
                  value={postSearch}
                  onChange={(e) => setPostSearch(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400 pl-8"
                />
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Title &amp; Category</th>
                    <th className="py-2.5 px-3">Location</th>
                    <th className="py-2.5 px-3">Price / Rate</th>
                    <th className="py-2.5 px-3">Poster Phone</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredPosts.map((p) => {
                    const cleanId = p.id.startsWith('post_') ? p.id.replace('post_', '') : p.id;
                    const detailUrl = getListingDetailUrl({ id: cleanId, title: p.title, area: p.area, city: p.district });
                    return (
                      <tr key={p.id} className="hover:bg-slate-800/40 transition">
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                            p.type === 'JOB'
                              ? 'bg-amber-400/10 text-amber-400 border border-amber-400/20'
                              : p.type === 'THOUGHT'
                              ? 'bg-cyan-400/10 text-cyan-400 border border-cyan-400/20'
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
                        <td className="py-3 px-3 text-slate-300 whitespace-nowrap">
                          {p.area}, {p.district}
                        </td>
                        <td className="py-3 px-3 font-bold text-white whitespace-nowrap">
                          {p.price > 0 ? `NPR ${p.price.toLocaleString()}` : 'Free Discussion'}
                        </td>
                        <td className="py-3 px-3 font-mono text-slate-400 whitespace-nowrap">
                          {p.poster?.phone || 'Direct'}
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              href={detailUrl}
                              target="_blank"
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                              title="View Live Listing"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDeletePost(p.id)}
                              className="p-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-800/30 transition"
                              title="Delete Post Permanently"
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
            </div>
          </div>
        )}

        {/* TAB 3: USER REGISTRY & ROLES */}
        {activeTab === 'USERS' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-black text-white text-base">Registered Users &amp; Role Assignments</h3>
                <p className="text-xs text-slate-400">Elevate users to Pro, Business, or Super Admin with 1 click</p>
              </div>

              <div className="relative w-full sm:w-72">
                <input
                  type="text"
                  placeholder="Search user by phone or name..."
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
                    <th className="py-2.5 px-3">Phone</th>
                    <th className="py-2.5 px-3">Role</th>
                    <th className="py-2.5 px-3">Plan</th>
                    <th className="py-2.5 px-3">Listings Posted</th>
                    <th className="py-2.5 px-3 text-right">Quick Role Elevation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3 px-3 font-bold text-white whitespace-nowrap">
                        {u.name || 'Anonymous User'}
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-300 whitespace-nowrap">
                        {u.phone}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                          u.role === 'ADMIN'
                            ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                            : 'bg-slate-800 text-slate-300'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                          u.plan === 'BUSINESS'
                            ? 'bg-purple-400/10 text-purple-300 border border-purple-400/20'
                            : u.plan === 'PRO'
                            ? 'bg-blue-400/10 text-blue-300 border border-blue-400/20'
                            : 'bg-slate-800 text-slate-400'
                        }`}>
                          {u.plan}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-400 font-bold whitespace-nowrap">
                        {u._count?.posts ?? 0}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {u.plan !== 'PRO' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateUser(u.id, undefined, 'PRO')}
                              className="px-2 py-1 rounded bg-blue-950/60 hover:bg-blue-900 text-blue-300 border border-blue-800/40 text-[10px] font-bold transition"
                            >
                              Grant Pro
                            </button>
                          )}
                          {u.plan !== 'BUSINESS' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateUser(u.id, undefined, 'BUSINESS')}
                              className="px-2 py-1 rounded bg-purple-950/60 hover:bg-purple-900 text-purple-300 border border-purple-800/40 text-[10px] font-bold transition"
                            >
                              Grant Business
                            </button>
                          )}
                          {u.role !== 'ADMIN' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateUser(u.id, 'ADMIN')}
                              className="px-2 py-1 rounded bg-amber-950/60 hover:bg-amber-900 text-amber-300 border border-amber-800/40 text-[10px] font-bold transition"
                            >
                              Make Admin
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
