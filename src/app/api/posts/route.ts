import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { getCoordsForLocation } from '@/lib/geoUtils';

export const dynamic = 'force-dynamic';

const PLAN_LIMITS = {
  FREE: 3,
  PRO: 15,
  BUSINESS: 100,
};

const COMMISSION_CAPS = {
  FREE: 15,
  PRO: 25,
  BUSINESS: 30,
};

// GET: Filter feed of posts
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type'); // 'ROOM' | 'JOB' | 'THOUGHT'
    const city = searchParams.get('city');
    const area = searchParams.get('area');
    const category = searchParams.get('category');
    const verifiedOnly = searchParams.get('verifiedOnly') === 'true';
    const mine = searchParams.get('mine') === 'true';
    const q = searchParams.get('q');

    const where: any = {};

    if (mine) {
      const session = await getSession();
      if (!session) {
        return NextResponse.json({ error: 'Authentication required to fetch your posts.' }, { status: 401 });
      }
      where.OR = [
        { posterId: session.userId },
        ...(session.phone ? [{ poster: { phone: session.phone } }] : []),
      ];
    } else {
      where.status = 'ACTIVE';
    }

    if (type && (type.toUpperCase() === 'ROOM' || type.toUpperCase() === 'JOB' || type.toUpperCase() === 'THOUGHT')) {
      where.type = type.toUpperCase();
    }

    if (city) {
      where.district = { contains: city, mode: 'insensitive' };
    }

    if (area) {
      where.area = { contains: area, mode: 'insensitive' };
    }

    if (category) {
      where.category = category;
    }

    if (verifiedOnly) {
      where.poster = {
        OR: [{ isStudentVerified: true }, { isPhoneVerified: true }],
      };
    }

    if (q) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { area: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }

    try {
      const requestedLimit = Number(searchParams.get('limit'));
      const queryLimit = mine
        ? 200
        : Number.isFinite(requestedLimit) && requestedLimit > 0
        ? Math.min(200, Math.round(requestedLimit))
        : 60;

      const session = mine ? await getSession() : await getSession().catch(() => null);

      let posts: any[] = [];
      try {
        posts = await (prisma.post as any).findMany({
          where,
          include: {
            poster: {
              select: {
                id: true,
                name: true,
                phone: true,
                role: true,
                posterRole: true,
                plan: true,
                avatarUrl: true,
                bio: true,
                coverUrl: true,
                isStudentVerified: true,
                isPhoneVerified: true,
                rating: true,
                dealsCompleted: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: queryLimit,
        });
      } catch {
        posts = await prisma.post.findMany({
          where,
          include: {
            poster: {
              select: {
                id: true,
                name: true,
                phone: true,
                role: true,
                posterRole: true,
                plan: true,
                avatarUrl: true,
                isStudentVerified: true,
                isPhoneVerified: true,
                rating: true,
                dealsCompleted: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: queryLimit,
        });
      }

      // Batch-hydrate follow status & follower counts in a single pass (zero N+1)
      let enrichedPosts = posts;
      try {
        const posterIds = Array.from(
          new Set(posts.map((p: any) => p.poster?.id || p.posterId).filter(Boolean))
        ) as string[];

        if (posterIds.length > 0 && (prisma as any).follow) {
          const [followerCounts, myFollowingRows, myFollowerRows] = await Promise.all([
            (prisma as any).follow.groupBy({
              by: ['followingId'],
              where: { followingId: { in: posterIds } },
              _count: { _all: true },
            }),
            session?.userId
              ? (prisma as any).follow.findMany({
                  where: { followerId: session.userId, followingId: { in: posterIds } },
                  select: { followingId: true },
                })
              : Promise.resolve([]),
            session?.userId
              ? (prisma as any).follow.findMany({
                  where: { followerId: { in: posterIds }, followingId: session.userId },
                  select: { followerId: true },
                })
              : Promise.resolve([]),
          ]);

          const countMap = new Map<string, number>();
          for (const row of followerCounts || []) {
            countMap.set(row.followingId, row._count?._all ?? 0);
          }
          const followingSet = new Set((myFollowingRows || []).map((r: any) => r.followingId));
          const followedBySet = new Set((myFollowerRows || []).map((r: any) => r.followerId));

          enrichedPosts = posts.map((p: any) => {
            const pid = p.poster?.id || p.posterId;
            return {
              ...p,
              posterFollowersCount: pid ? countMap.get(pid) ?? 0 : 0,
              isFollowingPoster: pid ? followingSet.has(pid) : false,
              isFollowedByPoster: pid ? followedBySet.has(pid) : false,
            };
          });
        }
      } catch {
        // Follow table not pushed yet — leave follow metadata undefined gracefully
      }

      return NextResponse.json({ success: true, posts: enrichedPosts });
    } catch (dbErr) {
      return NextResponse.json({ success: true, posts: [] });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST: Create new listing
export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: 'You must be logged in with a verified account to post.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const {
      type,
      category,
      title,
      description,
      thoughtContent,
      thoughtCategory,
      price,
      pricePeriod = 'month',
      deposit,
      commissionPercent,
      whoCanRent,
      facilities = [],
      utilities,
      floor,
      jobType,
      vacancies = 1,
      workingHours,
      deadline,
      is24Hours = false,
      hasFoodAndShelter = false,
      images = [],
      country = 'Nepal',
      district = 'Kathmandu',
      municipality = 'Kathmandu',
      ward,
      area,
      landmark,
      latitude,
      longitude,
      requirements,
      remarks,
      posterType,
    } = body;

    const upperType = String(type || '').trim().toUpperCase();
    const isThought = upperType === 'THOUGHT';
    const isJob = upperType === 'JOB';
    const isUnpaidOrInternJob =
      isJob && /(unpaid|intern|volunteer)/i.test(String(jobType || ''));
    const isNegotiableJob =
      isJob && String(pricePeriod || '').trim().toLowerCase() === 'negotiable';

    // Strict validation: Required fields
    if (!upperType || !category || !title || (!isThought && !isUnpaidOrInternJob && !isNegotiableJob && (price === undefined || price === null || price === '')) || !area) {
      return NextResponse.json(
        {
          error: isThought
            ? 'Category, Headline, and Area are required for thoughts.'
            : 'Category, Title, Rent/Salary, and Area are compulsory fields.',
        },
        { status: 400 }
      );
    }

    const numPrice = Number(price || 0);
    const numCommissionPercent = isThought || isUnpaidOrInternJob
      ? 0
      : commissionPercent !== undefined && commissionPercent !== null
      ? Number(commissionPercent)
      : 10;

    if (!isThought && (isNaN(numPrice) || (isUnpaidOrInternJob || isNegotiableJob ? numPrice < 0 : numPrice <= 0))) {
      return NextResponse.json({ error: 'Please enter a valid price.' }, { status: 400 });
    }

    // Check live Plan Limits & Tiered Commission Caps from database
    let livePlan = session.plan;
    try {
      const dbUser = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { plan: true },
      });
      if (dbUser?.plan) livePlan = dbUser.plan;
    } catch {}
    const userPlan = (livePlan as 'FREE' | 'PRO' | 'BUSINESS') || 'FREE';
    const maxCommissionAllowed = COMMISSION_CAPS[userPlan] || 15;

    if (numCommissionPercent > maxCommissionAllowed) {
      return NextResponse.json(
        {
          error: `Your current ${userPlan} plan allows a maximum commission of ${maxCommissionAllowed}%. Upgrade to Pro or Business to set up to 30%.`,
          upgradeRequired: true,
        },
        { status: 403 }
      );
    }

    // Check plan quota: Free tier allows 3 posts per month; Pro & Premium check active slots
    try {
      const maxPostsAllowed = PLAN_LIMITS[userPlan] || 3;
      if (userPlan === 'FREE') {
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const monthlyCount = await prisma.post.count({
          where: {
            posterId: session.userId,
            createdAt: { gte: thirtyDaysAgo },
          },
        });

        if (monthlyCount >= maxPostsAllowed) {
          return NextResponse.json(
            {
              error: `You have reached your Free tier limit of ${maxPostsAllowed} posts per month. Upgrade to Pro (NPR 100/mo or NPR 1,000/yr) or Premium (NPR 200/mo or NPR 2,000/yr) to post more.`,
              limitReached: true,
            },
            { status: 403 }
          );
        }
      } else {
        const activeCount = await prisma.post.count({
          where: {
            posterId: session.userId,
            status: 'ACTIVE',
          },
        });

        if (activeCount >= maxPostsAllowed) {
          return NextResponse.json(
            {
              error: `You have reached your ${userPlan} plan limit of ${maxPostsAllowed} active posts. Unlist or mark an older post as taken, or upgrade to Premium.`,
              limitReached: true,
            },
            { status: 403 }
          );
        }
      }
    } catch (countErr) {
      console.warn('[Post Count Check]', countErr);
    }

    const commissionAmount = Math.round((numPrice * numCommissionPercent) / 100);
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const parsedDeadline = deadline ? new Date(deadline) : null;
    const validDeadline = parsedDeadline && !isNaN(parsedDeadline.getTime()) ? parsedDeadline : null;

    // Real uploaded images allowed for Rooms, Thoughts, and Photo-Mode Jobs (SVG posters rejected).
    let resolvedImages: string[] = Array.isArray(images)
      ? images.filter((src: string) => Boolean(src) && !String(src).startsWith('data:image/svg+xml'))
      : [];
    let resolvedHasAutoPoster = false;

    if (!isJob && !isThought && resolvedImages.length === 0) {
      resolvedHasAutoPoster = true;
    }

    const prismaPostType = isThought ? 'THOUGHT' : isJob ? 'JOB' : 'ROOM';
    const richDescription =
      description ||
      requirements ||
      remarks ||
      `${category} in ${area}, ${district}`;

    const fallbackCoords = getCoordsForLocation(area, district);
    const resolvedLatitude =
      typeof latitude === 'number' && Number.isFinite(latitude)
        ? latitude
        : fallbackCoords?.lat ?? null;
    const resolvedLongitude =
      typeof longitude === 'number' && Number.isFinite(longitude)
        ? longitude
        : fallbackCoords?.lng ?? null;

    try {
      const newPost = await (prisma.post as any).create({
        data: {
          type: prismaPostType,
          category,
          title,
          description: richDescription,
          price: numPrice,
          pricePeriod,
          deposit: deposit ? Number(deposit) : null,
          commissionAmount,
          commissionPercent: numCommissionPercent,
          status: 'ACTIVE',
          availableFrom: new Date(),
          expiresAt,
          whoCanRent,
          facilities,
          utilities,
          floor: floor ? Number(floor) : null,
          jobType: isJob ? (is24Hours ? '24 Hours' : jobType) : jobType,
          vacancies: Number(vacancies) || 1,
          workingHours: isJob ? (is24Hours ? '24 Hours' : workingHours) : workingHours,
          deadline: isJob ? validDeadline : null,
          is24Hours: isJob ? Boolean(is24Hours) : false,
          hasFoodAndShelter: isJob ? Boolean(hasFoodAndShelter) : false,
          images: resolvedImages,
          country,
          district,
          municipality,
          ward: ward ? Number(ward) : null,
          area,
          landmark,
          latitude: resolvedLatitude,
          longitude: resolvedLongitude,
          posterId: session.userId,
        },
      });

      return NextResponse.json({ success: true, post: newPost });
    } catch (createErr: any) {
      console.error('[DB Post Create Error]', createErr);
      return NextResponse.json(
        { error: createErr?.message || 'Failed to save listing to database' },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('[Create Post Error]', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
