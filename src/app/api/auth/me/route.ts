import { NextResponse } from 'next/server';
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
      return NextResponse.json({ user: session });
    }
  } catch (error) {
    return NextResponse.json({ user: null });
  }
}
