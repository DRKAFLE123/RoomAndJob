'use client';

import React, { useState, useEffect } from 'react';
import { UserPlus, UserCheck, Check } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface FollowSyncDetail {
  targetUserId: string;
  isFollowing: boolean;
  followersCount?: number;
}

const followStateCache = new Map<string, { isFollowing: boolean; followersCount?: number }>();

export function broadcastFollowUpdate(detail: FollowSyncDetail) {
  followStateCache.set(detail.targetUserId, {
    isFollowing: detail.isFollowing,
    followersCount: detail.followersCount,
  });
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<FollowSyncDetail>('roomandjob_follow_updated', { detail }));
  }
}

interface FollowButtonProps {
  targetUserId?: string;
  targetName?: string;
  initialIsFollowing?: boolean;
  initialFollowsYou?: boolean;
  initialFollowersCount?: number;
  compact?: boolean;
  fullWidth?: boolean;
  className?: string;
  onFollowChange?: (isFollowing: boolean, followersCount?: number) => void;
}

export const FollowButton: React.FC<FollowButtonProps> = ({
  targetUserId,
  targetName,
  initialIsFollowing = false,
  initialFollowsYou = false,
  initialFollowersCount,
  compact = true,
  fullWidth = false,
  className = '',
  onFollowChange,
}) => {
  const { user, openAuthModal } = useAuth();
  const [isFollowing, setIsFollowing] = useState<boolean>(() => {
    if (targetUserId && followStateCache.has(targetUserId)) {
      return followStateCache.get(targetUserId)!.isFollowing;
    }
    return initialIsFollowing;
  });
  const [isBusy, setIsBusy] = useState(false);
  const [errorTip, setErrorTip] = useState<string | null>(null);

  useEffect(() => {
    if (!targetUserId) return;
    const cached = followStateCache.get(targetUserId);
    if (cached !== undefined) {
      setIsFollowing(cached.isFollowing);
    } else {
      setIsFollowing(initialIsFollowing);
    }
  }, [targetUserId, initialIsFollowing]);

  useEffect(() => {
    if (!targetUserId || typeof window === 'undefined') return;
    const handleSync = (e: Event) => {
      const detail = (e as CustomEvent<FollowSyncDetail>).detail;
      if (detail?.targetUserId === targetUserId) {
        setIsFollowing(detail.isFollowing);
      }
    };
    window.addEventListener('roomandjob_follow_updated', handleSync);
    return () => window.removeEventListener('roomandjob_follow_updated', handleSync);
  }, [targetUserId]);

  if (!targetUserId || (user?.id && user.id === targetUserId)) {
    return null;
  }

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      openAuthModal();
      return;
    }
    if (isBusy) return;

    const previousState = isFollowing;
    const nextState = !previousState;
    setIsFollowing(nextState);
    setIsBusy(true);
    setErrorTip(null);

    try {
      const res = await fetch('/api/follow', {
        method: nextState ? 'POST' : 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setIsFollowing(previousState);
        setErrorTip(data.error || 'Could not update follow');
        setTimeout(() => setErrorTip(null), 3000);
        return;
      }

      const resolvedFollowing = typeof data.isFollowing === 'boolean' ? data.isFollowing : nextState;
      const resolvedCount =
        typeof data.followersCount === 'number' ? data.followersCount : initialFollowersCount;

      broadcastFollowUpdate({
        targetUserId,
        isFollowing: resolvedFollowing,
        followersCount: resolvedCount,
      });
      onFollowChange?.(resolvedFollowing, resolvedCount);
    } catch {
      setIsFollowing(previousState);
      setErrorTip('Network error');
      setTimeout(() => setErrorTip(null), 2500);
    } finally {
      setIsBusy(false);
    }
  };

  const label = isFollowing
    ? 'Following'
    : initialFollowsYou
    ? 'Follow Back'
    : 'Follow';

  const baseSize = compact
    ? 'px-2.5 py-1 text-[11px] rounded-full gap-1'
    : 'px-3.5 py-2 text-xs rounded-xl gap-1.5';

  const stateStyle = isFollowing
    ? 'bg-emerald-50 text-[#167A45] border border-emerald-200 hover:bg-red-50 hover:text-red-700 hover:border-red-200'
    : initialFollowsYou
    ? 'bg-[#FF8500] hover:bg-[#E67300] text-white border border-[#FF8500] shadow-2xs'
    : 'bg-[#EEF4FF] hover:bg-[#073B70] text-[#073B70] hover:text-white border border-[#CFE0F5]';

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isBusy}
      title={errorTip || (isFollowing ? `Unfollow ${targetName || 'poster'}` : `${label} ${targetName || 'poster'}`)}
      className={`inline-flex items-center justify-center font-extrabold transition active:scale-95 cursor-pointer shrink-0 disabled:opacity-60 ${baseSize} ${stateStyle} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
    >
      {isFollowing ? (
        <Check className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
      ) : initialFollowsYou ? (
        <UserCheck className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
      ) : (
        <UserPlus className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
      )}
      <span>{errorTip ? 'Retry' : label}</span>
    </button>
  );
};
