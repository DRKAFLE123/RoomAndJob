import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Please log in to follow people or agencies.' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const targetUserId = typeof body.targetUserId === 'string' ? body.targetUserId.trim() : '';

    if (!targetUserId) {
      return NextResponse.json({ error: 'Target user ID is required.' }, { status: 400 });
    }
    if (targetUserId === session.userId) {
      return NextResponse.json({ error: 'You cannot follow your own profile.' }, { status: 400 });
    }

    try {
      await (prisma as any).follow.upsert({
        where: {
          followerId_followingId: {
            followerId: session.userId,
            followingId: targetUserId,
          },
        },
        update: {},
        create: {
          followerId: session.userId,
          followingId: targetUserId,
        },
      });

      const followersCount = await (prisma as any).follow.count({
        where: { followingId: targetUserId },
      });

      return NextResponse.json({
        success: true,
        isFollowing: true,
        followersCount,
      });
    } catch (dbErr: any) {
      return NextResponse.json(
        {
          error: 'Follow system database table is not synced yet. Please run npx prisma db push.',
          code: 'SCHEMA_PENDING',
        },
        { status: 503 }
      );
    }
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Unable to follow user.' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    let targetUserId = searchParams.get('targetUserId')?.trim() || '';
    if (!targetUserId) {
      const body = await req.json().catch(() => ({}));
      targetUserId = typeof body.targetUserId === 'string' ? body.targetUserId.trim() : '';
    }

    if (!targetUserId) {
      return NextResponse.json({ error: 'Target user ID is required.' }, { status: 400 });
    }

    try {
      await (prisma as any).follow.deleteMany({
        where: {
          followerId: session.userId,
          followingId: targetUserId,
        },
      });

      const followersCount = await (prisma as any).follow.count({
        where: { followingId: targetUserId },
      });

      return NextResponse.json({
        success: true,
        isFollowing: false,
        followersCount,
      });
    } catch {
      return NextResponse.json(
        {
          error: 'Follow system database table is not synced yet. Please run npx prisma db push.',
          code: 'SCHEMA_PENDING',
        },
        { status: 503 }
      );
    }
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Unable to unfollow user.' }, { status: 500 });
  }
}
