import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createSessionToken, SESSION_COOKIE_NAME } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, name, avatarUrl, googleId } = await req.json();

    if (!email && !googleId) {
      return NextResponse.json({ error: 'Google authentication details missing' }, { status: 400 });
    }

    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    // Lookup existing user by googleId or email (case-insensitive)
    let existingUser: any = null;
    try {
      const conditions: any[] = [];
      if (googleId) conditions.push({ googleId });
      if (cleanEmail) conditions.push({ email: { equals: cleanEmail, mode: 'insensitive' } });

      if (conditions.length > 0) {
        existingUser = await (prisma.user as any).findFirst({
          where: { OR: conditions },
          include: {
            wallet: {
              select: { balance: true, pendingBalance: true },
            },
          },
        });
      }
    } catch (e) {
      console.warn('DB lookup note in google auth:', e);
    }

    // If user already exists and has a compulsory mobile number:
    if (existingUser && existingUser.phone) {
      // Backfill googleId / isEmailVerified if missing
      try {
        await (prisma.user as any).update({
          where: { id: existingUser.id },
          data: {
            ...(googleId && !existingUser.googleId ? { googleId } : {}),
            ...(avatarUrl && !existingUser.avatarUrl ? { avatarUrl } : {}),
            isEmailVerified: true,
          },
        });
      } catch {}

      const token = await createSessionToken({
        userId: existingUser.id,
        phone: existingUser.phone,
        name: existingUser.name,
        role: existingUser.role,
        plan: existingUser.plan,
        isStudentVerified: existingUser.isStudentVerified,
      });

      const sanitizedUser = {
        id: existingUser.id,
        phone: existingUser.phone,
        email: existingUser.email || cleanEmail,
        name: existingUser.name,
        role: existingUser.role,
        posterRole: existingUser.posterRole ?? null,
        plan: existingUser.plan,
        isPhoneVerified: existingUser.isPhoneVerified,
        isEmailVerified: true,
        isStudentVerified: existingUser.isStudentVerified,
        college: existingUser.college,
        rating: existingUser.rating,
        dealsCompleted: existingUser.dealsCompleted,
        avatarUrl: existingUser.avatarUrl || avatarUrl || null,
        wallet: existingUser.wallet || { balance: 0, pendingBalance: 0 },
      };

      const response = NextResponse.json({
        success: true,
        user: sanitizedUser,
        needsPhone: false,
      });

      response.cookies.set({
        name: SESSION_COOKIE_NAME,
        value: token,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 30 * 24 * 60 * 60,
      });

      return response;
    }

    // If new Google user or phone is not yet linked:
    // Compulsory mobile number linking is required!
    return NextResponse.json({
      success: true,
      needsPhone: true,
      googleUser: {
        email: cleanEmail,
        name: name || '',
        avatarUrl: avatarUrl || '',
        googleId: googleId || '',
      },
    });
  } catch (error: any) {
    console.error('[Google Auth Error]', error);
    return NextResponse.json({ error: error.message || 'Google Auth Error' }, { status: 500 });
  }
}
