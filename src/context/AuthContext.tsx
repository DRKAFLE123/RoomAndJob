'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface AuthUser {
  id: string;
  phone: string;
  name?: string | null;
  role: string;
  posterRole?: 'person' | 'agency';
  plan: 'FREE' | 'PRO' | 'BUSINESS';
  isPhoneVerified: boolean;
  isStudentVerified: boolean;
  isBadgeVerified?: boolean;
  college?: string | null;
  rating?: number;
  dealsCompleted?: number;
  avatarUrl?: string | null;
  wallet?: {
    balance: number;
    pendingBalance: number;
  };
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  openAuthModal: (redirectAfterLogin?: string) => void;
  closeAuthModal: () => void;
  sendOtp: (phone: string) => Promise<{ success: boolean; otpCode?: string; isExistingUser?: boolean; userName?: string; error?: string }>;
  verifyOtp: (phone: string, code: string, name?: string, posterRole?: 'person' | 'agency', college?: string, isFirebaseVerified?: boolean, avatarUrl?: string) => Promise<{ success: boolean; isExistingUser?: boolean; error?: string }>;
  loginWithGoogleUser: (user: AuthUser) => void;
  updateUser: (data: Partial<AuthUser>) => void;
  logout: () => Promise<void>;
  pendingRedirect?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pendingRedirect, setPendingRedirect] = useState<string | undefined>(undefined);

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
          const savedRole = typeof window !== 'undefined'
            ? (localStorage.getItem(`roomandjob_role_${activeUser.id}`) || localStorage.getItem(`roomandjob_role_${activeUser.phone}`))
            : null;
          const savedPlan = typeof window !== 'undefined'
            ? (localStorage.getItem(`roomandjob_plan_${activeUser.id}`) || localStorage.getItem(`roomandjob_plan_${activeUser.phone}`))
            : null;
          const savedBadge = typeof window !== 'undefined'
            ? (localStorage.getItem(`roomandjob_badge_${activeUser.id}`) || localStorage.getItem(`roomandjob_badge_${activeUser.phone}`)) === 'true'
            : false;

          const isVerifiedBadgeActive = Boolean(
            savedBadge || 
            activeUser.plan === 'BUSINESS' || 
            savedPlan === 'BUSINESS' ||
            activeUser.isBadgeVerified
          );

          const finalUser: AuthUser = {
            ...activeUser,
            plan: (savedPlan as any) || activeUser.plan || 'FREE',
            isBadgeVerified: isVerifiedBadgeActive,
            posterRole: (savedRole as 'person' | 'agency') || activeUser.posterRole || (activeUser.role === 'AGENCY' ? 'agency' : 'person'),
          };

          setUser(finalUser);
          if (typeof window !== 'undefined') {
            localStorage.setItem('roomandjob_current_user', JSON.stringify(finalUser));
          }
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

      // Check client-side registered users registry as well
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
    avatarUrl?: string
  ) => {
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code, name, college, isFirebaseVerified, avatarUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to verify code' };
      }

      // Manage local multi-account persistence:
      // "If already logged in with same number open same account, otherwise register"
      let usersDb: Record<string, AuthUser> = {};
      let isExisting = false;
      if (typeof window !== 'undefined') {
        try {
          usersDb = JSON.parse(localStorage.getItem('roomandjob_users_db') || '{}');
        } catch (e) {}
      }

      let accountUser: AuthUser;
      if (usersDb[phone]) {
        // Existing registered account: Open same account with all historic attributes
        isExisting = true;
        accountUser = {
          ...usersDb[phone],
          ...data.user,
          // Preserve name and role if existing
          name: usersDb[phone].name || data.user?.name || name,
          posterRole: usersDb[phone].posterRole || (usersDb[phone].role === 'AGENCY' ? 'agency' : 'person'),
          role: usersDb[phone].role || (usersDb[phone].posterRole === 'agency' ? 'AGENCY' : 'USER'),
          plan: usersDb[phone].plan || 'FREE',
          isBadgeVerified: Boolean(usersDb[phone].isBadgeVerified),
        };
      } else {
        // Brand new registration
        isExisting = false;
        const assignedRole = posterRole || 'person';
        accountUser = {
          ...data.user,
          name: name?.trim() || data.user?.name || `User ${phone.slice(-4)}`,
          posterRole: assignedRole,
          role: assignedRole === 'agency' ? 'AGENCY' : 'USER',
          plan: 'FREE',
          isPhoneVerified: true,
          isBadgeVerified: false,
          rating: 5.0,
          dealsCompleted: 0,
        };
      }

      if (typeof window !== 'undefined') {
        // Save to users registry
        usersDb[phone] = accountUser;
        localStorage.setItem('roomandjob_users_db', JSON.stringify(usersDb));
        localStorage.setItem('roomandjob_current_user', JSON.stringify(accountUser));
        localStorage.setItem(`roomandjob_role_${accountUser.id}`, accountUser.posterRole || 'person');
        localStorage.setItem(`roomandjob_role_${phone}`, accountUser.posterRole || 'person');
      }

      setUser(accountUser);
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
      return updated;
    });
  };

  const loginWithGoogleUser = (googleUser: AuthUser) => {
    setUser(googleUser);
    if (typeof window !== 'undefined') {
      localStorage.setItem('roomandjob_user', JSON.stringify(googleUser));
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (err) {
      console.error('Logout error', err);
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('roomandjob_current_user');
      // Keep roomandjob_remembered_phone so remembered number remains intact for fast re-login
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
        sendOtp,
        verifyOtp,
        loginWithGoogleUser,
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
