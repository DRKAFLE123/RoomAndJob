import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import type { NetworkProfileSummary } from '@/types';

export const dynamic = 'force-dynamic';

function buildProfileSummary(
  u: any,
  opts: {
    followersCount?: number;
    followingCount?: number;
    isFollowing?: boolean;
    followsYou?: boolean;
    followedAt?: string;
  } = {}
): NetworkProfileSummary {
  const latestPost = Array.isArray(u.posts) && u.posts.length > 0 ? u.posts[0] : null;
  const posterType: 'person' | 'agency' =
    u.posterRole === 'agency' || u.role === 'AGENCY' ? 'agency' : 'person';

  return {
    id: u.id,
    name: u.name || 'RoomAndJob Member',
    avatarUrl: u.avatarUrl || null,
    coverUrl: u.coverUrl || null,
    bio: u.bio || null,
    posterType,
    plan: (u.plan as 'FREE' | 'PRO' | 'BUSINESS') || 'FREE',
    isVerified: Boolean(u.isStudentVerified || u.plan === 'BUSINESS'),
    city: latestPost?.district || null,
    country: latestPost?.country || null,
    rating: typeof u.rating === 'number' ? u.rating : 0,
    dealsCompleted: typeof u.dealsCompleted === 'number' ? u.dealsCompleted : 0,
    postsCount: u._count?.posts ?? (Array.isArray(u.posts) ? u.posts.length : 0),
    followersCount: opts.followersCount ?? u._count?.followers ?? 0,
    followingCount: opts.followingCount ?? u._count?.following ?? 0,
    isFollowing: Boolean(opts.isFollowing),
    followsYou: Boolean(opts.followsYou),
    followedAt: opts.followedAt,
  };
}

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    const { searchParams } = new URL(req.url);
    const country = searchParams.get('country') || '';
    const city = searchParams.get('city') || '';

    const currentUserId = session?.userId || null;

    // Fetch active community profiles (with optional bio/coverUrl & follow counts fallback)
    let rawUsers: any[] = [];
    let followTablesReady = true;

    try {
      rawUsers = await (prisma.user as any).findMany({
        where: {
          ...(currentUserId ? { id: { not: currentUserId } } : {}),
          posts: { some: { status: 'ACTIVE' } },
        },
        select: {
          id: true,
          name: true,
          role: true,
          posterRole: true,
          plan: true,
          avatarUrl: true,
          bio: true,
          coverUrl: true,
          isStudentVerified: true,
          rating: true,
          dealsCompleted: true,
          posts: {
            where: { status: 'ACTIVE' },
            orderBy: { createdAt: 'desc' },
            take: 1,
            select: { district: true, country: true, type: true },
          },
          _count: {
            select: {
              posts: { where: { status: 'ACTIVE' } },
              followers: true,
            },
          },
        },
        orderBy: [{ dealsCompleted: 'desc' }, { rating: 'desc' }, { createdAt: 'desc' }],
        take: 40,
      });
    } catch {
      followTablesReady = false;
      try {
        rawUsers = await prisma.user.findMany({
          where: {
            ...(currentUserId ? { id: { not: currentUserId } } : {}),
            posts: { some: { status: 'ACTIVE' } },
          },
          select: {
            id: true,
            name: true,
            role: true,
            posterRole: true,
            plan: true,
            avatarUrl: true,
            isStudentVerified: true,
            rating: true,
            dealsCompleted: true,
            posts: {
              where: { status: 'ACTIVE' },
              orderBy: { createdAt: 'desc' },
              take: 1,
              select: { district: true, country: true, type: true },
            },
            _count: {
              select: {
                posts: { where: { status: 'ACTIVE' } },
              },
            },
          },
          orderBy: [{ dealsCompleted: 'desc' }, { rating: 'desc' }, { createdAt: 'desc' }],
          take: 40,
        });
      } catch {
        rawUsers = [];
      }
    }

    let followers: NetworkProfileSummary[] = [];
    let following: NetworkProfileSummary[] = [];
    let recentFollowers: NetworkProfileSummary[] = [];
    let myStats = { followersCount: 0, followingCount: 0, postsCount: 0 };
    const followingIdsSet = new Set<string>();
    const followerIdsSet = new Set<string>();

    if (currentUserId && followTablesReady) {
      try {
        const [myFollowingRows, myFollowerRows, myPostsCount] = await Promise.all([
          (prisma as any).follow.findMany({
            where: { followerId: currentUserId },
            orderBy: { createdAt: 'desc' },
            include: {
              following: {
                select: {
                  id: true,
                  name: true,
                  role: true,
                  posterRole: true,
                  plan: true,
                  avatarUrl: true,
                  bio: true,
                  coverUrl: true,
                  isStudentVerified: true,
                  rating: true,
                  dealsCompleted: true,
                  posts: {
                    where: { status: 'ACTIVE' },
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                    select: { district: true, country: true },
                  },
                  _count: {
                    select: {
                      posts: { where: { status: 'ACTIVE' } },
                      followers: true,
                    },
                  },
                },
              },
            },
          }),
          (prisma as any).follow.findMany({
            where: { followingId: currentUserId },
            orderBy: { createdAt: 'desc' },
            include: {
              follower: {
                select: {
                  id: true,
                  name: true,
                  role: true,
                  posterRole: true,
                  plan: true,
                  avatarUrl: true,
                  bio: true,
                  coverUrl: true,
                  isStudentVerified: true,
                  rating: true,
                  dealsCompleted: true,
                  posts: {
                    where: { status: 'ACTIVE' },
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                    select: { district: true, country: true },
                  },
                  _count: {
                    select: {
                      posts: { where: { status: 'ACTIVE' } },
                      followers: true,
                    },
                  },
                },
              },
            },
          }),
          prisma.post.count({ where: { posterId: currentUserId, status: 'ACTIVE' } }),
        ]);

        for (const row of myFollowingRows) {
          if (row.following?.id) followingIdsSet.add(row.following.id);
        }
        for (const row of myFollowerRows) {
          if (row.follower?.id) followerIdsSet.add(row.follower.id);
        }

        following = myFollowingRows
          .filter((row: any) => Boolean(row.following))
          .map((row: any) =>
            buildProfileSummary(row.following, {
              isFollowing: true,
              followsYou: followerIdsSet.has(row.following.id),
              followedAt: row.createdAt ? new Date(row.createdAt).toISOString() : undefined,
            })
          );

        const mappedFollowers: NetworkProfileSummary[] = myFollowerRows
          .filter((row: any) => Boolean(row.follower))
          .map((row: any) =>
            buildProfileSummary(row.follower, {
              isFollowing: followingIdsSet.has(row.follower.id),
              followsYou: true,
              followedAt: row.createdAt ? new Date(row.createdAt).toISOString() : undefined,
            })
          );

        recentFollowers = mappedFollowers.slice(0, 6);

        // Priority: Put people who follow you and haven't been followed back yet at the very top
        followers = [...mappedFollowers].sort((a, b) => {
          if (a.isFollowing !== b.isFollowing) return a.isFollowing ? 1 : -1;
          return 0;
        });

        myStats = {
          followersCount: mappedFollowers.length,
          followingCount: following.length,
          postsCount: myPostsCount,
        };
      } catch {
        followTablesReady = false;
      }
    } else if (currentUserId) {
      try {
        myStats.postsCount = await prisma.post.count({
          where: { posterId: currentUserId, status: 'ACTIVE' },
        });
      } catch {}
    }

    // Build Suggestions (excluding profiles already followed, preferring matching city/country)
    const suggestionPool = rawUsers
      .filter((u) => !followingIdsSet.has(u.id))
      .map((u) =>
        buildProfileSummary(u, {
          isFollowing: false,
          followsYou: followerIdsSet.has(u.id),
        })
      );

    suggestionPool.sort((a, b) => {
      const aCityMatch = city && city !== 'All Cities' && a.city?.toLowerCase() === city.toLowerCase() ? 2 : 0;
      const bCityMatch = city && city !== 'All Cities' && b.city?.toLowerCase() === city.toLowerCase() ? 2 : 0;
      const aCountryMatch = country && a.country?.toLowerCase() === country.toLowerCase() ? 1 : 0;
      const bCountryMatch = country && b.country?.toLowerCase() === country.toLowerCase() ? 1 : 0;
      const scoreDiff = bCityMatch + bCountryMatch - (aCityMatch + aCountryMatch);
      if (scoreDiff !== 0) return scoreDiff;
      return b.postsCount - a.postsCount;
    });

    const pendingFollowBackCount = followers.filter((f) => !f.isFollowing).length;

    return NextResponse.json({
      success: true,
      followTablesReady,
      myStats,
      pendingFollowBackCount,
      recentFollowers,
      followers,
      following,
      suggestions: suggestionPool.slice(0, 24),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Unable to load network.' }, { status: 500 });
  }
}
