import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { posterRole } = await req.json();
    if (posterRole !== 'person' && posterRole !== 'agency') {
      return NextResponse.json(
        { error: 'posterRole must be either "person" or "agency"' },
        { status: 400 }
      );
    }

    const updated = await (prisma.user as any).update({
      where: { id: session.userId },
      data: { posterRole },
      select: {
        id: true,
        posterRole: true,
      },
    });

    return NextResponse.json({
      success: true,
      posterRole: updated.posterRole,
    });
  } catch (error: any) {
    console.error('[Update Role Error]', error);
    return NextResponse.json({ error: error.message || 'Failed to save account type' }, { status: 500 });
  }
}
