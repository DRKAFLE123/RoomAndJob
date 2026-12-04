'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface AuthUser {
  id: string;
  phone: string;
  email?: string | null;
  name?: string | null;
  role: string;
  posterRole?: 'person' | 'agency' | null;
  plan: 'FREE' | 'PRO' | 'BUSINESS';
  isPhoneVerified: boolean;
  isEmailVerified?: boolean;
  isStudentVerified: boolean;
  isBadgeVerified?: boolean;
  college?: string | null;
  rating?: number;
  dealsCompleted?: number;
  avatarUrl?: string | null;
  bio?: string | null;
  coverUrl?: string | null;
  wallet?: {
    balance: number;
    pendingBalance: number;
  };
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  openAuthModal: (redirectAfterLogin?: string) => void;
  closeAuthModal: () => void;
  loginWithEmail: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  registerImmediate: (payload: RegisterPayload) => Promise<{
    success: boolean;
    verificationEmailSent?: boolean;
    verificationWarning?: string;
    devCode?: string;
    error?: string;
  }>;
  verifyEmailCode: (code: string, email?: string) => Promise<{ success: boolean; error?: string }>;
  resendVerificationEmail: (email?: string) => Promise<{
    success: boolean;
    sent?: boolean;
    message?: string;
    devCode?: string;
    error?: string;
  }>;
  registerSendOtp: (payload: RegisterPayload) => Promise<{ success: boolean; sentViaSmtp?: boolean; devCode?: string; error?: string }>;
  registerVerifyOtp: (payload: Omit<RegisterPayload, 'confirmPassword'> & { code: string }) => Promise<{ success: boolean; error?: string }>;
  sendOtp: (phone: string) => Promise<{ success: boolean; otpCode?: string; isExistingUser?: boolean; userName?: string; error?: string }>;
  verifyOtp: (
    phone: string,
    code: string,
    name?: string,
    posterRole?: 'person' | 'agency',
    college?: string,
    isFirebaseVerified?: boolean,
    avatarUrl?: string,
    email?: string,
    googleId?: string
  ) => Promise<{ success: boolean; isExistingUser?: boolean; error?: string }>;
  loginWithGoogleUser: (user: AuthUser) => void;
  savePosterRole: (posterRole: 'person' | 'agency') => Promise<void>;
  updateUser: (data: Partial<AuthUser>) => void;
  logout: () => Promise<void>;
  pendingRedirect?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function parseJsonSafely(res: Response): Promise<any> {
  const raw = await res.text().catch(() => '');
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    const looksLikeHtml = raw.trim().startsWith('<');
    return {
      error: looksLikeHtml
        ? `Security check or gateway returned an unexpected page (HTTP ${res.status}). Please refresh and try again.`
        : `Unexpected server response (HTTP ${res.status}).`,
    };
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pendingRedirect, setPendingRedirect] = useState<string | undefined>(undefined);

  const hydrateAndSetUser = (rawUser: AuthUser) => {
    const savedRole = typeof window !== 'undefined'
      ? (localStorage.getItem(`roomandjob_role_${rawUser.id}`) || localStorage.getItem(`roomandjob_role_${rawUser.phone}`))
      : null;
    const savedPlan = typeof window !== 'undefined'
      ? (localStorage.getItem(`roomandjob_plan_${rawUser.id}`) || localStorage.getItem(`roomandjob_plan_${rawUser.phone}`))
      : null;
    const savedBadge = typeof window !== 'undefined'
      ? (localStorage.getItem(`roomandjob_badge_${rawUser.id}`) || localStorage.getItem(`roomandjob_badge_${rawUser.phone}`)) === 'true'
      : false;

    const isVerifiedBadgeActive = Boolean(
      savedBadge ||
      rawUser.plan === 'BUSINESS' ||
      savedPlan === 'BUSINESS' ||
      rawUser.isBadgeVerified
    );

    // Leave posterRole null/undefined if user hasn't picked one yet (asked on first post)
    const resolvedPosterRole =
      (rawUser.posterRole as 'person' | 'agency' | null | undefined) ||
      (savedRole as 'person' | 'agency' | null) ||
      (rawUser.role === 'AGENCY' ? 'agency' : null);

    const finalUser: AuthUser = {
      ...rawUser,
      plan: (savedPlan as any) || rawUser.plan || 'FREE',
      isBadgeVerified: isVerifiedBadgeActive,
      posterRole: resolvedPosterRole,
    };

    setUser(finalUser);
    if (typeof window !== 'undefined') {
      localStorage.setItem('roomandjob_current_user', JSON.stringify(finalUser));
    }
    return finalUser;
  };

  // Check current session on mount (cookies + client storage fallback)
  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        let activeUser = data.user;

        // If backend session cookie not present, restore active local session if any
        if (!activeUser && typeof window !== 'undefined') {
          const localSaved = localStorage.getItem('roomandjob_current_user');
          if (localSaved) {
            try {
              activeUser = JSON.parse(localSaved);
            } catch (e) {
              console.warn('[Session Parse Warning]', e);
            }
          }
        }

        if (activeUser) {
          hydrateAndSetUser(activeUser);
        }
      } catch (err) {
        console.error('Failed to load user session', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadUser();
  }, []);

  const openAuthModal = (redirectAfter?: string) => {
    setPendingRedirect(redirectAfter);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const loginWithEmail = async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await parseJsonSafely(res);
      if (!res.ok) {
        return { success: false, error: data.error || 'Login failed' };
      }
      if (data.user) {
        hydrateAndSetUser(data.user);
      }
      setIsAuthModalOpen(false);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error during login' };
    }
  };

  const registerImmediate = async (payload: RegisterPayload) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await parseJsonSafely(res);
      if (!res.ok) {
        return { success: false, error: data.error || 'Could not create account.' };
      }
      if (data.user) {
        hydrateAndSetUser(data.user);
      }
      return {
        success: true,
        verificationEmailSent: Boolean(data.verificationEmailSent),
        verificationWarning: data.verificationWarning,
        devCode: data.devCode,
      };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error during registration.' };
    }
  };

  const verifyEmailCode = async (code: string, email?: string) => {
    try {
      const res = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, email }),
      });
      const data = await parseJsonSafely(res);
      if (!res.ok) {
        return { success: false, error: data.error || 'Invalid or expired code.' };
      }
      updateUser({ isEmailVerified: true });
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error verifying code.' };
    }
  };

  const resendVerificationEmail = async (email?: string) => {
    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await parseJsonSafely(res);
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to resend verification email.' };
      }
      return {
        success: Boolean(data.success),
        sent: Boolean(data.sent),
        message: data.message,
        devCode: data.devCode,
        error: data.error,
      };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error sending verification email.' };
    }
  };

  const registerSendOtp = async (payload: RegisterPayload) => {
    try {
      const res = await fetch('/api/auth/register/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await parseJsonSafely(res);
      if (!res.ok) {
        return { success: false, error: data.error || 'Could not send Gmail verification code' };
      }
      return {
        success: true,
        sentViaSmtp: Boolean(data.sentViaSmtp),
        devCode: data.devCode,
      };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error sending verification code' };
    }
  };

  const registerVerifyOtp = async (
    payload: Omit<RegisterPayload, 'confirmPassword'> & { code: string }
  ) => {
    try {
      const res = await fetch('/api/auth/register/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Verification failed' };
      }
      if (data.user) {
        hydrateAndSetUser(data.user);
      }
      setIsAuthModalOpen(false);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error verifying code' };
    }
  };

  const sendOtp = async (phone: string) => {
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to send OTP' };
      }

      let isExistingUser = Boolean(data.isExistingUser);
      let userName = data.userName;

      if (typeof window !== 'undefined') {
        try {
          const usersDb = JSON.parse(localStorage.getItem('roomandjob_users_db') || '{}');
          if (usersDb[phone]) {
            isExistingUser = true;
            userName = usersDb[phone].name || userName;
          }
        } catch (e) {}
      }

      return {
        success: true,
        otpCode: data.otpCode,
        isExistingUser,
        userName,
      };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const verifyOtp = async (
    phone: string,
    code: string,
    name?: string,
    posterRole?: 'person' | 'agency',
    college?: string,
    isFirebaseVerified?: boolean,
    avatarUrl?: string,
    email?: string,
    googleId?: string
  ) => {
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code, name, college, isFirebaseVerified, avatarUrl, email, googleId }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to verify code' };
      }

      let usersDb: Record<string, AuthUser> = {};
      let isExisting = false;
      if (typeof window !== 'undefined') {
        try {
          usersDb = JSON.parse(localStorage.getItem('roomandjob_users_db') || '{}');
        } catch (e) {}
      }

      let accountUser: AuthUser;
      if (usersDb[phone]) {
        isExisting = true;
        accountUser = {
          ...usersDb[phone],
          ...data.user,
          name: usersDb[phone].name || data.user?.name || name,
          posterRole: data.user?.posterRole || usersDb[phone].posterRole || posterRole || null,
          role: data.user?.role || usersDb[phone].role || 'USER',
          plan: data.user?.plan || usersDb[phone].plan || 'FREE',
          isBadgeVerified: Boolean(usersDb[phone].isBadgeVerified),
        };
      } else {
        isExisting = false;
        accountUser = {
          ...data.user,
          name: name?.trim() || data.user?.name || `User ${phone.slice(-4)}`,
          posterRole: data.user?.posterRole ?? posterRole ?? null,
          role: data.user?.role || 'USER',
          plan: data.user?.plan || 'FREE',
          isPhoneVerified: true,
          isBadgeVerified: false,
          rating: 5.0,
          dealsCompleted: 0,
        };
      }

      if (typeof window !== 'undefined') {
        usersDb[phone] = accountUser;
        localStorage.setItem('roomandjob_users_db', JSON.stringify(usersDb));
      }

      hydrateAndSetUser(accountUser);
      setIsAuthModalOpen(false);
      return { success: true, isExistingUser: isExisting };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updateUser = (data: Partial<AuthUser>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...data };
      if (data.posterRole && typeof window !== 'undefined') {
        localStorage.setItem(`roomandjob_role_${updated.id}`, data.posterRole);
        localStorage.setItem(`roomandjob_role_${updated.phone}`, data.posterRole);
      }
      if (data.plan && typeof window !== 'undefined') {
        localStorage.setItem(`roomandjob_plan_${updated.id}`, data.plan);
        localStorage.setItem(`roomandjob_plan_${updated.phone}`, data.plan);
        if (data.plan === 'BUSINESS') {
          localStorage.setItem(`roomandjob_badge_${updated.id}`, 'true');
          localStorage.setItem(`roomandjob_badge_${updated.phone}`, 'true');
          updated.isBadgeVerified = true;
        }
      }
      if (typeof data.isBadgeVerified === 'boolean' && typeof window !== 'undefined') {
        localStorage.setItem(`roomandjob_badge_${updated.id}`, String(data.isBadgeVerified));
        localStorage.setItem(`roomandjob_badge_${updated.phone}`, String(data.isBadgeVerified));
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('roomandjob_current_user', JSON.stringify(updated));
      }
      return updated;
    });
  };

  const savePosterRole = async (posterRole: 'person' | 'agency') => {
    updateUser({ posterRole });
    try {
      await fetch('/api/auth/role', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ posterRole }),
      });
    } catch (err) {
      console.warn('[Save Poster Role Warning]', err);
    }
  };

  const loginWithGoogleUser = (googleUser: AuthUser) => {
    hydrateAndSetUser(googleUser);
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (err) {
      console.error('Logout error', err);
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('roomandjob_current_user');
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
        loginWithEmail,
        registerImmediate,
        verifyEmailCode,
        resendVerificationEmail,
        registerSendOtp,
        registerVerifyOtp,
        sendOtp,
        verifyOtp,
        loginWithGoogleUser,
        savePosterRole,
        updateUser,
        logout,
        pendingRedirect,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
