'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  X,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  User,
  Loader2,
  KeyRound,
} from 'lucide-react';
import { Logo } from './Logo';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';

type AuthMode = 'login' | 'register' | 'google_phone';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    closeAuthModal,
    loginWithEmail,
    registerImmediate,
    loginWithGoogleUser,
  } = useAuth();

  const [mode, setMode] = useState<AuthMode>('login');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Login form state (supports Gmail or saved Mobile Number)
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+977');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);
  const [showRegConfirmPw, setShowRegConfirmPw] = useState(false);

  // Google Sign-In state (when compulsory mobile linking is needed)
  const [googleUser, setGoogleUser] = useState<{
    email: string;
    name: string;
    avatarUrl: string;
    googleId: string;
  } | null>(null);

  // Reset modal state on open/close
  useEffect(() => {
    if (isAuthModalOpen) {
      setMode('login');
      setError(null);
    } else {
      setGoogleUser(null);
      setLoginPassword('');
      setRegPassword('');
      setRegConfirmPassword('');
    }
  }, [isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const fullPhone = `${countryCode}${phoneNumber.trim()}`;

  const switchMode = (target: AuthMode) => {
    setError(null);
    setMode(target);
  };

  // ── 1. Google One-Click Sign-In ────────────────────────────────────────────
  const handleGoogleSignIn = async () => {
    setError(null);
    setIsLoading(true);
    try {
      if (!auth) throw new Error('Google Sign-In is currently unavailable.');
      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;

      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: fbUser.email,
          name: fbUser.displayName,
          avatarUrl: fbUser.photoURL,
          googleId: fbUser.uid,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Google authentication failed.');
      }

      if (!data.needsPhone && data.user) {
        loginWithGoogleUser(data.user);
        closeAuthModal();
        return;
      }

      setGoogleUser({
        email: fbUser.email || '',
        name: fbUser.displayName || '',
        avatarUrl: fbUser.photoURL || '',
        googleId: fbUser.uid || '',
      });
      setMode('google_phone');
    } catch (err: any) {
      if (err.code !== 'auth/popup-closed-by-user') {
        setError(err.message || 'Google sign-in could not be completed.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ── 2. Gmail or Mobile + Password Login ────────────────────────────────────
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!loginIdentifier.trim() || !loginPassword) {
      setError('Please enter your Gmail or mobile number and password.');
      return;
    }

    setIsLoading(true);
    const res = await loginWithEmail(loginIdentifier.trim(), loginPassword);
    setIsLoading(false);

    if (!res.success) {
      setError(res.error || 'Invalid credentials.');
    }
  };

  // ── 3. Direct Register & Auto-Login (Saves Name, Gmail, Mobile, Password) ──
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = regEmail.trim().toLowerCase();
    if (!regName.trim() || regName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@(gmail\.com|googlemail\.com)$/i.test(cleanEmail)) {
      setError('Please enter a valid Gmail address (e.g. yourname@gmail.com).');
      return;
    }
    if (!phoneNumber.trim() || phoneNumber.trim().length < 8) {
      setError('A valid mobile number is compulsory.');
      return;
    }
    if (regPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setIsLoading(true);
    const result = await registerImmediate({
      name: regName.trim(),
      email: cleanEmail,
      phone: fullPhone,
      password: regPassword,
      confirmPassword: regConfirmPassword,
    });
    setIsLoading(false);

    if (!result.success) {
      setError(result.error || 'Could not create your account.');
      return;
    }

    closeAuthModal();
  };

  // ── 4. Google Sign-In Compulsory Mobile Save (No OTP) ───────────────────────
  const handleGoogleSavePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!phoneNumber.trim() || phoneNumber.trim().length < 8) {
      setError('Please enter a valid compulsory mobile number.');
      return;
    }
    if (!googleUser) return;

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...googleUser,
          phone: fullPhone,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.user) {
        setError(data.error || 'Could not save your mobile number.');
        return;
      }
      loginWithGoogleUser(data.user);
      closeAuthModal();
    } catch (err: any) {
      setError(err.message || 'Network error saving mobile number.');
    } finally {
      setIsLoading(false);
    }
  };

  // Dynamic modal title & subtitle
  const getHeaderCopy = () => {
    switch (mode) {
      case 'login':
        return {
          title: 'Welcome Back',
          subtitle: 'Log in with your saved Gmail or mobile number',
        };
      case 'register':
        return {
          title: 'Create Your Account',
          subtitle: 'Enter your Gmail & mobile number to register and start right away',
        };
      case 'google_phone':
        return {
          title: 'Add Compulsory Mobile',
          subtitle: 'Saved for direct calls, WhatsApp & future login',
        };
    }
  };

  const headerCopy = getHeaderCopy();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-md bg-[#FFFFFF] rounded-3xl border border-[#DDE3EA] shadow-2xl p-5 sm:p-8 animate-in fade-in zoom-in-95 duration-150 max-h-[92dvh] overflow-y-auto my-auto">
        {/* Close Button */}
        <button
          type="button"
          onClick={closeAuthModal}
          className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-[#263445] hover:bg-[#F2F5F9] transition cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex flex-col items-center text-center mb-5">
          <Logo size="md" />
          <h2 className="text-lg sm:text-xl font-black text-[#073B70] mt-3">
            {headerCopy.title}
          </h2>
          <p className="text-xs text-gray-500 mt-1 max-w-xs">{headerCopy.subtitle}</p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#D93025] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            VIEW 1: LOGIN FORM (Gmail or Mobile Number + Password)
           ════════════════════════════════════════════════════════════════════ */}
        {mode === 'login' && (
          <div className="space-y-4">
            <form onSubmit={handleLoginSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#263445] mb-1.5">
                  Gmail or Mobile Number
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    type="text"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="yourname@gmail.com or 98XXXXXXXX"
                    autoFocus
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] focus:bg-white text-base sm:text-sm font-semibold text-[#263445] placeholder:text-gray-400 outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#263445] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    type={showLoginPw ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] focus:bg-white text-base sm:text-sm font-semibold text-[#263445] placeholder:text-gray-400 outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPw(!showLoginPw)}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-[#073B70] p-0.5 cursor-pointer"
                    tabIndex={-1}
                    aria-label={showLoginPw ? 'Hide password' : 'Show password'}
                  >
                    {showLoginPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-2.5 sm:py-3 rounded-xl bg-[#073B70] hover:bg-[#052A50] text-white text-sm font-black shadow-sm transition disabled:opacity-50 cursor-pointer active:scale-99"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Log In</span>
                    <ArrowRight className="w-4 h-4 text-white" />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-[#DDE3EA]"></div>
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">or</span>
              <div className="flex-1 h-px bg-[#DDE3EA]"></div>
            </div>

            {/* Google One-Click Sign-In */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 py-2.5 sm:py-3 px-4 rounded-xl border border-[#DDE3EA] hover:border-[#073B70] bg-white hover:bg-gray-50 text-xs sm:text-sm font-bold text-[#263445] transition shadow-2xs hover:shadow-xs active:scale-98 cursor-pointer disabled:opacity-50"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z" />
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* Don't have an account? Register */}
            <div className="pt-2 border-t border-[#F2F5F9] text-center text-xs text-gray-600">
              <span>Don&apos;t have an account? </span>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className="font-black text-[#073B70] hover:text-[#D96A00] underline cursor-pointer"
              >
                Register
              </button>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            VIEW 2: REGISTER FORM (Name, Gmail, Mobile, Password, Confirm)
           ════════════════════════════════════════════════════════════════════ */}
        {mode === 'register' && (
          <div className="space-y-4">
            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-[#263445] mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Ramesh Shrestha"
                    autoFocus
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] focus:bg-white text-base sm:text-sm font-semibold text-[#263445] placeholder:text-gray-400 outline-none transition"
                  />
                </div>
              </div>

              {/* Gmail Address */}
              <div>
                <label className="block text-xs font-bold text-[#263445] mb-1">
                  Gmail Account <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-2.5 pointer-events-none" />
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="yourname@gmail.com"
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] focus:bg-white text-base sm:text-sm font-semibold text-[#263445] placeholder:text-gray-400 outline-none transition"
                  />
                </div>
                <p className="text-[10px] text-gray-500 mt-1">
                  Saved to your account for future logins (no OTP required right now).
                </p>
              </div>

              {/* Compulsory Mobile Number */}
              <div>
                <label className="block text-xs font-bold text-[#263445] mb-1">
                  Compulsory Mobile Number <span className="text-red-500">*</span>
                </label>
                <div className="flex rounded-xl border border-[#DDE3EA] focus-within:border-[#073B70] overflow-hidden bg-[#F2F5F9] shadow-2xs">
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="bg-transparent px-2.5 py-2.5 text-xs font-bold text-[#073B70] outline-none border-r border-[#DDE3EA] cursor-pointer"
                  >
                    <option value="+977">🇳🇵 +977</option>
                    <option value="+91">🇮🇳 +91</option>
                    <option value="+82">🇰🇷 +82</option>
                    <option value="+81">🇯🇵 +81</option>
                  </select>
                  <input
                    type="tel"
                    inputMode="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="98XXXXXXXX"
                    required
                    className="w-full px-3 py-2.5 text-base sm:text-sm font-semibold text-[#263445] placeholder:text-gray-400 bg-transparent outline-none tracking-wide"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-bold text-[#263445] mb-1">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-2.5 pointer-events-none" />
                  <input
                    type={showRegPw ? 'text' : 'password'}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    minLength={6}
                    required
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] focus:bg-white text-base sm:text-sm font-semibold text-[#263445] placeholder:text-gray-400 outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPw(!showRegPw)}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-[#073B70] p-0.5 cursor-pointer"
                    tabIndex={-1}
                  >
                    {showRegPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-[#263445]">
                    Confirm Password <span className="text-red-500">*</span>
                  </label>
                  {regConfirmPassword && (
                    <span
                      className={`text-[10px] font-bold ${
                        regPassword === regConfirmPassword ? 'text-[#1E9E5A]' : 'text-[#D93025]'
                      }`}
                    >
                      {regPassword === regConfirmPassword ? 'Passwords match ✓' : 'Does not match'}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-gray-400 absolute left-3.5 top-2.5 pointer-events-none" />
                  <input
                    type={showRegConfirmPw ? 'text' : 'password'}
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    minLength={6}
                    required
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] focus:bg-white text-base sm:text-sm font-semibold text-[#263445] placeholder:text-gray-400 outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegConfirmPw(!showRegConfirmPw)}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-[#073B70] p-0.5 cursor-pointer"
                    tabIndex={-1}
                  >
                    {showRegConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-2.5 sm:py-3 rounded-xl bg-[#073B70] hover:bg-[#052A50] text-white text-sm font-black shadow-sm transition disabled:opacity-50 cursor-pointer mt-1 active:scale-99"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <>
                    <span>Create Account &amp; Log In</span>
                    <ArrowRight className="w-4 h-4 text-white" />
                  </>
                )}
              </button>
            </form>

            {/* Already have an account? Log In */}
            <div className="pt-2 border-t border-[#F2F5F9] text-center text-xs text-gray-600">
              <span>Already have an account? </span>
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="font-black text-[#073B70] hover:text-[#D96A00] underline cursor-pointer"
              >
                Log In
              </button>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            VIEW 3: GOOGLE COMPULSORY MOBILE NUMBER (NO OTP)
           ════════════════════════════════════════════════════════════════════ */}
        {mode === 'google_phone' && googleUser && (
          <form onSubmit={handleGoogleSavePhone} className="space-y-4">
            <div className="p-3 rounded-2xl bg-blue-50/80 border border-blue-200/80 space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  {googleUser.avatarUrl ? (
                    <img src={googleUser.avatarUrl} alt="" className="w-6 h-6 rounded-full border border-blue-300 shrink-0" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-[#073B70] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                      G
                    </div>
                  )}
                  <span className="text-xs font-bold text-[#073B70] truncate">
                    {googleUser.name || googleUser.email}
                  </span>
                </div>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full shrink-0">
                  Gmail Linked ✓
                </span>
              </div>
              <p className="text-[11px] text-[#073B70] font-medium leading-snug">
                * Mobile number is compulsory so seekers &amp; posters can reach you directly via call &amp; WhatsApp.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#263445] mb-1.5">
                Compulsory Mobile Number <span className="text-red-500">*</span>
              </label>
              <div className="flex rounded-xl border border-[#DDE3EA] focus-within:border-[#073B70] overflow-hidden bg-[#F2F5F9] shadow-2xs">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="bg-transparent px-3 py-2.5 text-xs font-bold text-[#073B70] outline-none border-r border-[#DDE3EA] cursor-pointer"
                >
                  <option value="+977">🇳🇵 +977</option>
                  <option value="+91">🇮🇳 +91</option>
                  <option value="+82">🇰🇷 +82</option>
                  <option value="+81">🇯🇵 +81</option>
                </select>
                <input
                  type="tel"
                  inputMode="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="98XXXXXXXX"
                  autoFocus
                  required
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm font-semibold text-[#263445] placeholder:text-gray-400 bg-transparent outline-none tracking-wide"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-2.5 sm:py-3 rounded-xl bg-[#073B70] hover:bg-[#052A50] text-white text-sm font-black shadow-sm transition disabled:opacity-50 cursor-pointer active:scale-99"
            >
              <span>{isLoading ? 'Saving...' : 'Save Mobile & Continue'}</span>
              <ArrowRight className="w-4 h-4 text-white" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
