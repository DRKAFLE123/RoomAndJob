import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ user: null });
    }

    try {
      const user = await (prisma.user as any).findUnique({
        where: { id: session.userId },
        select: {
          id: true,
          phone: true,
          email: true,
          name: true,
          role: true,
          posterRole: true,
          plan: true,
          isPhoneVerified: true,
          isEmailVerified: true,
          isStudentVerified: true,
          college: true,
          rating: true,
          dealsCompleted: true,
          avatarUrl: true,
          bio: true,
          coverUrl: true,
          wallet: {
            select: {
              balance: true,
              pendingBalance: true,
            },
          },
        },
      });

      return NextResponse.json({ user: user || session });
    } catch {
      try {
        const legacyUser = await (prisma.user as any).findUnique({
          where: { id: session.userId },
          select: {
            id: true,
            phone: true,
            email: true,
            name: true,
            role: true,
            posterRole: true,
            plan: true,
            isPhoneVerified: true,
            isEmailVerified: true,
            isStudentVerified: true,
            college: true,
            rating: true,
            dealsCompleted: true,
            avatarUrl: true,
            wallet: {
              select: {
                balance: true,
                pendingBalance: true,
              },
            },
          },
        });
        return NextResponse.json({ user: legacyUser || session });
      } catch {
        return NextResponse.json({ user: session });
      }
    }
  } catch {
    return NextResponse.json({ user: null });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const body = await req.json();
    const nextName = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : undefined;
    const nextAvatarUrl =
      body.avatarUrl === null
        ? null
        : typeof body.avatarUrl === 'string'
        ? body.avatarUrl.trim() || null
        : undefined;
    const nextBio =
      body.bio === null
        ? null
        : typeof body.bio === 'string'
        ? body.bio.trim().slice(0, 220) || null
        : undefined;
    const nextCoverUrl =
      body.coverUrl === null
        ? null
        : typeof body.coverUrl === 'string'
        ? body.coverUrl.trim() || null
        : undefined;

    const updateData: Record<string, any> = {};
    if (nextName !== undefined && nextName.length > 0) updateData.name = nextName;
    if (nextAvatarUrl !== undefined) updateData.avatarUrl = nextAvatarUrl;
    if (nextBio !== undefined) updateData.bio = nextBio;
    if (nextCoverUrl !== undefined) updateData.coverUrl = nextCoverUrl;

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ success: true, user: session });
    }

    try {
      const updated = await (prisma.user as any).update({
        where: { id: session.userId },
        data: updateData,
        select: {
          id: true,
          phone: true,
          email: true,
          name: true,
          role: true,
          posterRole: true,
          plan: true,
          isPhoneVerified: true,
          isEmailVerified: true,
          isStudentVerified: true,
          college: true,
          rating: true,
          dealsCompleted: true,
          avatarUrl: true,
          bio: true,
          coverUrl: true,
        },
      });
      return NextResponse.json({ success: true, user: updated });
    } catch {
      // Graceful fallback if DB hasn't pushed bio/coverUrl columns yet
      const fallbackData: Record<string, any> = {};
      if (updateData.name !== undefined) fallbackData.name = updateData.name;
      if (updateData.avatarUrl !== undefined) fallbackData.avatarUrl = updateData.avatarUrl;
      if (Object.keys(fallbackData).length > 0) {
        await prisma.user.update({
          where: { id: session.userId },
          data: fallbackData,
        });
      }
      return NextResponse.json({
        success: true,
        user: { ...session, ...updateData },
        partialSync: true,
      });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Failed to update profile.' }, { status: 500 });
  }
}
